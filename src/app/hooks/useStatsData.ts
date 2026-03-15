import { prisma } from "@/lib/prisma";
import { getDeckTypeColorClasses, getDeckTypeDisplayName } from "@/lib/deck-type-colors";

export type GlobalRankingItem = {
  playerId: number;
  playerName: string;
  bestDeckType: string;
  bestDeckColorClasses: string;
  bestScore: number;
  totalTournaments: number;
  overallWins: number;
  overallDraws: number;
  overallLosses: number;
};

export type DetailedRankingItem = {
  playerId: number;
  playerName: string;
  deckTypeId: number;
  deckTypeName: string;
  colorClasses: string;
  score: number;
  wins: number;
  draws: number;
  losses: number;
  tournamentsPlayed: number;
};

export type ArchetypeStats = {
  name: string;
  displayName: string;
  colorClasses: string;
  totalMatches: number;
  totalWins: number;
  totalDraws: number;
  totalLosses: number;
  winRate: number;
  popularity: number; // % of total entries
  playerCount: number;
};

export type CircuitStats = {
  absoluteRanking: GlobalRankingItem[];
  detailedRanking: DetailedRankingItem[];
  archetypeStats: ArchetypeStats[];
};

export async function getCircuitStats(): Promise<CircuitStats> {
  const activeSeason = await prisma.season.findFirst({
    where: { isActive: true },
    include: {
      tournaments: {
        include: {
          results: {
            include: {
              player: true,
              deckType: true,
            }
          }
        }
      }
    }
  });

  if (!activeSeason) {
    return { absoluteRanking: [], detailedRanking: [], archetypeStats: [] };
  }

  const allResults = activeSeason.tournaments.flatMap(t => t.results);
  
  // 1. Detailed Ranking (All player-deck combinations)
  const detailedMap = new Map<string, DetailedRankingItem>();
  
  for (const r of allResults) {
    const key = `${r.playerId}-${r.deckTypeId}`;
    const score = r.matchesPlayed + r.wins * 3 + r.draws;
    
    if (!detailedMap.has(key)) {
      detailedMap.set(key, {
        playerId: r.playerId,
        playerName: r.player.name,
        deckTypeId: r.deckTypeId,
        deckTypeName: getDeckTypeDisplayName(r.deckType.name),
        colorClasses: getDeckTypeColorClasses(r.deckType.name),
        score,
        wins: r.wins,
        draws: r.draws,
        losses: r.losses,
        tournamentsPlayed: 1,
      });
    } else {
      const current = detailedMap.get(key)!;
      current.score += score;
      current.wins += r.wins;
      current.draws += r.draws;
      current.losses += r.losses;
      current.tournamentsPlayed += 1;
    }
  }

  const detailedRanking = Array.from(detailedMap.values()).sort((a, b) => b.score - a.score);

  // 2. Absolute Ranking (Best score per player)
  const playerMap = new Map<number, GlobalRankingItem>();
  
  for (const item of detailedRanking) {
    if (!playerMap.has(item.playerId)) {
      playerMap.set(item.playerId, {
        playerId: item.playerId,
        playerName: item.playerName,
        bestDeckType: item.deckTypeName,
        bestDeckColorClasses: item.colorClasses,
        bestScore: item.score,
        totalTournaments: item.tournamentsPlayed,
        overallWins: item.wins,
        overallDraws: item.draws,
        overallLosses: item.losses,
      });
    } else {
      const current = playerMap.get(item.playerId)!;
      current.totalTournaments += item.tournamentsPlayed;
      current.overallWins += item.wins;
      current.overallDraws += item.draws;
      current.overallLosses += item.losses;
      
      if (item.score > current.bestScore) {
        current.bestScore = item.score;
        current.bestDeckType = item.deckTypeName;
        current.bestDeckColorClasses = item.colorClasses;
      }
    }
  }

  const absoluteRanking = Array.from(playerMap.values()).sort((a, b) => b.bestScore - a.bestScore);

  // 3. Archetype Performance
  const archetypeMap = new Map<string, ArchetypeStats>();
  const totalEntries = allResults.length;

  for (const r of allResults) {
    const name = r.deckType.name;
    if (!archetypeMap.has(name)) {
      archetypeMap.set(name, {
        name,
        displayName: getDeckTypeDisplayName(name),
        colorClasses: getDeckTypeColorClasses(name),
        totalMatches: r.wins + r.draws + r.losses,
        totalWins: r.wins,
        totalDraws: r.draws,
        totalLosses: r.losses,
        winRate: 0,
        popularity: 0,
        playerCount: 0, // Will calculate after
      });
    } else {
      const stats = archetypeMap.get(name)!;
      stats.totalMatches += (r.wins + r.draws + r.losses);
      stats.totalWins += r.wins;
      stats.totalDraws += r.draws;
      stats.totalLosses += r.losses;
    }
  }

  // Calculate winrates and player counts
  archetypeMap.forEach((stats, typeName) => {
    stats.winRate = stats.totalMatches > 0 ? (stats.totalWins / stats.totalMatches) * 100 : 0;
    stats.popularity = (allResults.filter(r => r.deckType.name === typeName).length / totalEntries) * 100;
    
    // Unique players who played this archetype
    const uniquePlayers = new Set(allResults.filter(r => r.deckType.name === typeName).map(r => r.playerId));
    stats.playerCount = uniquePlayers.size;
  });

  const archetypeStats = Array.from(archetypeMap.values()).sort((a, b) => b.winRate - a.winRate);

  return {
    absoluteRanking,
    detailedRanking,
    archetypeStats,
  };
}
