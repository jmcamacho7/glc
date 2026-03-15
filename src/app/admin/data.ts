import { AdminRole, Prisma } from "@prisma/client";
import { isDatabaseAvailable } from "@/lib/db-status";
import { getCurrentAdminUser } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const adminTabs = [
  { id: "overview", label: "Resumen" },
  { id: "catalog", label: "Catalogo" },
  { id: "players", label: "Jugadores" },
  { id: "seasons", label: "Temporadas" },
  { id: "tournaments", label: "Torneos" },
  { id: "results", label: "Resultados" },
  { id: "hall-of-fame", label: "Salón de la Fama" },
  { id: "types", label: "Tipos" },
  { id: "imports", label: "Importacion" },
  { id: "security", label: "Seguridad" },
  { id: "audit", label: "Auditoria" },
] as const;

export type AdminTab = (typeof adminTabs)[number]["id"];
export type AdminSearchParams = Record<string, string | string[] | undefined>;

const ADMIN_PAGE_SIZE = 12;

function isValidAdminTab(value: string): value is AdminTab {
  return adminTabs.some((tab) => tab.id === value);
}

function getSingleParam(params: AdminSearchParams, key: string): string | undefined {
  const value = params[key];
  return typeof value === "string" ? value : undefined;
}

function parsePositiveInt(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 1) return undefined;
  return parsed;
}

function getTotalPages(total: number) {
  return Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
}

export function buildAdminHref(state: {
  tab?: AdminTab;
  page?: number;
  playerId?: number;
  seasonId?: number;
  tournamentId?: number;
  deckTypeId?: number;
  hofId?: number;
  resultId?: number;
  adminUserId?: number;
}) {
  const searchParams = new URLSearchParams();
  if (state.tab) searchParams.set("tab", state.tab);
  if (state.page && state.page > 1) searchParams.set("page", String(state.page));
  if (state.playerId) searchParams.set("playerId", String(state.playerId));
  if (state.seasonId) searchParams.set("seasonId", String(state.seasonId));
  if (state.tournamentId) searchParams.set("tournamentId", String(state.tournamentId));
  if (state.deckTypeId) searchParams.set("deckTypeId", String(state.deckTypeId));
  if (state.hofId) searchParams.set("hofId", String(state.hofId));
  if (state.resultId) searchParams.set("resultId", String(state.resultId));
  if (state.adminUserId) searchParams.set("adminUserId", String(state.adminUserId));
  const query = searchParams.toString();
  return query ? `/admin?${query}` : "/admin";
}

export async function loadAdminPageData(searchParams: AdminSearchParams) {
  const dbAvailable = await isDatabaseAvailable();
  const errorMessage = typeof searchParams.error === "string" ? searchParams.error : null;
  const successMessage =
    typeof searchParams.success === "string" ? searchParams.success : null;

  const rawTab = getSingleParam(searchParams, "tab") ?? "overview";
  const activeTab = isValidAdminTab(rawTab) ? rawTab : "overview";
  const page = parsePositiveInt(getSingleParam(searchParams, "page")) ?? 1;
  const playerId = parsePositiveInt(getSingleParam(searchParams, "playerId"));
  const seasonId = parsePositiveInt(getSingleParam(searchParams, "seasonId"));
  const tournamentId = parsePositiveInt(getSingleParam(searchParams, "tournamentId"));
  const deckTypeId = parsePositiveInt(getSingleParam(searchParams, "deckTypeId"));
  const hofId = parsePositiveInt(getSingleParam(searchParams, "hofId"));
  const resultId = parsePositiveInt(getSingleParam(searchParams, "resultId"));
  const adminUserId = parsePositiveInt(getSingleParam(searchParams, "adminUserId"));

  const shared = {
    dbAvailable,
    errorMessage,
    successMessage,
    activeTab,
    page,
    filters: { playerId, seasonId, tournamentId, deckTypeId, hofId, resultId, adminUserId },
  };

  if (!dbAvailable) {
    return { ...shared, currentUser: null, adminUsersCount: 0 } as const;
  }

  const currentUser = await getCurrentAdminUser();
  const adminUsersCount = await prisma.adminUser.count();

  if (!currentUser) {
    return { ...shared, currentUser: null, adminUsersCount } as const;
  }

  const [playerCount, seasonCount, deckTypeCount, tournamentCount, resultCount, activeSeason] =
    await Promise.all([
      prisma.player.count(),
      prisma.season.count(),
      prisma.deckType.count(),
      prisma.tournament.count(),
      prisma.tournamentResult.count(),
      prisma.season.findFirst({
        where: { isActive: true },
        select: { name: true, startDate: true, endDate: true },
        orderBy: { startDate: "desc" },
      }),
    ]);

  const metrics = [
    { label: "Jugadores", value: playerCount, detail: "Base actual de participantes" },
    {
      label: "Temporadas",
      value: seasonCount,
      detail: activeSeason ? `Activa: ${activeSeason.name}` : "Sin temporada activa",
    },
    { label: "Torneos", value: tournamentCount, detail: "Eventos registrados" },
    { label: "Tipos", value: deckTypeCount, detail: "Arquetipos o energias" },
    { label: "Resultados", value: resultCount, detail: "Rendimiento por torneo" },
  ];

  const seasonsForForms = await prisma.season.findMany({
    select: { id: true, name: true },
    orderBy: [{ isActive: "desc" }, { startDate: "desc" }, { createdAt: "desc" }],
  });

  let tabData: Record<string, unknown> = {};

  if (activeTab === "overview") {
    const [players, tournaments] = await Promise.all([
      prisma.player.findMany({
        select: { id: true, name: true },
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
      prisma.tournament.findMany({
        select: { id: true, name: true, season: { select: { id: true, name: true } } },
        orderBy: [{ playedAt: "desc" }, { createdAt: "desc" }],
        take: 8,
      }),
    ]);
    tabData = { players, tournaments, activeSeason };
  }

  if (activeTab === "catalog") {
    const [players, deckTypes, seasons] = await Promise.all([
      prisma.player.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" }, take: 8 }),
      prisma.deckType.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" }, take: 12 }),
      prisma.season.findMany({
        select: { id: true, name: true, isActive: true },
        orderBy: [{ isActive: "desc" }, { createdAt: "desc" }],
        take: 8,
      }),
    ]);
    tabData = { players, deckTypes, seasons };
  }

  if (activeTab === "players") {
    const [total, players, selectedPlayer] = await Promise.all([
      prisma.player.count(),
      prisma.player.findMany({
        select: {
          id: true,
          name: true,
          isActive: true,
          _count: { select: { results: true, hallOfFame: true } },
        },
        orderBy: { name: "asc" },
        skip: (page - 1) * ADMIN_PAGE_SIZE,
        take: ADMIN_PAGE_SIZE,
      }),
      playerId
        ? prisma.player.findUnique({
            where: { id: playerId },
            select: { id: true, name: true, isActive: true },
          })
        : Promise.resolve(null),
    ]);
    tabData = { totalPages: getTotalPages(total), players, selectedPlayer, selectedPlayerId: playerId };
  }

  if (activeTab === "seasons") {
    const seasonWhere: Prisma.SeasonWhereInput = seasonId ? { id: seasonId } : {};
    const [total, seasons, selectedSeason] = await Promise.all([
      prisma.season.count({ where: seasonWhere }),
      prisma.season.findMany({
        where: seasonWhere,
        select: {
          id: true,
          name: true,
          isActive: true,
          startDate: true,
          endDate: true,
          _count: { select: { tournaments: true } },
          hallOfFame: {
            select: {
              player: { select: { name: true } },
              deckType: { select: { name: true } },
            },
          },
        },
        orderBy: [{ isActive: "desc" }, { startDate: "desc" }, { createdAt: "desc" }],
        skip: (page - 1) * ADMIN_PAGE_SIZE,
        take: ADMIN_PAGE_SIZE,
      }),
      seasonId
        ? prisma.season.findUnique({
            where: { id: seasonId },
            select: { id: true, name: true, isActive: true, startDate: true, endDate: true },
          })
        : Promise.resolve(null),
    ]);
    tabData = { totalPages: getTotalPages(total), seasons, selectedSeason, selectedSeasonId: seasonId };
  }

  if (activeTab === "tournaments") {
    const tournamentWhere: Prisma.TournamentWhereInput = {
      ...(seasonId ? { seasonId } : {}),
      ...(tournamentId ? { id: tournamentId } : {}),
    };
    const [total, tournaments, selectedTournament] = await Promise.all([
      prisma.tournament.count({ where: tournamentWhere }),
      prisma.tournament.findMany({
        where: tournamentWhere,
        select: {
          id: true,
          name: true,
          playedAt: true,
          season: { select: { id: true, name: true } },
          _count: { select: { results: true } },
        },
        orderBy: [{ playedAt: "desc" }, { createdAt: "desc" }],
        skip: (page - 1) * ADMIN_PAGE_SIZE,
        take: ADMIN_PAGE_SIZE,
      }),
      tournamentId
        ? prisma.tournament.findUnique({
            where: { id: tournamentId },
            select: { id: true, name: true, seasonId: true, playedAt: true },
          })
        : Promise.resolve(null),
    ]);
    tabData = {
      totalPages: getTotalPages(total),
      tournaments,
      selectedTournament,
      selectedSeasonId: seasonId,
      seasons: seasonsForForms,
    };
  }

  if (activeTab === "results") {
    const resultWhere: Prisma.TournamentResultWhereInput = {
      ...(playerId ? { playerId } : {}),
      ...(tournamentId ? { tournamentId } : {}),
      ...(deckTypeId ? { deckTypeId } : {}),
      ...(seasonId ? { tournament: { seasonId } } : {}),
    };
    const [total, results, players, tournaments, deckTypes, selectedResult] = await Promise.all([
      prisma.tournamentResult.count({ where: resultWhere }),
      prisma.tournamentResult.findMany({
        where: resultWhere,
        select: {
          id: true,
          matchesPlayed: true,
          wins: true,
          draws: true,
          losses: true,
          player: { select: { id: true, name: true } },
          deckType: { select: { id: true, name: true } },
          tournament: {
            select: { id: true, name: true, season: { select: { id: true, name: true } } },
          },
        },
        orderBy: [
          { tournament: { playedAt: "desc" } },
          { tournament: { createdAt: "desc" } },
          { player: { name: "asc" } },
        ],
        skip: (page - 1) * ADMIN_PAGE_SIZE,
        take: ADMIN_PAGE_SIZE,
      }),
      prisma.player.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
      prisma.tournament.findMany({
        select: { id: true, name: true },
        orderBy: [{ playedAt: "desc" }, { name: "asc" }],
      }),
      prisma.deckType.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
      resultId
        ? prisma.tournamentResult.findUnique({
            where: { id: resultId },
            select: {
              id: true,
              tournamentId: true,
              playerId: true,
              deckTypeId: true,
              matchesPlayed: true,
              wins: true,
              draws: true,
              losses: true,
            },
          })
        : Promise.resolve(null),
    ]);
    tabData = {
      totalPages: getTotalPages(total),
      results,
      players,
      tournaments,
      deckTypes,
      selectedResult,
      filters: { playerId, seasonId, tournamentId, deckTypeId },
    };
  }

  if (activeTab === "hall-of-fame") {
    const hofWhere: Prisma.HallOfFameWhereInput = {
      ...(seasonId ? { seasonId } : {}),
      ...(playerId ? { playerId } : {}),
      ...(deckTypeId ? { deckTypeId } : {}),
    };
    const [total, hallOfFame, players, deckTypes, selectedHof] = await Promise.all([
      prisma.hallOfFame.count({ where: hofWhere }),
      prisma.hallOfFame.findMany({
        where: hofWhere,
        include: {
          season: { select: { id: true, name: true } },
          player: { select: { id: true, name: true } },
          deckType: { select: { id: true, name: true } },
        },
        orderBy: [{ createdAt: "desc" }, { isAbsolute: "desc" }],
        skip: (page - 1) * ADMIN_PAGE_SIZE,
        take: ADMIN_PAGE_SIZE,
      }),
      prisma.player.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
      prisma.deckType.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
      hofId
        ? prisma.hallOfFame.findUnique({
            where: { id: hofId },
            include: { season: true, player: true, deckType: true },
          })
        : Promise.resolve(null),
    ]);
    tabData = {
      totalPages: getTotalPages(total),
      hallOfFame,
      players,
      deckTypes,
      seasons: seasonsForForms,
      selectedHof,
      filters: { seasonId, playerId, deckTypeId },
    };
  }

  if (activeTab === "types") {
    const typeWhere: Prisma.DeckTypeWhereInput = deckTypeId ? { id: deckTypeId } : {};
    const [total, deckTypes, selectedDeckType] = await Promise.all([
      prisma.deckType.count({ where: typeWhere }),
      prisma.deckType.findMany({
        where: typeWhere,
        select: {
          id: true,
          name: true,
          _count: { select: { results: true, champions: true } },
        },
        orderBy: { name: "asc" },
        skip: (page - 1) * ADMIN_PAGE_SIZE,
        take: ADMIN_PAGE_SIZE,
      }),
      deckTypeId
        ? prisma.deckType.findUnique({ where: { id: deckTypeId }, select: { id: true, name: true } })
        : Promise.resolve(null),
    ]);
    tabData = { totalPages: getTotalPages(total), deckTypes, selectedDeckType, selectedDeckTypeId: deckTypeId };
  }

  if (activeTab === "imports") {
    tabData = { seasons: seasonsForForms };
  }

  if (activeTab === "security") {
    const canSeeUsers = currentUser.role === AdminRole.SUPER_ADMIN;
    const [total, adminUsers, selectedAdminUser] = canSeeUsers
      ? await Promise.all([
          prisma.adminUser.count(),
          prisma.adminUser.findMany({
            select: { id: true, username: true, displayName: true, role: true },
            orderBy: { createdAt: "desc" },
            skip: (page - 1) * ADMIN_PAGE_SIZE,
            take: ADMIN_PAGE_SIZE,
          }),
          adminUserId
            ? prisma.adminUser.findUnique({
                where: { id: adminUserId },
                select: {
                  id: true,
                  username: true,
                  displayName: true,
                  role: true,
                  isActive: true,
                },
              })
            : Promise.resolve(null),
        ])
      : [0, [], null];
    tabData = { totalPages: getTotalPages(total), adminUsers, selectedAdminUser };
  }

  if (activeTab === "audit") {
    const [total, logs] = await Promise.all([
      prisma.auditLog.count(),
      prisma.auditLog.findMany({
        select: {
          id: true,
          summary: true,
          action: true,
          entityType: true,
          createdAt: true,
          actorUser: { select: { displayName: true, username: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * ADMIN_PAGE_SIZE,
        take: ADMIN_PAGE_SIZE,
      }),
    ]);
    tabData = { totalPages: getTotalPages(total), logs };
  }

  return {
    ...shared,
    currentUser,
    adminUsersCount,
    metrics,
    activeSeason,
    seasonsForForms,
    tabData,
  } as const;
}
