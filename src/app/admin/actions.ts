"use server";

import { AuditAction, AdminRole } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAuditLog } from "@/lib/audit-log";
import { clearAdminSession, createAdminSession, requireAdminUser } from "@/lib/admin-auth";
import { importTournamentRegistryCsv } from "@/lib/league-csv-import";
import { hashPassword, verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";

function getRedirectTab(formData: FormData) {
  const value = String(formData.get("redirectTab") ?? "").trim();
  return value || undefined;
}

function redirectWithMessage(
  kind: "error" | "success",
  message: string,
  redirectTab?: string,
): never {
  const params = new URLSearchParams({ [kind]: message });
  if (redirectTab) {
    params.set("tab", redirectTab);
  }
  redirect(`/admin?${params.toString()}`);
}

function readText(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function readOptionalId(formData: FormData, key: string) {
  const value = Number(formData.get(key));
  return Number.isNaN(value) || value < 1 ? undefined : value;
}

async function ensureSuperAdmin() {
  const actor = await requireAdminUser();
  if (actor.role !== AdminRole.SUPER_ADMIN) {
    redirectWithMessage("error", "Solo el superadmin puede realizar esta accion.", "security");
  }
  return actor;
}

export async function loginAction(formData: FormData) {
  const username = readText(formData, "username");
  const password = readText(formData, "password");

  if (!username || !password) {
    redirectWithMessage("error", "Usuario y contrasena obligatorios.");
  }

  const user = await prisma.adminUser.findUnique({
    where: { username },
  });

  if (!user || !user.isActive || !verifyPassword(password, user.passwordHash)) {
    redirectWithMessage("error", "Credenciales invalidas.");
  }

  await createAdminSession(user.id);
  await createAuditLog({
    actorUserId: user.id,
    action: AuditAction.LOGIN,
    entityType: "AdminUser",
    entityId: String(user.id),
    summary: `Inicio de sesion de ${user.username}`,
  });

  redirectWithMessage("success", "Sesion iniciada.");
}

export async function logoutAction() {
  const user = await requireAdminUser();

  await createAuditLog({
    actorUserId: user.id,
    action: AuditAction.LOGOUT,
    entityType: "AdminUser",
    entityId: String(user.id),
    summary: `Cierre de sesion de ${user.username}`,
  });

  await clearAdminSession();
  redirect("/admin?success=Sesion%20cerrada.");
}

export async function createAdminUserAction(formData: FormData) {
  const actor = await ensureSuperAdmin();
  const redirectTab = getRedirectTab(formData);

  const username = readText(formData, "username").toLowerCase();
  const displayName = readText(formData, "displayName");
  const password = readText(formData, "password");
  const role = readText(formData, "role") === "SUPER_ADMIN" ? AdminRole.SUPER_ADMIN : AdminRole.ADMIN;

  if (!username || !displayName || password.length < 12) {
    redirectWithMessage(
      "error",
      "Usuario, nombre y contrasena de al menos 12 caracteres son obligatorios.",
      redirectTab,
    );
  }

  const createdUser = await prisma.adminUser.create({
    data: {
      username,
      displayName,
      passwordHash: hashPassword(password),
      role,
    },
  });

  await createAuditLog({
    actorUserId: actor.id,
    action: AuditAction.CREATE,
    entityType: "AdminUser",
    entityId: String(createdUser.id),
    summary: `Creado usuario admin ${createdUser.username}`,
    payload: {
      username: createdUser.username,
      displayName: createdUser.displayName,
      role: createdUser.role,
    },
  });

  revalidatePath("/admin");
  redirectWithMessage("success", "Usuario administrativo creado.", redirectTab);
}

export async function updateAdminUserAction(formData: FormData) {
  const actor = await ensureSuperAdmin();
  const redirectTab = getRedirectTab(formData) ?? "security";
  const adminUserId = readOptionalId(formData, "adminUserId");
  const username = readText(formData, "username").toLowerCase();
  const displayName = readText(formData, "displayName");
  const password = readText(formData, "password");
  const role = readText(formData, "role") === "SUPER_ADMIN" ? AdminRole.SUPER_ADMIN : AdminRole.ADMIN;
  const isActive = formData.get("isActive") === "on";

  if (!adminUserId || !username || !displayName) {
    redirectWithMessage("error", "Faltan datos del usuario admin.", redirectTab);
  }

  const data: {
    username: string;
    displayName: string;
    role: AdminRole;
    isActive: boolean;
    passwordHash?: string;
  } = {
    username,
    displayName,
    role,
    isActive,
  };

  if (password) {
    if (password.length < 12) {
      redirectWithMessage("error", "La nueva contrasena debe tener al menos 12 caracteres.", redirectTab);
    }
    data.passwordHash = hashPassword(password);
  }

  const updatedUser = await prisma.adminUser.update({
    where: { id: adminUserId },
    data,
  });

  await createAuditLog({
    actorUserId: actor.id,
    action: AuditAction.UPDATE,
    entityType: "AdminUser",
    entityId: String(updatedUser.id),
    summary: `Actualizado usuario admin ${updatedUser.username}`,
    payload: {
      username: updatedUser.username,
      displayName: updatedUser.displayName,
      role: updatedUser.role,
      isActive: updatedUser.isActive,
    },
  });

  revalidatePath("/admin");
  redirectWithMessage("success", "Usuario administrativo actualizado.", redirectTab);
}

export async function deleteAdminUserAction(formData: FormData) {
  const actor = await ensureSuperAdmin();
  const redirectTab = getRedirectTab(formData) ?? "security";
  const adminUserId = readOptionalId(formData, "adminUserId");

  if (!adminUserId) {
    redirectWithMessage("error", "Usuario admin no valido.", redirectTab);
  }

  if (actor.id === adminUserId) {
    redirectWithMessage("error", "No puedes eliminar tu propio usuario.", redirectTab);
  }

  const deletedUser = await prisma.adminUser.delete({
    where: { id: adminUserId },
  });

  await createAuditLog({
    actorUserId: actor.id,
    action: AuditAction.DELETE,
    entityType: "AdminUser",
    entityId: String(deletedUser.id),
    summary: `Eliminado usuario admin ${deletedUser.username}`,
    payload: { username: deletedUser.username },
  });

  revalidatePath("/admin");
  redirectWithMessage("success", "Usuario administrativo eliminado.", redirectTab);
}

export async function createPlayerAction(formData: FormData) {
  const actor = await requireAdminUser();
  const redirectTab = getRedirectTab(formData);
  const name = readText(formData, "name");

  if (!name) {
    redirectWithMessage("error", "El nombre del jugador es obligatorio.", redirectTab);
  }

  const player = await prisma.player.create({
    data: { name },
  });

  await createAuditLog({
    actorUserId: actor.id,
    action: AuditAction.CREATE,
    entityType: "Player",
    entityId: String(player.id),
    summary: `Creado jugador ${player.name}`,
    payload: { name: player.name },
  });

  revalidatePath("/admin");
  redirectWithMessage("success", "Jugador creado.", redirectTab);
}

export async function updatePlayerAction(formData: FormData) {
  const actor = await requireAdminUser();
  const redirectTab = getRedirectTab(formData) ?? "players";
  const playerId = readOptionalId(formData, "playerId");
  const name = readText(formData, "name");
  const isActive = formData.get("isActive") === "on";

  if (!playerId || !name) {
    redirectWithMessage("error", "Jugador no valido.", redirectTab);
  }

  const player = await prisma.player.update({
    where: { id: playerId },
    data: { name, isActive },
  });

  await createAuditLog({
    actorUserId: actor.id,
    action: AuditAction.UPDATE,
    entityType: "Player",
    entityId: String(player.id),
    summary: `Actualizado jugador ${player.name}`,
    payload: { name: player.name, isActive: player.isActive },
  });

  revalidatePath("/admin");
  redirectWithMessage("success", "Jugador actualizado.", redirectTab);
}

export async function deletePlayerAction(formData: FormData) {
  const actor = await requireAdminUser();
  const redirectTab = getRedirectTab(formData) ?? "players";
  const playerId = readOptionalId(formData, "playerId");

  if (!playerId) {
    redirectWithMessage("error", "Jugador no valido.", redirectTab);
  }

  const player = await prisma.player.delete({ where: { id: playerId } });

  await createAuditLog({
    actorUserId: actor.id,
    action: AuditAction.DELETE,
    entityType: "Player",
    entityId: String(player.id),
    summary: `Eliminado jugador ${player.name}`,
    payload: { name: player.name },
  });

  revalidatePath("/admin");
  redirectWithMessage("success", "Jugador eliminado.", redirectTab);
}

export async function createDeckTypeAction(formData: FormData) {
  const actor = await requireAdminUser();
  const redirectTab = getRedirectTab(formData);
  const name = readText(formData, "name");

  if (!name) {
    redirectWithMessage("error", "El tipo de mazo es obligatorio.", redirectTab);
  }

  const deckType = await prisma.deckType.create({
    data: { name },
  });

  await createAuditLog({
    actorUserId: actor.id,
    action: AuditAction.CREATE,
    entityType: "DeckType",
    entityId: String(deckType.id),
    summary: `Creado tipo ${deckType.name}`,
    payload: { name: deckType.name },
  });

  revalidatePath("/admin");
  redirectWithMessage("success", "Tipo de mazo creado.", redirectTab);
}

export async function updateDeckTypeAction(formData: FormData) {
  const actor = await requireAdminUser();
  const redirectTab = getRedirectTab(formData) ?? "types";
  const deckTypeId = readOptionalId(formData, "deckTypeId");
  const name = readText(formData, "name");

  if (!deckTypeId || !name) {
    redirectWithMessage("error", "Tipo no valido.", redirectTab);
  }

  const deckType = await prisma.deckType.update({
    where: { id: deckTypeId },
    data: { name },
  });

  await createAuditLog({
    actorUserId: actor.id,
    action: AuditAction.UPDATE,
    entityType: "DeckType",
    entityId: String(deckType.id),
    summary: `Actualizado tipo ${deckType.name}`,
    payload: { name: deckType.name },
  });

  revalidatePath("/admin");
  redirectWithMessage("success", "Tipo de mazo actualizado.", redirectTab);
}

export async function deleteDeckTypeAction(formData: FormData) {
  const actor = await requireAdminUser();
  const redirectTab = getRedirectTab(formData) ?? "types";
  const deckTypeId = readOptionalId(formData, "deckTypeId");

  if (!deckTypeId) {
    redirectWithMessage("error", "Tipo no valido.", redirectTab);
  }

  const deckType = await prisma.deckType.delete({ where: { id: deckTypeId } });

  await createAuditLog({
    actorUserId: actor.id,
    action: AuditAction.DELETE,
    entityType: "DeckType",
    entityId: String(deckType.id),
    summary: `Eliminado tipo ${deckType.name}`,
    payload: { name: deckType.name },
  });

  revalidatePath("/admin");
  redirectWithMessage("success", "Tipo de mazo eliminado.", redirectTab);
}

export async function createSeasonAction(formData: FormData) {
  const actor = await requireAdminUser();
  const redirectTab = getRedirectTab(formData);
  const name = readText(formData, "name");
  const startDateValue = readText(formData, "startDate");
  const endDateValue = readText(formData, "endDate");
  const isActive = formData.get("isActive") === "on";

  if (!name) {
    redirectWithMessage("error", "El nombre de la temporada es obligatorio.", redirectTab);
  }

  if (isActive) {
    await prisma.season.updateMany({
      where: { isActive: true },
      data: { isActive: false },
    });
  }

  const season = await prisma.season.create({
    data: {
      name,
      startDate: startDateValue ? new Date(startDateValue) : null,
      endDate: endDateValue ? new Date(endDateValue) : null,
      isActive,
    },
  });

  await createAuditLog({
    actorUserId: actor.id,
    action: AuditAction.CREATE,
    entityType: "Season",
    entityId: String(season.id),
    summary: `Creada temporada ${season.name}`,
    payload: {
      name: season.name,
      startDate: season.startDate?.toISOString() ?? null,
      endDate: season.endDate?.toISOString() ?? null,
      isActive: season.isActive,
    },
  });

  revalidatePath("/admin");
  redirectWithMessage("success", "Temporada creada.", redirectTab);
}

export async function updateSeasonAction(formData: FormData) {
  const actor = await requireAdminUser();
  const redirectTab = getRedirectTab(formData) ?? "seasons";
  const seasonId = readOptionalId(formData, "seasonId");
  const name = readText(formData, "name");
  const startDateValue = readText(formData, "startDate");
  const endDateValue = readText(formData, "endDate");
  const isActive = formData.get("isActive") === "on";

  if (!seasonId || !name) {
    redirectWithMessage("error", "Temporada no valida.", redirectTab);
  }

  if (isActive) {
    await prisma.season.updateMany({
      where: { isActive: true, NOT: { id: seasonId } },
      data: { isActive: false },
    });
  }

  const season = await prisma.season.update({
    where: { id: seasonId },
    data: {
      name,
      startDate: startDateValue ? new Date(startDateValue) : null,
      endDate: endDateValue ? new Date(endDateValue) : null,
      isActive,
    },
  });

  await createAuditLog({
    actorUserId: actor.id,
    action: AuditAction.UPDATE,
    entityType: "Season",
    entityId: String(season.id),
    summary: `Actualizada temporada ${season.name}`,
    payload: {
      name: season.name,
      startDate: season.startDate?.toISOString() ?? null,
      endDate: season.endDate?.toISOString() ?? null,
      isActive: season.isActive,
    },
  });

  revalidatePath("/admin");
  redirectWithMessage("success", "Temporada actualizada.", redirectTab);
}

export async function deleteSeasonAction(formData: FormData) {
  const actor = await requireAdminUser();
  const redirectTab = getRedirectTab(formData) ?? "seasons";
  const seasonId = readOptionalId(formData, "seasonId");

  if (!seasonId) {
    redirectWithMessage("error", "Temporada no valida.", redirectTab);
  }

  const season = await prisma.season.delete({ where: { id: seasonId } });

  await createAuditLog({
    actorUserId: actor.id,
    action: AuditAction.DELETE,
    entityType: "Season",
    entityId: String(season.id),
    summary: `Eliminada temporada ${season.name}`,
    payload: { name: season.name },
  });

  revalidatePath("/admin");
  redirectWithMessage("success", "Temporada eliminada.", redirectTab);
}

export async function createTournamentAction(formData: FormData) {
  const actor = await requireAdminUser();
  const redirectTab = getRedirectTab(formData);
  const seasonId = Number(formData.get("seasonId"));
  const name = readText(formData, "name");
  const playedAtValue = readText(formData, "playedAt");

  if (!seasonId || !name) {
    redirectWithMessage(
      "error",
      "Temporada y nombre del torneo son obligatorios.",
      redirectTab,
    );
  }

  const tournament = await prisma.tournament.create({
    data: {
      seasonId,
      name,
      playedAt: playedAtValue ? new Date(playedAtValue) : null,
    },
    include: {
      season: true,
    },
  });

  await createAuditLog({
    actorUserId: actor.id,
    action: AuditAction.CREATE,
    entityType: "Tournament",
    entityId: String(tournament.id),
    summary: `Creado torneo ${tournament.name}`,
    payload: {
      name: tournament.name,
      season: tournament.season.name,
      playedAt: tournament.playedAt?.toISOString() ?? null,
    },
  });

  revalidatePath("/admin");
  redirectWithMessage("success", "Torneo creado.", redirectTab);
}

export async function updateTournamentAction(formData: FormData) {
  const actor = await requireAdminUser();
  const redirectTab = getRedirectTab(formData) ?? "tournaments";
  const tournamentId = readOptionalId(formData, "tournamentId");
  const seasonId = readOptionalId(formData, "seasonId");
  const name = readText(formData, "name");
  const playedAtValue = readText(formData, "playedAt");

  if (!tournamentId || !seasonId || !name) {
    redirectWithMessage("error", "Torneo no valido.", redirectTab);
  }

  const tournament = await prisma.tournament.update({
    where: { id: tournamentId },
    data: {
      seasonId,
      name,
      playedAt: playedAtValue ? new Date(playedAtValue) : null,
    },
    include: { season: true },
  });

  await createAuditLog({
    actorUserId: actor.id,
    action: AuditAction.UPDATE,
    entityType: "Tournament",
    entityId: String(tournament.id),
    summary: `Actualizado torneo ${tournament.name}`,
    payload: {
      name: tournament.name,
      season: tournament.season.name,
      playedAt: tournament.playedAt?.toISOString() ?? null,
    },
  });

  revalidatePath("/admin");
  redirectWithMessage("success", "Torneo actualizado.", redirectTab);
}

export async function deleteTournamentAction(formData: FormData) {
  const actor = await requireAdminUser();
  const redirectTab = getRedirectTab(formData) ?? "tournaments";
  const tournamentId = readOptionalId(formData, "tournamentId");

  if (!tournamentId) {
    redirectWithMessage("error", "Torneo no valido.", redirectTab);
  }

  const tournament = await prisma.tournament.delete({ where: { id: tournamentId } });

  await createAuditLog({
    actorUserId: actor.id,
    action: AuditAction.DELETE,
    entityType: "Tournament",
    entityId: String(tournament.id),
    summary: `Eliminado torneo ${tournament.name}`,
    payload: { name: tournament.name },
  });

  revalidatePath("/admin");
  redirectWithMessage("success", "Torneo eliminado.", redirectTab);
}

export async function createResultAction(formData: FormData) {
  const actor = await requireAdminUser();
  const redirectTab = getRedirectTab(formData) ?? "results";
  const tournamentId = readOptionalId(formData, "tournamentId");
  const playerId = readOptionalId(formData, "playerId");
  const deckTypeId = readOptionalId(formData, "deckTypeId");
  const matchesPlayed = Number(readText(formData, "matchesPlayed"));
  const wins = Number(readText(formData, "wins"));
  const draws = Number(readText(formData, "draws"));
  const losses = Number(readText(formData, "losses"));

  if (!tournamentId || !playerId || !deckTypeId) {
    redirectWithMessage("error", "Resultado no valido.", redirectTab);
  }

  if ([matchesPlayed, wins, draws, losses].some((value) => Number.isNaN(value) || value < 0)) {
    redirectWithMessage("error", "Los valores del resultado deben ser numericos y positivos.", redirectTab);
  }

  if (wins + draws + losses !== matchesPlayed) {
    redirectWithMessage("error", "Victorias, empates y derrotas deben sumar las partidas jugadas.", redirectTab);
  }

  const result = await prisma.tournamentResult.create({
    data: {
      tournamentId,
      playerId,
      deckTypeId,
      matchesPlayed,
      wins,
      draws,
      losses,
    },
  });

  await createAuditLog({
    actorUserId: actor.id,
    action: AuditAction.CREATE,
    entityType: "TournamentResult",
    entityId: String(result.id),
    summary: `Creado resultado ${result.id}`,
    payload: { tournamentId, playerId, deckTypeId, matchesPlayed, wins, draws, losses },
  });

  revalidatePath("/admin");
  redirectWithMessage("success", "Resultado creado.", redirectTab);
}

export async function updateResultAction(formData: FormData) {
  const actor = await requireAdminUser();
  const redirectTab = getRedirectTab(formData) ?? "results";
  const resultId = readOptionalId(formData, "resultId");
  const tournamentId = readOptionalId(formData, "tournamentId");
  const playerId = readOptionalId(formData, "playerId");
  const deckTypeId = readOptionalId(formData, "deckTypeId");
  const matchesPlayed = Number(readText(formData, "matchesPlayed"));
  const wins = Number(readText(formData, "wins"));
  const draws = Number(readText(formData, "draws"));
  const losses = Number(readText(formData, "losses"));

  if (!resultId || !tournamentId || !playerId || !deckTypeId) {
    redirectWithMessage("error", "Resultado no valido.", redirectTab);
  }

  if ([matchesPlayed, wins, draws, losses].some((value) => Number.isNaN(value) || value < 0)) {
    redirectWithMessage("error", "Los valores del resultado deben ser numericos y positivos.", redirectTab);
  }

  if (wins + draws + losses !== matchesPlayed) {
    redirectWithMessage("error", "Victorias, empates y derrotas deben sumar las partidas jugadas.", redirectTab);
  }

  const result = await prisma.tournamentResult.update({
    where: { id: resultId },
    data: {
      tournamentId,
      playerId,
      deckTypeId,
      matchesPlayed,
      wins,
      draws,
      losses,
    },
  });

  await createAuditLog({
    actorUserId: actor.id,
    action: AuditAction.UPDATE,
    entityType: "TournamentResult",
    entityId: String(result.id),
    summary: `Actualizado resultado ${result.id}`,
    payload: { tournamentId, playerId, deckTypeId, matchesPlayed, wins, draws, losses },
  });

  revalidatePath("/admin");
  redirectWithMessage("success", "Resultado actualizado.", redirectTab);
}

export async function deleteResultAction(formData: FormData) {
  const actor = await requireAdminUser();
  const redirectTab = getRedirectTab(formData) ?? "results";
  const resultId = readOptionalId(formData, "resultId");

  if (!resultId) {
    redirectWithMessage("error", "Resultado no valido.", redirectTab);
  }

  const result = await prisma.tournamentResult.delete({ where: { id: resultId } });

  await createAuditLog({
    actorUserId: actor.id,
    action: AuditAction.DELETE,
    entityType: "TournamentResult",
    entityId: String(result.id),
    summary: `Eliminado resultado ${result.id}`,
    payload: { id: result.id },
  });

  revalidatePath("/admin");
  redirectWithMessage("success", "Resultado eliminado.", redirectTab);
}

export async function importTournamentRegistryAction(formData: FormData) {
  const actor = await requireAdminUser();
  const redirectTab = getRedirectTab(formData) ?? "imports";
  const seasonId = Number(formData.get("seasonId"));
  const csvFile = formData.get("csvFile");

  if (!seasonId || !(csvFile instanceof File) || csvFile.size === 0) {
    redirect(`/admin?tab=${redirectTab}&error=Selecciona%20una%20temporada%20y%20un%20CSV%20valido.`);
  }

  const csvContent = await csvFile.text();

  try {
    const result = await importTournamentRegistryCsv({
      seasonId,
      csvContent,
    });

    await createAuditLog({
      actorUserId: actor.id,
      action: AuditAction.CREATE,
      entityType: "TournamentRegistryImport",
      entityId: String(seasonId),
      summary: `Importado CSV de torneos en ${result.season.name}`,
      payload: result.payload,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo importar el CSV.";
    redirect(`/admin?tab=${redirectTab}&error=${encodeURIComponent(message)}`);
  }

  revalidatePath("/admin");
  redirect(`/admin?tab=${redirectTab}&success=CSV%20importado%20correctamente.`);
}

export async function createHallOfFameAction(formData: FormData) {
  const actor = await requireAdminUser();
  const redirectTab = getRedirectTab(formData) ?? "hall-of-fame";
  const seasonId = readOptionalId(formData, "seasonId");
  const playerId = readOptionalId(formData, "playerId");
  const deckTypeId = readOptionalId(formData, "deckTypeId");
  const isAbsolute = formData.get("isAbsolute") === "on";
  const notes = readText(formData, "notes");

  if (!seasonId || !playerId || !deckTypeId) {
    redirectWithMessage("error", "Temporada, jugador y tipo son obligatorios.", redirectTab);
  }

  try {
    const hof = await prisma.hallOfFame.create({
      data: {
        seasonId,
        playerId,
        deckTypeId,
        isAbsolute,
        notes: notes || null,
      },
      include: {
        season: true,
        player: true,
        deckType: true,
      },
    });

    await createAuditLog({
      actorUserId: actor.id,
      action: AuditAction.CREATE,
      entityType: "HallOfFame",
      entityId: String(hof.id),
      summary: `Asignado líder HoF: ${hof.player.name} en ${hof.season.name}`,
      payload: { season: hof.season.name, player: hof.player.name, type: hof.deckType.name, isAbsolute },
    });

    revalidatePath("/admin");
    revalidatePath("/players");
    redirectWithMessage("success", "Registro del Salon de la Fama creado.", redirectTab);
  } catch (error) {
    console.error("Error creating Hall of Fame entry:", error);
    redirectWithMessage("error", "No se pudo crear el registro en el Salon de la Fama. Es posible que los datos sean invalidos o esten duplicados.", redirectTab);
  }
}

export async function updateHallOfFameAction(formData: FormData) {
  const actor = await requireAdminUser();
  const redirectTab = getRedirectTab(formData) ?? "hall-of-fame";
  const hofId = readOptionalId(formData, "hofId");
  const seasonId = readOptionalId(formData, "seasonId");
  const playerId = readOptionalId(formData, "playerId");
  const deckTypeId = readOptionalId(formData, "deckTypeId");
  const isAbsolute = formData.get("isAbsolute") === "on";
  const notes = readText(formData, "notes");

  if (!hofId || !seasonId || !playerId || !deckTypeId) {
    redirectWithMessage("error", "Datos del Salon de la Fama no validos.", redirectTab);
  }

  try {
    const hof = await prisma.hallOfFame.update({
      where: { id: hofId },
      data: {
        seasonId,
        playerId,
        deckTypeId,
        isAbsolute,
        notes: notes || null,
      },
      include: {
        season: true,
        player: true,
        deckType: true,
      },
    });

    await createAuditLog({
      actorUserId: actor.id,
      action: AuditAction.UPDATE,
      entityType: "HallOfFame",
      entityId: String(hof.id),
      summary: `Actualizado líder HoF: ${hof.player.name} en ${hof.season.name}`,
      payload: { season: hof.season.name, player: hof.player.name, type: hof.deckType.name, isAbsolute },
    });

    revalidatePath("/admin");
    revalidatePath("/players");
    redirectWithMessage("success", "Registro del Salon de la Fama actualizado.", redirectTab);
  } catch (error) {
    console.error("Error updating Hall of Fame entry:", error);
    redirectWithMessage("error", "No se pudo actualizar el registro en el Salon de la Fama.", redirectTab);
  }
}

export async function deleteHallOfFameAction(formData: FormData) {
  const actor = await requireAdminUser();
  const redirectTab = getRedirectTab(formData) ?? "hall-of-fame";
  const hofId = readOptionalId(formData, "hofId");

  if (!hofId) {
    redirectWithMessage("error", "Registro no valido.", redirectTab);
  }

  const hof = await prisma.hallOfFame.delete({
    where: { id: hofId },
    include: {
      season: true,
      player: true,
    },
  });

  await createAuditLog({
    actorUserId: actor.id,
    action: AuditAction.DELETE,
    entityType: "HallOfFame",
    entityId: String(hof.id),
    summary: `Eliminado líder HoF: ${hof.player.name} de ${hof.season.name}`,
    payload: { season: hof.season.name, player: hof.player.name },
  });

  revalidatePath("/admin");
  revalidatePath("/players");
  redirectWithMessage("success", "Registro del Salon de la Fama eliminado.", redirectTab);
}

