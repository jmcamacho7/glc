import fs from "node:fs/promises";
import path from "node:path";
import { disconnectPrisma, prisma } from "./prisma-client.mjs";

const importDir = path.join(process.cwd(), "data", "import");

function parseCsvLine(line) {
  const fields = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const next = line[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        i += 1;
      } else inQuotes = !inQuotes;
      continue;
    }

    if (char === "," && !inQuotes) {
      fields.push(current);
      current = "";
      continue;
    }

    current += char;
  }

  fields.push(current);
  return fields.map((field) => field.trim());
}

function parseCsv(content) {
  const lines = content
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);

  if (lines.length === 0) return [];

  const headers = parseCsvLine(lines[0]);

  return lines.slice(1).map((line, index) => {
    const values = parseCsvLine(line);
    const row = {};

    headers.forEach((header, headerIndex) => {
      row[header] = values[headerIndex] ?? "";
    });

    row.__rowNumber = index + 2;
    return row;
  });
}

async function readCsv(filename) {
  const filePath = path.join(importDir, filename);

  try {
    const content = await fs.readFile(filePath, "utf8");
    return parseCsv(content);
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") 
      return [];
    throw error;
  }
}

function optionalDate(value) {
  if (!value) return null;
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) 
    throw new Error(`Invalid date: "${value}"`);
  return date;
}

function parseBoolean(value, fallback = false) {
  if (!value) return fallback;
  const normalized = value.toLowerCase();
  return normalized === "true" || normalized === "1" || normalized === "yes" || normalized === "si";
}

function parseInteger(value, fieldName) {
  const parsed = Number.parseInt(String(value ?? "").trim(), 10);

  if (Number.isNaN(parsed))
    throw new Error(`Invalid integer for ${fieldName}: "${value}"`);
  return parsed;
}

async function upsertPlayers(rows) {
  for (const row of rows) {
    const name = String(row.name ?? "").trim();
    if (!name)
      throw new Error(`players.csv row ${row.__rowNumber}: name is required`);
    await prisma.player.upsert({
      where: { name },
      update: { isActive: parseBoolean(row.isActive, true) },
      create: {
        name,
        isActive: parseBoolean(row.isActive, true),
      },
    });
  }
}

async function upsertSeasons(rows) {
  for (const row of rows) {
    const name = String(row.name ?? "").trim();
    if (!name) 
      throw new Error(`seasons.csv row ${row.__rowNumber}: name is required`);
    
    await prisma.season.upsert({
      where: { name },
      update: {
        startDate: optionalDate(row.startDate),
        endDate: optionalDate(row.endDate),
        isActive: parseBoolean(row.isActive, false),
      },
      create: {
        name,
        startDate: optionalDate(row.startDate),
        endDate: optionalDate(row.endDate),
        isActive: parseBoolean(row.isActive, false),
      },
    });
  }
}

async function upsertTournaments(rows) {
  for (const row of rows) {
    const seasonName = String(row.season ?? "").trim();
    const tournamentName = String(row.name ?? "").trim();

    if (!seasonName || !tournamentName) {
      throw new Error(
        `tournaments.csv row ${row.__rowNumber}: season and name are required`,
      );
    }

    const season = await prisma.season.findUnique({
      where: { name: seasonName },
      select: { id: true },
    });

    if (!season) {
      throw new Error(
        `tournaments.csv row ${row.__rowNumber}: unknown season "${seasonName}"`,
      );
    }

    await prisma.tournament.upsert({
      where: {
        seasonId_name: {
          seasonId: season.id,
          name: tournamentName,
        },
      },
      update: {
        playedAt: optionalDate(row.playedAt),
      },
      create: {
        seasonId: season.id,
        name: tournamentName,
        playedAt: optionalDate(row.playedAt),
      },
    });
  }
}

async function upsertResults(rows) {
  for (const row of rows) {
    const seasonName = String(row.season ?? "").trim();
    const tournamentName = String(row.tournament ?? "").trim();
    const playerName = String(row.player ?? "").trim();
    const deckTypeName = String(row.deckType ?? "").trim();

    if (!seasonName || !tournamentName || !playerName || !deckTypeName) {
      throw new Error(
        `results.csv row ${row.__rowNumber}: season, tournament, player and deckType are required`,
      );
    }

    const [season, player, deckType] = await Promise.all([
      prisma.season.findUnique({ where: { name: seasonName }, select: { id: true } }),
      prisma.player.findUnique({ where: { name: playerName }, select: { id: true } }),
      prisma.deckType.findUnique({ where: { name: deckTypeName }, select: { id: true } }),
    ]);

    if (!season) 
      throw new Error(`results.csv row ${row.__rowNumber}: unknown season "${seasonName}"`);

    const tournament = await prisma.tournament.findUnique({
      where: {
        seasonId_name: {
          seasonId: season.id,
          name: tournamentName,
        },
      },
      select: { id: true },
    });

    if (!tournament) {
      throw new Error(
        `results.csv row ${row.__rowNumber}: unknown tournament "${tournamentName}" for season "${seasonName}"`,
      );
    }

    if (!player) {
      throw new Error(`results.csv row ${row.__rowNumber}: unknown player "${playerName}"`);
    }

    if (!deckType) {
      throw new Error(`results.csv row ${row.__rowNumber}: unknown deckType "${deckTypeName}"`);
    }

    const matchesPlayed = parseInteger(row.matchesPlayed, "matchesPlayed");
    const wins = parseInteger(row.wins, "wins");
    const draws = parseInteger(row.draws, "draws");
    const losses = parseInteger(row.losses, "losses");

    if (wins + draws + losses !== matchesPlayed) {
      throw new Error(
        `results.csv row ${row.__rowNumber}: wins + draws + losses must equal matchesPlayed`,
      );
    }

    await prisma.tournamentResult.upsert({
      where: {
        tournamentId_playerId: {
          tournamentId: tournament.id,
          playerId: player.id,
        },
      },
      update: {
        deckTypeId: deckType.id,
        matchesPlayed,
        wins,
        draws,
        losses,
      },
      create: {
        tournamentId: tournament.id,
        playerId: player.id,
        deckTypeId: deckType.id,
        matchesPlayed,
        wins,
        draws,
        losses,
      },
    });
  }
}

async function upsertHallOfFame(rows) {
  for (const row of rows) {
    const seasonName = String(row.season ?? "").trim();
    const playerName = String(row.player ?? "").trim();
    const deckTypeName = String(row.deckType ?? "").trim();

    if (!seasonName || !playerName || !deckTypeName) {
      throw new Error(
        `hall_of_fame.csv row ${row.__rowNumber}: season, player and deckType are required`,
      );
    }

    const [season, player, deckType] = await Promise.all([
      prisma.season.findUnique({ where: { name: seasonName }, select: { id: true } }),
      prisma.player.findUnique({ where: { name: playerName }, select: { id: true } }),
      prisma.deckType.findUnique({ where: { name: deckTypeName }, select: { id: true } }),
    ]);

    if (!season || !player || !deckType) {
      throw new Error(
        `hall_of_fame.csv row ${row.__rowNumber}: season, player or deckType does not exist`,
      );
    }

    await prisma.hallOfFame.upsert({
      where: { seasonId: season.id },
      update: {
        playerId: player.id,
        deckTypeId: deckType.id,
        notes: String(row.notes ?? "").trim() || null,
      },
      create: {
        seasonId: season.id,
        playerId: player.id,
        deckTypeId: deckType.id,
        notes: String(row.notes ?? "").trim() || null,
      },
    });
  }
}

async function main() {
  const [players, seasons, tournaments, results, hallOfFame] = await Promise.all([
    readCsv("players.csv"),
    readCsv("seasons.csv"),
    readCsv("tournaments.csv"),
    readCsv("results.csv"),
    readCsv("hall_of_fame.csv"),
  ]);

  await upsertPlayers(players);
  await upsertSeasons(seasons);
  await upsertTournaments(tournaments);
  await upsertResults(results);
  await upsertHallOfFame(hallOfFame);

  console.log(
    `Imported ${players.length} players, ${seasons.length} seasons, ${tournaments.length} tournaments, ${results.length} results and ${hallOfFame.length} hall of fame entries.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectPrisma();
  });
