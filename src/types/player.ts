export type PlayerArchiveItem = {
  id: number;
  name: string;
  mostPlayedDeck: {
    name: string;
    colorClasses: string;
  } | null;
  tournamentCount: number;
  totalPoints: number;
  hallOfFameCount: number;
  hasAbsoluteTitle: boolean;
  hallOfFameTitle: string | null;
};

export type PlayerProfile = {
  id: number;
  name: string;
  stats: {
    winRate: number;
    totalMatches: number;
    totalWins: number;
    totalDraws: number;
    totalLosses: number;
    totalPoints: number;
    tournamentsPlayed: number;
    mainDeckType: string;
    efficiency: number;
  };
  hallOfFame: {
    seasonName: string;
    deckTypeName: string;
    deckTypeColorClasses: string;
    isAbsolute: boolean;
  }[];
  seasonalResults: {
    seasonId: number;
    seasonName: string;
    isCurrent: boolean;
    tournaments: {
      id: number;
      name: string;
      date: Date | null;
      rank: number;
      wins: number;
      draws: number;
      losses: number;
      points: number;
      deckTypeName: string;
      deckTypeColorClasses: string;
    }[];
  }[];
  usedArchetypes: {
    name: string;
    count: number;
    wins: number;
    draws: number;
    matches: number;
    winRate: number;
    colorClasses: string;
  }[];
};
