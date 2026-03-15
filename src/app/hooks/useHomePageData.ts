import { prisma } from "@/lib/prisma";

export type StandingRow = {
  deckTypeId: number;
  deckTypeName: string;
  playerId: number;
  playerName: string;
  score: number;
  wins: number;
  draws: number;
  losses: number;
  matchesPlayed: number;
  tournamentsPlayed: number;
};

export type HomePageData = {
  activeSeason: {
    id: number;
    name: string;
    startDate: Date | null;
    endDate: Date | null;
    tournaments: Array<{
      id: number;
      name: string;
      playedAt: Date | null;
      results: Array<{
        tournamentId: number;
        matchesPlayed: number;
        wins: number;
        draws: number;
        losses: number;
        player: { id: number; name: string };
        deckType: { id: number; name: string };
      }>;
    }>;
  } | null;
  stats: Array<{
    label: string;
    value: number;
  }>;
  recentTournaments: Array<{
    id: number;
    name: string;
    playedAt: Date | null;
  }>;
  standings: StandingRow[];
};

function getScore(matchesPlayed: number, wins: number, draws: number) {
  return matchesPlayed + wins * 3 + draws;
}

export function buildSeasonStandings(
  results: Array<{
    tournamentId: number;
    matchesPlayed: number;
    wins: number;
    draws: number;
    losses: number;
    player: { id: number; name: string };
    deckType: { id: number; name: string };
  }>,
) {
  const byPlayerAndType = new Map<string, StandingRow>();

  for (const result of results) {
    const key = `${result.deckType.id}:${result.player.id}`;
    const current = byPlayerAndType.get(key);

    if (!current) {
      byPlayerAndType.set(key, {
        deckTypeId: result.deckType.id,
        deckTypeName: result.deckType.name,
        playerId: result.player.id,
        playerName: result.player.name,
        score: getScore(result.matchesPlayed, result.wins, result.draws),
        wins: result.wins,
        draws: result.draws,
        losses: result.losses,
        matchesPlayed: result.matchesPlayed,
        tournamentsPlayed: 1,
      });
      continue;
    }

    current.score += getScore(result.matchesPlayed, result.wins, result.draws);
    current.wins += result.wins;
    current.draws += result.draws;
    current.losses += result.losses;
    current.matchesPlayed += result.matchesPlayed;
    current.tournamentsPlayed += 1;
  }

  const bestByType = new Map<number, StandingRow>();

  for (const row of byPlayerAndType.values()) {
    const currentBest = bestByType.get(row.deckTypeId);

    if (
      !currentBest ||
      row.score > currentBest.score ||
      (row.score === currentBest.score && row.wins > currentBest.wins) ||
      (row.score === currentBest.score &&
        row.wins === currentBest.wins &&
        row.matchesPlayed > currentBest.matchesPlayed)
    ) {
      bestByType.set(row.deckTypeId, row);
    }
  }

  return Array.from(bestByType.values()).sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.wins !== a.wins) return b.wins - a.wins;
    return b.matchesPlayed - a.matchesPlayed;
  });
}

export async function getHomePageData(): Promise<HomePageData> {
  const activeSeason = await prisma.season.findFirst({
    where: { isActive: true },
    select: {
      id: true,
      name: true,
      startDate: true,
      endDate: true,
      tournaments: {
        select: {
          id: true,
          name: true,
          playedAt: true,
          results: {
            select: {
              tournamentId: true,
              matchesPlayed: true,
              wins: true,
              draws: true,
              losses: true,
              player: { select: { id: true, name: true } },
              deckType: { select: { id: true, name: true } },
            },
          },
        },
        orderBy: [{ playedAt: "desc" }, { createdAt: "desc" }],
      },
    },
    orderBy: { startDate: "desc" },
  });

  const [playerCount, seasonCount, tournamentCount, deckTypeCount, resultCount] =
    await Promise.all([
      prisma.player.count(),
      prisma.season.count(),
      prisma.tournament.count(),
      prisma.deckType.count(),
      prisma.tournamentResult.count(),
    ]);

  const seasonResults =
    activeSeason?.tournaments.flatMap((tournament) => tournament.results) ?? [];

  return {
    activeSeason,
    stats: [
      { label: "Jugadores", value: playerCount },
      { label: "Temporadas", value: seasonCount },
      { label: "Torneos", value: tournamentCount },
      { label: "Tipos", value: deckTypeCount },
      { label: "Resultados", value: resultCount },
    ],
    recentTournaments: activeSeason?.tournaments.slice(0, 4) ?? [],
    standings: buildSeasonStandings(seasonResults),
  };
}
