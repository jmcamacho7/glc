import { prisma } from "@/lib/prisma";

export type TournamentArchiveItem = {
  id: number;
  name: string;
  playedAt: Date | null;
  season: {
    id: number;
    name: string;
  };
  playerCount: number;
};

export async function getAllTournaments(): Promise<TournamentArchiveItem[]> {
  const tournaments = await prisma.tournament.findMany({
    select: {
      id: true,
      name: true,
      playedAt: true,
      season: {
        select: {
          id: true,
          name: true,
        },
      },
      _count: {
        select: {
          results: true,
        },
      },
    },
    orderBy: [
      { playedAt: "desc" },
      { createdAt: "desc" },
    ],
  });

  return tournaments.map((t) => ({
    id: t.id,
    name: t.name,
    playedAt: t.playedAt,
    season: t.season,
    playerCount: t._count.results,
  }));
}

export type SeasonFilterItem = {
  id: number;
  name: string;
};

export async function getSeasonsForFilter(): Promise<SeasonFilterItem[]> {
  return prisma.season.findMany({
    select: {
      id: true,
      name: true,
    },
    orderBy: {
      startDate: "desc",
    },
  });
}

function getScore(matchesPlayed: number, wins: number, draws: number) {
  return matchesPlayed + wins * 3 + draws;
}

const DECK_COLORS = [
  "#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", 
  "#ec4899", "#06b6d4", "#f97316", "#84cc16", "#14b8a6"
];

export async function getTournamentDetails(id: number) {
  const tournament = await prisma.tournament.findUnique({
    where: { id },
    include: {
      season: true,
      results: {
        include: {
          player: true,
          deckType: true,
        },
      },
    },
  });

  if (!tournament) return null;

  const standings = tournament.results
    .map((r) => ({
      playerId: r.player.id,
      playerName: r.player.name,
      deckTypeName: r.deckType.name,
      wins: r.wins,
      draws: r.draws,
      losses: r.losses,
      score: getScore(r.matchesPlayed, r.wins, r.draws),
    }))
    .sort((a, b) => b.score - a.score);

  const standingsWithRank = standings.map((s, i) => ({
    ...s,
    rank: i + 1,
  }));

  const metaCount = new Map<string, number>();
  tournament.results.forEach((r) => {
    metaCount.set(r.deckType.name, (metaCount.get(r.deckType.name) || 0) + 1);
  });

  const totalPlayers = tournament.results.length;
  const metaDistribution = Array.from(metaCount.entries())
    .map(([name, count], index) => ({
      name,
      count,
      percentage: (count / totalPlayers) * 100,
      color: DECK_COLORS[index % DECK_COLORS.length],
    }))
    .sort((a, b) => b.count - a.count);

  return {
    id: tournament.id,
    name: tournament.name,
    playedAt: tournament.playedAt,
    seasonName: tournament.season.name,
    standings: standingsWithRank,
    metaDistribution,
  };
}
