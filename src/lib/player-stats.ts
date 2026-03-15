import { getDeckTypeColorClasses, getDeckTypeDisplayName } from "./deck-type-colors";
import { PlayerArchiveItem, PlayerProfile } from "@/types/player";

/**
 * Calculates career statistics and processes player data from Prisma results.
 * Decouples business logic from database fetching.
 */
export function mapPlayerToArchiveItem(player: any): PlayerArchiveItem {
  const deckCounts = new Map<string, number>();
  let totalPoints = 0;

  player.results.forEach((r: any) => {
    deckCounts.set(r.deckType.name, (deckCounts.get(r.deckType.name) || 0) + 1);
    // Scoring: +1 participation, +3 win, +1 draw
    totalPoints += (r.matchesPlayed + r.wins * 3 + r.draws);
  });

  let mostPlayedName: string | null = null;
  let maxCount = 0;
  deckCounts.forEach((count, name) => {
    if (count > maxCount) {
      maxCount = count;
      mostPlayedName = name;
    }
  });

  return {
    id: player.id,
    name: player.name,
    mostPlayedDeck: mostPlayedName ? {
      name: getDeckTypeDisplayName(mostPlayedName),
      colorClasses: getDeckTypeColorClasses(mostPlayedName),
    } : null,
    tournamentCount: player.results.length,
    totalPoints,
    hallOfFameCount: player.hallOfFame.length,
    hasAbsoluteTitle: player.hallOfFame.some((h: any) => h.isAbsolute),
    hallOfFameTitle: (() => {
      const bestHoF = player.hallOfFame.find((h: any) => h.isAbsolute) || player.hallOfFame[0];
      if (!bestHoF) return null;
      
      const seasonNum = bestHoF.season.name.match(/\d+/)?.[0] || bestHoF.season.name;
      const typeName = getDeckTypeDisplayName(bestHoF.deckType.name);
      
      if (bestHoF.isAbsolute) {
        return `Campeón Liga ${typeName} · T${seasonNum}`;
      }
      return `Líder ${typeName} · T${seasonNum}`;
    })(),
  };
}

export function mapPlayerToProfile(player: any): PlayerProfile {
  let totalWins = 0;
  let totalDraws = 0;
  let totalLosses = 0;
  let totalMatches = 0;
  let totalPoints = 0;
  const deckCounts = new Map<string, number>();
  const deckStats = new Map<string, { wins: number; draws: number; matches: number }>();

  player.results.forEach((r: any) => {
    totalWins += r.wins;
    totalDraws += r.draws;
    totalLosses += r.losses;
    const matchesInTournament = r.wins + r.draws + r.losses;
    totalMatches += matchesInTournament;
    
    const pointsInTournament = (r.matchesPlayed + r.wins * 3 + r.draws);
    totalPoints += pointsInTournament;

    deckCounts.set(r.deckType.name, (deckCounts.get(r.deckType.name) || 0) + 1);
    
    const currentDeckStats = deckStats.get(r.deckType.name) || { wins: 0, draws: 0, matches: 0 };
    deckStats.set(r.deckType.name, {
      wins: currentDeckStats.wins + r.wins,
      draws: currentDeckStats.draws + r.draws,
      matches: currentDeckStats.matches + matchesInTournament
    });
  });

  const winRate = totalMatches > 0 ? (totalWins / totalMatches) * 100 : 0;
  const efficiency = totalMatches > 0 ? totalPoints / totalMatches : 0;
  
  let mainDeckType = "None";
  let maxCount = 0;
  deckCounts.forEach((count, name) => {
    if (count > maxCount) {
      maxCount = count;
      mainDeckType = getDeckTypeDisplayName(name);
    }
  });

  const hallOfFame = player.hallOfFame.map((h: any) => ({
    seasonName: h.season.name,
    deckTypeName: getDeckTypeDisplayName(h.deckType.name),
    deckTypeColorClasses: getDeckTypeColorClasses(h.deckType.name),
    isAbsolute: h.isAbsolute,
  }));

  const resultsBySeason = new Map<number, any>();
  
  player.results.forEach((r: any) => {
    const sId = r.tournament.season.id;
    if (!resultsBySeason.has(sId)) {
      resultsBySeason.set(sId, {
        seasonId: sId,
        seasonName: r.tournament.season.name,
        isCurrent: r.tournament.season.isActive,
        tournaments: [],
      });
    }

    const allResults = r.tournament.results.map((tr: any) => ({
      playerId: tr.playerId,
      score: tr.matchesPlayed + tr.wins * 3 + tr.draws
    })).sort((a: any, b: any) => b.score - a.score);
    
    const rank = allResults.findIndex((tr: any) => tr.playerId === player.id) + 1;

    resultsBySeason.get(sId).tournaments.push({
      id: r.tournament.id,
      name: r.tournament.name,
      date: r.tournament.playedAt,
      rank,
      wins: r.wins,
      draws: r.draws,
      losses: r.losses,
      points: r.matchesPlayed + r.wins * 3 + r.draws,
      deckTypeName: getDeckTypeDisplayName(r.deckType.name),
      deckTypeColorClasses: getDeckTypeColorClasses(r.deckType.name),
    });
  });

  const seasonalResults = Array.from(resultsBySeason.values())
    .sort((a, b) => {
      if (a.isCurrent) return -1;
      if (b.isCurrent) return 1;
      return b.seasonId - a.seasonId;
    });

  seasonalResults.forEach(s => {
    s.tournaments.sort((a: any, b: any) => {
      if (!a.date) return 1;
      if (!b.date) return -1;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  });

  const usedArchetypes = Array.from(deckCounts.entries())
    .map(([name, count]) => {
      const stats = deckStats.get(name) || { wins: 0, draws: 0, matches: 0 };
      return {
        name: getDeckTypeDisplayName(name),
        count,
        wins: stats.wins,
        draws: stats.draws,
        matches: stats.matches,
        winRate: stats.matches > 0 ? (stats.wins / stats.matches) * 100 : 0,
        colorClasses: getDeckTypeColorClasses(name),
      };
    })
    .sort((a, b) => b.count - a.count);

  return {
    id: player.id,
    name: player.name,
    stats: {
      winRate,
      totalMatches,
      totalWins,
      totalDraws,
      totalLosses,
      totalPoints,
      tournamentsPlayed: player.results.length,
      mainDeckType,
      efficiency,
    },
    hallOfFame,
    seasonalResults,
    usedArchetypes,
  };
}
