import { prisma } from "@/lib/prisma";
import { mapPlayerToArchiveItem, mapPlayerToProfile } from "@/lib/player-stats";
import { PlayerArchiveItem, PlayerProfile } from "@/types/player";

/**
 * Fetches all active players and their summary statistics for the archive.
 * Delegates data mapping to specialized utility functions.
 */
export async function getAllPlayers(): Promise<PlayerArchiveItem[]> {
  const players = await prisma.player.findMany({
    where: { isActive: true },
    include: {
      results: {
        include: {
          deckType: true,
        },
      },
      hallOfFame: {
        include: {
          season: true,
          deckType: true,
        },
      },
    },
  });

  return players
    .map(mapPlayerToArchiveItem)
    .sort((a, b) => b.totalPoints - a.totalPoints);
}

/**
 * Fetches a complete player profile including career history and seasonal breakdown.
 * Uses complex Prisma includes and delegates statistics calculation.
 */
export async function getPlayerProfile(id: number): Promise<PlayerProfile | null> {
  const player = await prisma.player.findUnique({
    where: { id },
    include: {
      hallOfFame: {
        include: {
          season: true,
          deckType: true,
        },
      },
      results: {
        include: {
          tournament: {
            include: {
              season: true,
              results: true,
            },
          },
          deckType: true,
        },
      },
    },
  });

  if (!player) return null;

  return mapPlayerToProfile(player);
}

