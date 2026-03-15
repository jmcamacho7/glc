import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type ImportActor = {
  seasonId: number;
  csvContent: string;
};

type ParsedSourceRow = {
  tournamentName: string;
  playerName: string;
  deckTypeName: string;
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  points: number;
  rowNumber: number;
};

function parseCsvLine(line: string) {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const next = line[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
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

function normalizeHeader(header: string) {
  return header
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/Ã­a/g, "ia")
    .toLowerCase()
    .trim();
}

function normalizeDeckTypeName(name: string) {
  const value = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/Ã³/g, "o")
    .replace(/Ã©/g, "e")
    .replace(/Ã¡/g, "a")
    .trim()
    .toLowerCase();

  switch (value) {
    case "electrica":
      return "Electrica";
    case "psiquico":
      return "Psiquico";
    case "lucha":
      return "Lucha";
    case "fuego":
      return "Fuego";
    case "normal":
      return "Normal";
    case "agua":
      return "Agua";
    case "siniestro":
      return "Siniestro";
    case "dragon":
      return "Dragon";
    case "metal":
      return "Metal";
    case "planta":
      return "Planta";
    case "hada":
      return "Hada";
    default:
      return name.trim();
  }
}

function parseInteger(rawValue: string, label: string, rowNumber: number) {
  const value = Number.parseInt(String(rawValue ?? "").trim(), 10);

  if (Number.isNaN(value)) {
    throw new Error(`Fila ${rowNumber}: ${label} no es un numero valido.`);
  }

  return value;
}

function parseSourceCsv(csvContent: string) {
  const lines = csvContent
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);

  if (lines.length < 2) {
    throw new Error("El CSV no tiene suficientes filas para importar.");
  }

  const rawHeaders = parseCsvLine(lines[0]);
  const headers = rawHeaders.map(normalizeHeader);
  const headerIndex = new Map(headers.map((header, index) => [header, index]));

  const requiredHeaders = [
    "torneo",
    "jugador",
    "tipo de energia",
    "partidas jugadas",
    "victorias",
    "puntos",
  ];

  for (const header of requiredHeaders) {
    if (!headerIndex.has(header)) {
      throw new Error(`Falta la columna obligatoria "${header}" en el CSV.`);
    }
  }

  return lines.slice(1).flatMap((line, index) => {
    const rowNumber = index + 2;
    const values = parseCsvLine(line);
    const tournamentName = values[headerIndex.get("torneo")!] ?? "";
    const playerName = values[headerIndex.get("jugador")!] ?? "";
    const deckTypeName = values[headerIndex.get("tipo de energia")!] ?? "";

    if (!tournamentName && !playerName && !deckTypeName) {
      return [];
    }

    const matchesPlayed = parseInteger(
      values[headerIndex.get("partidas jugadas")!] ?? "",
      "Partidas jugadas",
      rowNumber,
    );
    const wins = parseInteger(values[headerIndex.get("victorias")!] ?? "", "Victorias", rowNumber);
    
    // Draws column is now optional
    const drawsIndex = headerIndex.get("empates");
    const draws = drawsIndex !== undefined 
      ? parseInteger(values[drawsIndex] ?? "", "Empates", rowNumber)
      : 0;

    const points = parseInteger(values[headerIndex.get("puntos")!] ?? "", "Puntos", rowNumber);
    const losses = matchesPlayed - wins - draws;

    if (!tournamentName || !playerName || !deckTypeName) {
      throw new Error(`Fila ${rowNumber}: torneo, jugador y tipo de energia son obligatorios.`);
    }

    if (losses < 0) {
      throw new Error(`Fila ${rowNumber}: victorias + empates supera las partidas jugadas.`);
    }

    return [
      {
        tournamentName: tournamentName.trim(),
        playerName: playerName.trim(),
        deckTypeName: normalizeDeckTypeName(deckTypeName),
        matchesPlayed,
        wins,
        draws,
        losses,
        points,
        rowNumber,
      } satisfies ParsedSourceRow,
    ];
  });
}

function inferTournamentDate(
  tournamentName: string,
  seasonStartDate: Date | null,
  seasonEndDate: Date | null,
) {
  const match = tournamentName.match(/(\d{1,2})\/(\d{1,2})$/);

  if (!match) {
    return null;
  }

  const day = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);

  if (day < 1 || day > 31 || month < 1 || month > 12) {
    return null;
  }

  const candidateYears = new Set<number>();

  if (seasonStartDate) candidateYears.add(seasonStartDate.getUTCFullYear());
  if (seasonEndDate) candidateYears.add(seasonEndDate.getUTCFullYear());
  if (candidateYears.size === 0) candidateYears.add(new Date().getUTCFullYear());

  for (const year of candidateYears) {
    const candidate = new Date(Date.UTC(year, month - 1, day));

    if (
      (!seasonStartDate || candidate >= new Date(Date.UTC(
        seasonStartDate.getUTCFullYear(),
        seasonStartDate.getUTCMonth(),
        seasonStartDate.getUTCDate(),
      ))) &&
      (!seasonEndDate || candidate <= new Date(Date.UTC(
        seasonEndDate.getUTCFullYear(),
        seasonEndDate.getUTCMonth(),
        seasonEndDate.getUTCDate(),
      )))
    ) {
      return candidate;
    }
  }

  const fallbackYear = seasonStartDate?.getUTCFullYear() ?? new Date().getUTCFullYear();
  return new Date(Date.UTC(fallbackYear, month - 1, day));
}

export async function importTournamentRegistryCsv({
  seasonId,
  csvContent,
}: ImportActor) {
  const rows = parseSourceCsv(csvContent);

  const season = await prisma.season.findUnique({
    where: { id: seasonId },
    select: { id: true, name: true, startDate: true, endDate: true },
  });

  if (!season) {
    throw new Error("La temporada seleccionada no existe.");
  }

  const stats = {
    playersCreated: 0,
    deckTypesCreated: 0,
    tournamentsCreated: 0,
    resultsCreated: 0,
    resultsUpdated: 0,
    rowsImported: rows.length,
  };

  const tournamentCache = new Map<string, { id: number }>();
  const playerCache = new Map<string, { id: number }>();
  const deckTypeCache = new Map<string, { id: number }>();

  for (const row of rows) {
    let player = playerCache.get(row.playerName);
    if (!player) {
      const existingPlayer = await prisma.player.findUnique({
        where: { name: row.playerName },
        select: { id: true },
      });

      if (!existingPlayer) {
        player = await prisma.player.create({
          data: { name: row.playerName },
          select: { id: true },
        });
        stats.playersCreated += 1;
      } else {
        player = existingPlayer;
      }

      playerCache.set(row.playerName, player);
    }

    let deckType = deckTypeCache.get(row.deckTypeName);
    if (!deckType) {
      const existingDeckType = await prisma.deckType.findUnique({
        where: { name: row.deckTypeName },
        select: { id: true },
      });

      if (!existingDeckType) {
        deckType = await prisma.deckType.create({
          data: { name: row.deckTypeName },
          select: { id: true },
        });
        stats.deckTypesCreated += 1;
      } else {
        deckType = existingDeckType;
      }

      deckTypeCache.set(row.deckTypeName, deckType);
    }

    let tournament = tournamentCache.get(row.tournamentName);
    if (!tournament) {
      const existingTournament = await prisma.tournament.findUnique({
        where: {
          seasonId_name: {
            seasonId: season.id,
            name: row.tournamentName,
          },
        },
        select: { id: true },
      });

      if (!existingTournament) {
        tournament = await prisma.tournament.create({
          data: {
            seasonId: season.id,
            name: row.tournamentName,
            playedAt: inferTournamentDate(row.tournamentName, season.startDate, season.endDate),
          },
          select: { id: true },
        });
        stats.tournamentsCreated += 1;
      } else {
        tournament = existingTournament;
      }

      tournamentCache.set(row.tournamentName, tournament);
    }

    const existingResult = await prisma.tournamentResult.findUnique({
      where: {
        tournamentId_playerId: {
          tournamentId: tournament.id,
          playerId: player.id,
        },
      },
      select: { id: true },
    });

    await prisma.tournamentResult.upsert({
      where: {
        tournamentId_playerId: {
          tournamentId: tournament.id,
          playerId: player.id,
        },
      },
      update: {
        deckTypeId: deckType.id,
        matchesPlayed: row.matchesPlayed,
        wins: row.wins,
        draws: row.draws,
        losses: row.losses,
      },
      create: {
        tournamentId: tournament.id,
        playerId: player.id,
        deckTypeId: deckType.id,
        matchesPlayed: row.matchesPlayed,
        wins: row.wins,
        draws: row.draws,
        losses: row.losses,
      },
    });

    if (existingResult) {
      stats.resultsUpdated += 1;
    } else {
      stats.resultsCreated += 1;
    }
  }

  return {
    season,
    stats,
    payload: {
      season: season.name,
      rowsImported: stats.rowsImported,
      playersCreated: stats.playersCreated,
      deckTypesCreated: stats.deckTypesCreated,
      tournamentsCreated: stats.tournamentsCreated,
      resultsCreated: stats.resultsCreated,
      resultsUpdated: stats.resultsUpdated,
    } satisfies Prisma.InputJsonValue,
  };
}
