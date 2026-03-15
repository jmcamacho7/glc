import { prisma } from "@/lib/prisma";
import { Season, Tournament, TournamentResult, HallOfFame, DeckType, Player } from "@prisma/client";
import { buildSeasonStandings } from "./useHomePageData";

// Explicit types for better safety and IDE support
export type SeasonArchiveSummary = {
  id: number;
  name: string;
  startDate: Date | null;
  endDate: Date | null;
  tournamentCount: number;
  playerCount: number;
  hallOfFame: Array<{
    id: number;
    isAbsolute: boolean;
    notes: string | null;
    player: { id: number; name: string };
    deckType: { name: string };
  }>;
};

export type ArchetypeStats = {
  id: number;
  name: string;
  count: number;
  wins: number;
  draws: number;
  losses: number;
  winRate: number;
};

// Internal query types
type SeasonSummaryResult = Season & {
  _count: { tournaments: number };
  hallOfFame: {
    id: number;
    isAbsolute: boolean;
    notes: string | null;
    player: Pick<Player, "id" | "name">;
    deckType: Pick<DeckType, "name">;
  }[];
  tournaments: {
    results: Pick<TournamentResult, "playerId">[];
  }[];
};

export async function getPastSeasons(): Promise<SeasonArchiveSummary[]> {
  const seasons = await (prisma.season.findMany({
    where: { isActive: false },
    include: {
      _count: {
        select: { tournaments: true }
      },
      hallOfFame: {
        include: {
          player: { select: { id: true, name: true } },
          deckType: { select: { name: true } },
        },
        where: { isAbsolute: true },
        take: 1
      },
      tournaments: {
        include: {
          results: {
            select: { playerId: true }
          }
        }
      }
    },
    orderBy: { startDate: "desc" }
  }) as unknown as Promise<SeasonSummaryResult[]>);

  return seasons.map(s => {
    const uniquePlayers = new Set<number>();
    s.tournaments.forEach(t => t.results.forEach(r => uniquePlayers.add(r.playerId)));

    return {
      id: s.id,
      name: s.name,
      startDate: s.startDate,
      endDate: s.endDate,
      tournamentCount: s._count.tournaments,
      playerCount: uniquePlayers.size,
      hallOfFame: s.hallOfFame.map(hof => ({
        id: hof.id,
        player: { id: hof.player.id, name: hof.player.name },
        deckType: { name: hof.deckType.name },
        isAbsolute: hof.isAbsolute,
        notes: hof.notes
      }))
    };
  });
}

type SeasonDetailResult = Season & {
  tournaments: {
    results: (TournamentResult & {
      player: Pick<Player, "id" | "name">;
      deckType: Pick<DeckType, "id" | "name">;
    })[];
  }[];
  hallOfFame: {
    id: number;
    isAbsolute: boolean;
    notes: string | null;
    player: Pick<Player, "id" | "name">;
    deckType: Pick<DeckType, "id" | "name">;
  }[];
};

export async function getSeasonArchiveData(seasonId: number) {
  if (!seasonId || isNaN(seasonId)) return null;

  const season = await (prisma.season.findUnique({
    where: { id: seasonId },
    include: {
      tournaments: {
        include: {
          results: {
            include: {
              player: { select: { id: true, name: true } },
              deckType: { select: { id: true, name: true } },
            }
          }
        },
        orderBy: { playedAt: "desc" }
      },
      hallOfFame: {
        include: {
          player: { select: { id: true, name: true } },
          deckType: { select: { id: true, name: true } },
        },
        orderBy: [{ isAbsolute: "desc" }, { deckType: { name: "asc" } }]
      }
    }
  }) as unknown as Promise<SeasonDetailResult | null>);

  if (!season) return null;

  const allResults = season.tournaments.flatMap(t => t.results);
  const standings = buildSeasonStandings(allResults);

  const archMap = new Map<number, ArchetypeStats>();
  allResults.forEach(r => {
    const current = archMap.get(r.deckTypeId) || {
      id: r.deckTypeId,
      name: r.deckType.name,
      count: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      winRate: 0
    };
    current.count++;
    current.wins += r.wins;
    current.draws += r.draws;
    current.losses += r.losses;
    archMap.set(r.deckTypeId, current);
  });

  const archetypes = Array.from(archMap.values()).map(a => ({
    ...a,
    winRate: (a.wins + a.draws * 0.5) / (a.wins + a.draws + a.losses) || 0
  })).sort((a, b) => b.count - a.count);

  return {
    season,
    standings,
    archetypes,
    hallOfFame: season.hallOfFame,
  };
}

export type GlobalHoFResult = HallOfFame & {
  season: Pick<Season, "id" | "name">;
  player: Pick<Player, "id" | "name">;
  deckType: Pick<DeckType, "id" | "name">;
};

export async function getGlobalHallOfFame(): Promise<GlobalHoFResult[]> {
  return await (prisma.hallOfFame.findMany({
    include: {
      season: { select: { name: true, id: true } },
      player: { select: { name: true, id: true } },
      deckType: { select: { name: true, id: true } },
    },
    orderBy: [
      { season: { startDate: "desc" } }
    ]
  }) as unknown as Promise<GlobalHoFResult[]>);
}
