import Link from "next/link";
import { AdminRole } from "@prisma/client";
import {
  createAdminUserAction,
  createDeckTypeAction,
  createHallOfFameAction,
  createPlayerAction,
  createResultAction,
  createSeasonAction,
  createTournamentAction,
  deleteAdminUserAction,
  deleteDeckTypeAction,
  deleteHallOfFameAction,
  deletePlayerAction,
  deleteResultAction,
  deleteSeasonAction,
  deleteTournamentAction,
  importTournamentRegistryAction,
  updateAdminUserAction,
  updateDeckTypeAction,
  updateHallOfFameAction,
  updatePlayerAction,
  updateResultAction,
  updateSeasonAction,
  updateTournamentAction,
} from "@/app/admin/actions";
import { buildAdminHref } from "@/app/admin/data";
import { getDeckTypeColorClasses } from "@/lib/deck-type-colors";
import {
  MetricCard,
  EmptyState,
  Field,
  FileField,
  FilterPill,
  FormButton,
  Pagination,
  ShellCard,
  StatTable,
  GlassCard,
  AdminButton,
} from "@/app/admin/components/ui";
import { TrophyIcon } from "@/app/components/standings/Icons";

type NamedEntity = {
  id: number;
  name: string;
};

type OverviewProps = {
  players: NamedEntity[];
  tournaments: Array<{
    id: number;
    name: string;
    season: NamedEntity;
  }>;
  activeSeason: {
    name: string;
    startDate: Date | null;
    endDate: Date | null;
  } | null;
  metrics: Array<{
    label: string;
    value: number;
    detail: string;
  }>;
};

export function OverviewTab({ players, tournaments, activeSeason, metrics }: OverviewProps) {
  return (
    <div className="space-y-10">
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {metrics.map((metric) => (
          <MetricCard
            key={metric.label}
            label={metric.label}
            value={metric.value}
            detail={metric.detail}
          />
        ))}
      </section>

      <section className="grid gap-10 xl:grid-cols-[1.2fr_0.8fr]">
        <ShellCard
          title="Panorama general"
          description="Un resumen rápido del estado de la liga y de la operativa reciente."
        >
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-6">
                Jugadores recientes
              </h3>
              <div className="space-y-3">
                {players.length === 0 ? <EmptyState text="Todavía no hay jugadores." /> : null}
                {players.map((player) => (
                  <div
                    key={player.id}
                    className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/5 px-4 py-3 transition-colors hover:bg-white/10"
                  >
                    <div className="h-6 w-6 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center text-[10px] font-bold">
                      {player.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm font-bold text-zinc-100">{player.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-6">
                Torneos recientes
              </h3>
              <div className="space-y-3">
                {tournaments.length === 0 ? <EmptyState text="Todavía no hay torneos." /> : null}
                {tournaments.map((tournament) => (
                  <div
                    key={tournament.id}
                    className="rounded-2xl border border-white/5 bg-white/5 px-4 py-3 transition-colors hover:bg-white/10"
                  >
                    <p className="text-sm font-bold text-white">{tournament.name}</p>
                    <p className="mt-1 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{tournament.season.name}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ShellCard>

        <GlassCard className="flex flex-col justify-center text-center">
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-6">
            Temporada activa
          </h3>
          {activeSeason ? (
            <div className="flex flex-col items-center">
              <div className="h-20 w-20 rounded-3xl bg-indigo-600 flex items-center justify-center shadow-2xl shadow-indigo-600/40 mb-6 rotate-3">
                <span className="text-3xl font-black text-white">S</span>
              </div>
              <p className="text-3xl font-black tracking-tighter text-white">
                {activeSeason.name}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <div className="rounded-xl border border-white/5 bg-white/5 px-3 py-1.5 text-[10px] font-bold text-zinc-400 uppercase">
                  Inicio: {activeSeason.startDate ? activeSeason.startDate.toLocaleDateString() : "---"}
                </div>
                <div className="rounded-xl border border-white/5 bg-white/5 px-3 py-1.5 text-[10px] font-bold text-zinc-400 uppercase">
                  Fin: {activeSeason.endDate ? activeSeason.endDate.toLocaleDateString() : "---"}
                </div>
              </div>
            </div>
          ) : (
            <EmptyState text="No hay ninguna temporada activa todavía." />
          )}
        </GlassCard>
      </section>
    </div>
  );
}

type CatalogProps = {
  players: NamedEntity[];
  deckTypes: NamedEntity[];
  seasons: Array<{
    id: number;
    name: string;
    isActive: boolean;
  }>;
};

export function CatalogTab({ players, deckTypes, seasons }: CatalogProps) {
  return (
    <div className="space-y-10">
      <section className="grid gap-10 xl:grid-cols-2">
        <ShellCard
          title="Alta Rápida"
          description="Añade nuevos elementos al catálogo de forma inmediata para su uso en torneos."
        >
          <div className="space-y-8">
            <div className="grid gap-8 md:grid-cols-2">
              <div className="space-y-4 rounded-3xl border border-white/5 bg-white/5 p-6 hover:bg-white/[0.08] transition-colors">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Nuevo Jugador</h4>
                <form action={createPlayerAction} className="space-y-4">
                  <input type="hidden" name="redirectTab" value="catalog" />
                  <Field label="Nombre completo" name="name" required />
                  <AdminButton type="submit" variant="white" className="w-full">Registrar</AdminButton>
                </form>
              </div>

              <div className="space-y-4 rounded-3xl border border-white/5 bg-white/5 p-6 hover:bg-white/[0.08] transition-colors">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Nueva Energía</h4>
                <form action={createDeckTypeAction} className="space-y-4">
                  <input type="hidden" name="redirectTab" value="catalog" />
                  <Field label="Nombre del tipo" name="name" required />
                  <AdminButton type="submit" variant="white" className="w-full">Registrar</AdminButton>
                </form>
              </div>
            </div>

            <div className="space-y-4 rounded-3xl border border-white/5 bg-white/5 p-6 hover:bg-white/[0.08] transition-colors">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Nueva Temporada</h4>
              <form action={createSeasonAction} className="grid gap-6 md:grid-cols-2">
                <input type="hidden" name="redirectTab" value="catalog" />
                <div className="md:col-span-2">
                  <Field label="Nombre de la temporada" name="name" required />
                </div>
                <Field label="Fecha inicio" name="startDate" type="date" />
                <Field label="Fecha fin" name="endDate" type="date" />
                <div className="md:col-span-2 flex items-center justify-between gap-4 p-4 rounded-2xl border border-white/5 bg-black/20">
                  <label className="flex items-center gap-3 text-sm font-bold text-zinc-200">
                    <input name="isActive" type="checkbox" className="size-5 accent-indigo-600 rounded-lg" />
                    Activar inmediatamente
                  </label>
                  <AdminButton type="submit" variant="white">Crear Temporada</AdminButton>
                </div>
              </form>
            </div>
          </div>
        </ShellCard>

        <section className="space-y-10">
          <ShellCard
            title="Suministros"
            description="Estado actual de los componentes core de la liga."
          >
            <div className="space-y-8">
              <div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-4 px-2">Jugadores Recientes</h3>
                <div className="flex flex-wrap gap-2">
                  {players.length === 0 ? <EmptyState text="N/A" /> : players.map((player) => (
                    <Link
                      key={player.id}
                      href={buildAdminHref({ tab: "players", playerId: player.id })}
                      className="px-4 py-2 rounded-2xl bg-white/5 border border-white/5 text-xs font-bold text-zinc-300 hover:bg-white/10 hover:border-white/10 transition-all"
                    >
                      {player.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-4 px-2">Categorías</h3>
                <div className="flex flex-wrap gap-3">
                  {deckTypes.length === 0 ? <EmptyState text="N/A" /> : deckTypes.map((deckType) => (
                    <Link
                      key={deckType.id}
                      href={buildAdminHref({ tab: "types", deckTypeId: deckType.id })}
                      className={`rounded-full border px-4 py-2 text-xs font-black uppercase tracking-widest transition-all hover:brightness-110 ${getDeckTypeColorClasses(deckType.name)}`}
                    >
                      {deckType.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-4 px-2">Temporadas</h3>
                <div className="grid gap-3">
                  {seasons.length === 0 ? <EmptyState text="N/A" /> : seasons.map((season) => (
                    <Link
                      key={season.id}
                      href={buildAdminHref({ tab: "seasons", seasonId: season.id })}
                      className="flex items-center justify-between rounded-2xl border border-white/5 bg-white/5 px-4 py-3 hover:bg-white/10 transition-colors"
                    >
                      <span className="text-sm font-bold text-zinc-200">{season.name}</span>
                      {season.isActive ? (
                        <span className="px-2 py-0.5 rounded-lg bg-green-500/10 text-green-400 text-[10px] font-black uppercase tracking-widest">Activa</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-lg bg-white/5 text-zinc-500 text-[10px] font-black uppercase tracking-widest">Inactiva</span>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </ShellCard>
        </section>
      </section>
    </div>
  );
}


type PlayersTabProps = {
  players: Array<{
    id: number;
    name: string;
    isActive: boolean;
    _count: {
      results: number;
      hallOfFame: number;
    };
  }>;
  page: number;
  totalPages: number;
  selectedPlayer:
  | {
    id: number;
    name: string;
    isActive: boolean;
  }
  | null;
  selectedPlayerId?: number;
};

export function PlayersTab({
  players,
  page,
  totalPages,
  selectedPlayer,
  selectedPlayerId,
}: PlayersTabProps) {
  return (
    <div className="space-y-10">
      <ShellCard
        title={selectedPlayer ? `Editar jugador: ${selectedPlayer.name}` : "Nuevo jugador"}
        description="Gestiona la información básica de los competidores de la liga."
        className="max-w-4xl"
      >
        <form action={selectedPlayer ? updatePlayerAction : createPlayerAction} className="grid gap-6 md:grid-cols-[1fr_auto]">
          <input type="hidden" name="redirectTab" value="players" />
          {selectedPlayer ? <input type="hidden" name="playerId" value={selectedPlayer.id} /> : null}
          <Field label="Nombre del jugador" name="name" required defaultValue={selectedPlayer?.name} />

          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Estado</span>
            <label className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm font-bold text-zinc-200 transition-colors hover:bg-white/10">
              <input
                name="isActive"
                type="checkbox"
                defaultChecked={selectedPlayer?.isActive ?? true}
                className="size-5 accent-indigo-600 rounded-lg border-white/10"
              />
              Jugador activo
            </label>
          </div>

          <div className="md:col-span-2 flex items-center gap-4 pt-4 border-t border-white/5">
            <AdminButton type="submit" variant="white">
              {selectedPlayer ? "Guardar cambios" : "Crear jugador"}
            </AdminButton>
            {selectedPlayer && (
              <>
                <Link href={buildAdminHref({ tab: "players" })}>
                  <AdminButton variant="secondary">Cancelar</AdminButton>
                </Link>
                <div className="ml-auto">
                  <form action={deletePlayerAction}>
                    <input type="hidden" name="redirectTab" value="players" />
                    <input type="hidden" name="playerId" value={selectedPlayer.id} />
                    <AdminButton type="submit" variant="danger">Eliminar</AdminButton>
                  </form>
                </div>
              </>
            )}
          </div>
        </form>
      </ShellCard>

      <ShellCard
        title="Base de datos de jugadores"
        description="Consulta y filtra el histórico completo de participantes."
      >
        {selectedPlayerId ? (
          <div className="mb-6 flex flex-wrap gap-3">
            <FilterPill label="Quitar filtro" href={buildAdminHref({ tab: "players" })} />
            <FilterPill
              label="Ver resultados del jugador"
              href={buildAdminHref({ tab: "results", playerId: selectedPlayerId })}
            />
          </div>
        ) : null}

        {players.length === 0 ? (
          <EmptyState text="No hay jugadores registrados." />
        ) : (
          <StatTable headers={["Jugador", "Estado", "Actividad", "Acciones"]}>
            {players.map((player) => (
              <tr key={player.id} className="group hover:bg-white/[0.02] transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-xl bg-white/5 flex items-center justify-center text-xs font-black text-zinc-400 group-hover:bg-indigo-600/20 group-hover:text-indigo-400 transition-colors">
                      {player.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-bold text-white">{player.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${player.isActive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                    {player.isActive ? "Activo" : "Inactivo"}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">
                    <span>{player._count.results} Resultados</span>
                    <span>{player._count.hallOfFame} HOF</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link href={buildAdminHref({ tab: "players", playerId: player.id })}>
                      <AdminButton variant="secondary" size="sm">Editar</AdminButton>
                    </Link>
                    <Link href={buildAdminHref({ tab: "results", playerId: player.id })}>
                      <AdminButton variant="ghost" size="sm">Ver resultados</AdminButton>
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </StatTable>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          buildHref={(nextPage) => buildAdminHref({ tab: "players", page: nextPage })}
        />
      </ShellCard>
    </div>
  );
}


type SeasonsTabProps = {
  seasons: Array<{
    id: number;
    name: string;
    isActive: boolean;
    startDate: Date | null;
    endDate: Date | null;
    _count: {
      tournaments: number;
    };
    champion: {
      player: { name: string };
      deckType: { name: string };
    } | null;
  }>;
  page: number;
  totalPages: number;
  selectedSeason:
  | {
    id: number;
    name: string;
    isActive: boolean;
    startDate: Date | null;
    endDate: Date | null;
  }
  | null;
  selectedSeasonId?: number;
};

export function SeasonsTab({
  seasons,
  page,
  totalPages,
  selectedSeason,
  selectedSeasonId,
}: SeasonsTabProps) {
  return (
    <div className="space-y-10">
      <ShellCard
        title={selectedSeason ? `Editar temporada: ${selectedSeason.name}` : "Nueva temporada"}
        description="Configura los periodos de competición y sus fechas de vigencia."
        className="max-w-5xl"
      >
        <form action={selectedSeason ? updateSeasonAction : createSeasonAction} className="grid gap-6 md:grid-cols-2">
          <input type="hidden" name="redirectTab" value="seasons" />
          {selectedSeason ? <input type="hidden" name="seasonId" value={selectedSeason.id} /> : null}
          <Field label="Nombre" name="name" required defaultValue={selectedSeason?.name} />

          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Estado</span>
            <label className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm font-bold text-zinc-200 transition-colors hover:bg-white/10">
              <input
                name="isActive"
                type="checkbox"
                defaultChecked={selectedSeason?.isActive ?? false}
                className="size-5 accent-indigo-600 rounded-lg border-white/10"
              />
              Marcar como temporada activa
            </label>
          </div>

          <Field
            label="Fecha inicio"
            name="startDate"
            type="date"
            defaultValue={selectedSeason?.startDate ? selectedSeason.startDate.toISOString().slice(0, 10) : undefined}
          />
          <Field
            label="Fecha fin"
            name="endDate"
            type="date"
            defaultValue={selectedSeason?.endDate ? selectedSeason.endDate.toISOString().slice(0, 10) : undefined}
          />

          <div className="md:col-span-2 flex items-center gap-4 pt-4 border-t border-white/5">
            <AdminButton type="submit" variant="white">
              {selectedSeason ? "Guardar cambios" : "Crear temporada"}
            </AdminButton>
            {selectedSeason && (
              <>
                <Link href={buildAdminHref({ tab: "seasons" })}>
                  <AdminButton variant="secondary">Cancelar</AdminButton>
                </Link>
                <div className="ml-auto">
                  <form action={deleteSeasonAction}>
                    <input type="hidden" name="redirectTab" value="seasons" />
                    <input type="hidden" name="seasonId" value={selectedSeason.id} />
                    <AdminButton type="submit" variant="danger">Eliminar</AdminButton>
                  </form>
                </div>
              </>
            )}
          </div>
        </form>
      </ShellCard>

      <ShellCard
        title="Historial de temporadas"
        description="Listado exhaustivo de periodos, torneos y campeones absolutos."
      >
        {selectedSeasonId ? (
          <div className="mb-6 flex flex-wrap gap-3">
            <FilterPill label="Quitar filtro" href={buildAdminHref({ tab: "seasons" })} />
            <FilterPill
              label="Ver torneos"
              href={buildAdminHref({ tab: "tournaments", seasonId: selectedSeasonId })}
            />
            <FilterPill
              label="Ver resultados"
              href={buildAdminHref({ tab: "results", seasonId: selectedSeasonId })}
            />
          </div>
        ) : null}

        {seasons.length === 0 ? (
          <EmptyState text="No hay temporadas registradas." />
        ) : (
          <StatTable headers={["Temporada", "Estado", "Vigencia", "Operativa", "Acciones"]}>
            {seasons.map((season) => (
              <tr key={season.id} className="group hover:bg-white/[0.02] transition-colors">
                <td className="px-6 py-4">
                  <span className="font-bold text-white">{season.name}</span>
                  {season.champion && (
                    <p className="mt-1 text-[10px] font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1">
                      <TrophyIcon className="h-3 w-3" />
                      {season.champion.player.name}
                    </p>
                  )}
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${season.isActive ? 'bg-indigo-500/10 text-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.1)]' : 'bg-zinc-500/10 text-zinc-500'}`}>
                    {season.isActive ? "Activa" : "Cerrada"}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                    {(season.startDate?.toLocaleDateString() ?? "---")} / {(season.endDate?.toLocaleDateString() ?? "---")}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-xs font-bold text-zinc-400">
                    {season._count.tournaments} Torneos celebrados
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link href={buildAdminHref({ tab: "seasons", seasonId: season.id })}>
                      <AdminButton variant="secondary" size="sm">Editar</AdminButton>
                    </Link>
                    <Link href={buildAdminHref({ tab: "tournaments", seasonId: season.id })}>
                      <AdminButton variant="ghost" size="sm">Torneos</AdminButton>
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </StatTable>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          buildHref={(nextPage) => buildAdminHref({ tab: "seasons", page: nextPage })}
        />
      </ShellCard>
    </div>
  );
}


type TournamentsTabProps = {
  tournaments: Array<{
    id: number;
    name: string;
    playedAt: Date | null;
    season: NamedEntity;
    _count: { results: number };
  }>;
  seasons: Array<{ id: number; name: string }>;
  page: number;
  totalPages: number;
  selectedTournament:
  | {
    id: number;
    name: string;
    seasonId: number;
    playedAt: Date | null;
  }
  | null;
  selectedSeasonId?: number;
};

export function TournamentsTab({
  tournaments,
  seasons,
  page,
  totalPages,
  selectedTournament,
  selectedSeasonId,
}: TournamentsTabProps) {
  return (
    <div className="space-y-10">
      <ShellCard
        title={selectedTournament ? `Editar torneo: ${selectedTournament.name}` : "Nuevo torneo"}
        description="Asocia cada torneo a una temporada y registra la fecha de celebración."
        className="max-w-4xl"
      >
        <form action={selectedTournament ? updateTournamentAction : createTournamentAction} className="grid gap-6 md:grid-cols-2">
          <input type="hidden" name="redirectTab" value="tournaments" />
          {selectedTournament ? (
            <input type="hidden" name="tournamentId" value={selectedTournament.id} />
          ) : null}

          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Temporada</span>
            <select
              name="seasonId"
              required
              defaultValue={
                selectedTournament
                  ? String(selectedTournament.seasonId)
                  : selectedSeasonId
                    ? String(selectedSeasonId)
                    : ""
              }
              className="rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50 focus:bg-white/10"
            >
              <option value="" className="text-zinc-900">Selecciona temporada</option>
              {seasons.map((season) => (
                <option key={season.id} value={season.id} className="text-zinc-900">{season.name}</option>
              ))}
            </select>
          </div>

          <Field label="Nombre del torneo" name="name" required defaultValue={selectedTournament?.name} />

          <Field
            label="Fecha de juego"
            name="playedAt"
            type="date"
            defaultValue={selectedTournament?.playedAt ? selectedTournament.playedAt.toISOString().slice(0, 10) : undefined}
          />

          <div className="md:col-span-2 flex items-center gap-4 pt-4 border-t border-white/5">
            <AdminButton type="submit" variant="white">
              {selectedTournament ? "Guardar cambios" : "Crear torneo"}
            </AdminButton>
            {selectedTournament && (
              <>
                <Link href={buildAdminHref({ tab: "tournaments", seasonId: selectedSeasonId })}>
                  <AdminButton variant="secondary">Cancelar</AdminButton>
                </Link>
                <div className="ml-auto">
                  <form action={deleteTournamentAction}>
                    <input type="hidden" name="redirectTab" value="tournaments" />
                    <input type="hidden" name="tournamentId" value={selectedTournament.id} />
                    <AdminButton type="submit" variant="danger">Eliminar</AdminButton>
                  </form>
                </div>
              </>
            )}
          </div>
        </form>
      </ShellCard>

      <ShellCard
        title="Archivo de torneos"
        description="Historial organizado por temporadas con acceso directo a resultados."
      >
        {selectedSeasonId ? (
          <div className="mb-6 flex flex-wrap gap-3">
            <FilterPill label="Quitar filtro de temporada" href={buildAdminHref({ tab: "tournaments" })} />
            <FilterPill
              label="Ver resultados de esta temporada"
              href={buildAdminHref({ tab: "results", seasonId: selectedSeasonId })}
            />
          </div>
        ) : null}

        {tournaments.length === 0 ? (
          <EmptyState text="No hay torneos registrados para esta vista." />
        ) : (
          <StatTable headers={["Torneo", "Temporada", "Fecha", "Participación", "Acciones"]}>
            {tournaments.map((tournament) => (
              <tr key={tournament.id} className="group hover:bg-white/[0.02] transition-colors">
                <td className="px-6 py-4">
                  <span className="font-bold text-white">{tournament.name}</span>
                </td>
                <td className="px-6 py-4">
                  <Link
                    href={buildAdminHref({ tab: "seasons", seasonId: tournament.season.id })}
                    className="text-xs font-bold text-zinc-500 uppercase tracking-widest hover:text-indigo-400 transition-colors"
                  >
                    {tournament.season.name}
                  </Link>
                </td>
                <td className="px-6 py-4">
                  <div className="text-xs font-bold text-zinc-400">
                    {tournament.playedAt ? tournament.playedAt.toLocaleDateString() : "---"}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest">
                    {tournament._count.results} Resultados
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link href={buildAdminHref({ tab: "tournaments", tournamentId: tournament.id, seasonId: tournament.season.id })}>
                      <AdminButton variant="secondary" size="sm">Editar</AdminButton>
                    </Link>
                    <Link href={buildAdminHref({ tab: "results", tournamentId: tournament.id })}>
                      <AdminButton variant="ghost" size="sm">Ver resultados</AdminButton>
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </StatTable>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          buildHref={(nextPage) =>
            buildAdminHref({ tab: "tournaments", page: nextPage, seasonId: selectedSeasonId })
          }
        />
      </ShellCard>
    </div>
  );
}


type ResultsTabProps = {
  results: Array<{
    id: number;
    matchesPlayed: number;
    wins: number;
    draws: number;
    losses: number;
    player: NamedEntity;
    deckType: NamedEntity;
    tournament: {
      id: number;
      name: string;
      season: NamedEntity;
    };
  }>;
  page: number;
  totalPages: number;
  players: NamedEntity[];
  tournaments: Array<{ id: number; name: string }>;
  deckTypes: NamedEntity[];
  selectedResult:
  | {
    id: number;
    tournamentId: number;
    playerId: number;
    deckTypeId: number;
    matchesPlayed: number;
    wins: number;
    draws: number;
    losses: number;
  }
  | null;
  filters: {
    playerId?: number;
    seasonId?: number;
    tournamentId?: number;
    deckTypeId?: number;
  };
};

export function ResultsTab({
  results,
  page,
  totalPages,
  players,
  tournaments,
  deckTypes,
  selectedResult,
  filters,
}: ResultsTabProps) {
  const hasFilters =
    filters.playerId || filters.seasonId || filters.tournamentId || filters.deckTypeId;

  return (
    <div className="space-y-10">
      <ShellCard
        title={selectedResult ? `Editar resultado #${selectedResult.id}` : "Nuevo resultado"}
        description="Registra el desempeño individual de un jugador en un torneo específico."
        className="max-w-5xl"
      >
        <form
          action={selectedResult ? updateResultAction : createResultAction}
          className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          <input type="hidden" name="redirectTab" value="results" />
          {selectedResult ? <input type="hidden" name="resultId" value={selectedResult.id} /> : null}

          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Torneo</span>
            <select
              name="tournamentId"
              required
              defaultValue={String(selectedResult?.tournamentId ?? filters.tournamentId ?? "")}
              className="rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50 focus:bg-white/10"
            >
              <option value="" className="text-zinc-900">Selecciona torneo</option>
              {tournaments.map((t) => (
                <option key={t.id} value={t.id} className="text-zinc-900">{t.name}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Jugador</span>
            <select
              name="playerId"
              required
              defaultValue={String(selectedResult?.playerId ?? filters.playerId ?? "")}
              className="rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50 focus:bg-white/10"
            >
              <option value="" className="text-zinc-900">Selecciona jugador</option>
              {players.map((p) => (
                <option key={p.id} value={p.id} className="text-zinc-900">{p.name}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Tipo de mazo</span>
            <select
              name="deckTypeId"
              required
              defaultValue={String(selectedResult?.deckTypeId ?? filters.deckTypeId ?? "")}
              className="rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50 focus:bg-white/10"
            >
              <option value="" className="text-zinc-900">Selecciona tipo</option>
              {deckTypes.map((dt) => (
                <option key={dt.id} value={dt.id} className="text-zinc-900">{dt.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:col-span-3">
            <Field
              label="Partidas"
              name="matchesPlayed"
              type="number"
              required
              min={0}
              defaultValue={String(selectedResult?.matchesPlayed ?? 0)}
            />
            <Field
              label="Victorias"
              name="wins"
              type="number"
              required
              min={0}
              defaultValue={String(selectedResult?.wins ?? 0)}
            />
            <Field
              label="Empates"
              name="draws"
              type="number"
              required
              min={0}
              defaultValue={String(selectedResult?.draws ?? 0)}
            />
            <Field
              label="Derrotas"
              name="losses"
              type="number"
              required
              min={0}
              defaultValue={String(selectedResult?.losses ?? 0)}
            />
          </div>

          <div className="lg:col-span-3 flex items-center gap-4 pt-4 border-t border-white/5">
            <AdminButton type="submit" variant="white">
              {selectedResult ? "Guardar cambios" : "Crear registro"}
            </AdminButton>
            {selectedResult && (
              <>
                <Link href={buildAdminHref({ tab: "results" })}>
                  <AdminButton variant="secondary">Cancelar</AdminButton>
                </Link>
                <div className="ml-auto">
                  <form action={deleteResultAction}>
                    <input type="hidden" name="redirectTab" value="results" />
                    <input type="hidden" name="resultId" value={selectedResult.id} />
                    <AdminButton type="submit" variant="danger">Eliminar</AdminButton>
                  </form>
                </div>
              </>
            )}
          </div>
        </form>
      </ShellCard>

      <ShellCard
        title="Historial de resultados"
        description="Filtra y revisa cada enfrentamiento registrado en la base de datos."
      >
        {hasFilters && (
          <div className="mb-6 flex flex-wrap gap-3">
            <FilterPill label="Limpiar filtros" href={buildAdminHref({ tab: "results" })} />
          </div>
        )}

        {results.length === 0 ? (
          <EmptyState text="No hay resultados con los filtros aplicados." />
        ) : (
          <StatTable headers={["Jugador", "Torneo / Temp", "Tipo", "Récord", "Acciones"]}>
            {results.map((result) => (
              <tr key={result.id} className="group hover:bg-white/[0.02] transition-colors">
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-bold text-white">{result.player.name}</span>
                    <Link
                      href={buildAdminHref({ tab: "results", playerId: result.player.id })}
                      className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest hover:text-indigo-400 transition-colors"
                    >
                      Filtrar por jugador
                    </Link>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-zinc-300">{result.tournament.name}</span>
                    <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
                      {result.tournament.season.name}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`rounded-xl border px-3 py-1 text-[10px] font-black uppercase tracking-widest ${getDeckTypeColorClasses(result.deckType.name)}`}>
                    {result.deckType.name}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-black text-white tabular-nums">{result.wins}</span>
                      <span className="text-[10px] font-bold text-zinc-500">W</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-black text-white tabular-nums">{result.draws}</span>
                      <span className="text-[10px] font-bold text-zinc-500">D</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-black text-white tabular-nums">{result.losses}</span>
                      <span className="text-[10px] font-bold text-zinc-500">L</span>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link href={buildAdminHref({ tab: "results", resultId: result.id })}>
                      <AdminButton variant="secondary" size="sm">Editar</AdminButton>
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </StatTable>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          buildHref={(nextPage) => buildAdminHref({ tab: "results", page: nextPage, ...filters })}
        />
      </ShellCard>
    </div>
  );
}


type TypesTabProps = {
  deckTypes: Array<{
    id: number;
    name: string;
    _count: {
      results: number;
      champions: number;
    };
  }>;
  page: number;
  totalPages: number;
  selectedDeckType:
  | {
    id: number;
    name: string;
  }
  | null;
  selectedDeckTypeId?: number;
};

export function TypesTab({ deckTypes, page, totalPages, selectedDeckType, selectedDeckTypeId }: TypesTabProps) {
  return (
    <div className="space-y-10">
      <ShellCard
        title={selectedDeckType ? `Editar tipo: ${selectedDeckType.name}` : "Nuevo tipo de mazo"}
        description="Define las categorías de energía o arquetipos permitidos en la liga."
        className="max-w-4xl"
      >
        <form action={selectedDeckType ? updateDeckTypeAction : createDeckTypeAction} className="grid gap-6 md:grid-cols-[1fr_auto]">
          <input type="hidden" name="redirectTab" value="types" />
          {selectedDeckType ? <input type="hidden" name="deckTypeId" value={selectedDeckType.id} /> : null}
          <Field label="Nombre del tipo" name="name" required defaultValue={selectedDeckType?.name} />

          <div className="md:col-span-2 flex items-center gap-4 pt-4 border-t border-white/5">
            <AdminButton type="submit" variant="white">
              {selectedDeckType ? "Guardar cambios" : "Crear tipo"}
            </AdminButton>
            {selectedDeckType && (
              <>
                <Link href={buildAdminHref({ tab: "types" })}>
                  <AdminButton variant="secondary">Cancelar</AdminButton>
                </Link>
                <div className="ml-auto">
                  <form action={deleteDeckTypeAction}>
                    <input type="hidden" name="redirectTab" value="types" />
                    <input type="hidden" name="deckTypeId" value={selectedDeckType.id} />
                    <AdminButton type="submit" variant="danger">Eliminar</AdminButton>
                  </form>
                </div>
              </>
            )}
          </div>
        </form>
      </ShellCard>

      <ShellCard
        title="Catálogo de tipos"
        description="Listado exhaustivo de arquetipos con su frecuencia de uso y éxito."
      >
        {selectedDeckTypeId && (
          <div className="mb-6 flex flex-wrap gap-3">
            <FilterPill label="Quitar filtro" href={buildAdminHref({ tab: "types" })} />
            <FilterPill
              label="Ver resultados de este tipo"
              href={buildAdminHref({ tab: "results", deckTypeId: selectedDeckTypeId })}
            />
          </div>
        )}

        {deckTypes.length === 0 ? (
          <EmptyState text="No hay tipos registrados." />
        ) : (
          <StatTable headers={["Tipo", "Actividad", "Éxitos HoF", "Acciones"]}>
            {deckTypes.map((deckType) => (
              <tr key={deckType.id} className="group hover:bg-white/[0.02] transition-colors">
                <td className="px-6 py-4">
                  <span className={`rounded-xl border px-3 py-1 text-[10px] font-black uppercase tracking-widest ${getDeckTypeColorClasses(deckType.name)}`}>
                    {deckType.name}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest">
                    {deckType._count.results} Resultados
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-500 uppercase tracking-widest">
                    <TrophyIcon className="h-3 w-3" />
                    {deckType._count.champions} HOF
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link href={buildAdminHref({ tab: "types", deckTypeId: deckType.id })}>
                      <AdminButton variant="secondary" size="sm">Editar</AdminButton>
                    </Link>
                    <Link href={buildAdminHref({ tab: "results", deckTypeId: deckType.id })}>
                      <AdminButton variant="ghost" size="sm">Resultados</AdminButton>
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </StatTable>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          buildHref={(nextPage) => buildAdminHref({ tab: "types", page: nextPage })}
        />
      </ShellCard>
    </div>
  );
}


type ImportsTabProps = {
  seasons: Array<{ id: number; name: string }>;
};

export function ImportsTab({ seasons }: ImportsTabProps) {
  // Action imported at top level

  return (
    <div className="space-y-10">
      <section className="grid gap-10 xl:grid-cols-[1fr_1.2fr]">
        <ShellCard
          title="Importar registro"
          description="Sube el CSV exportado desde tu Excel para automatizar la creación de datos."
        >
          <form
            action={importTournamentRegistryAction}
            className="space-y-6"
          >
            <input type="hidden" name="redirectTab" value="imports" />

            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Temporada destino</span>
              <select
                name="seasonId"
                required
                className="rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50 focus:bg-white/10"
              >
                <option value="" className="text-zinc-900">Selecciona temporada</option>
                {seasons.map((season) => (
                  <option key={season.id} value={season.id} className="text-zinc-900">{season.name}</option>
                ))}
              </select>
            </div>

            <FileField label="Archivo de registro (.csv)" name="csvFile" required />

            <div className="pt-4 border-t border-white/5">
              <AdminButton type="submit" variant="white" className="w-full">
                Procesar e importar
              </AdminButton>
            </div>
          </form>
        </ShellCard>

        <section className="space-y-6">
          <GlassCard>
            <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400 mb-4">Estructura del CSV</h3>
            <p className="text-sm text-zinc-500 leading-relaxed">
              El sistema espera las siguientes columnas exactas para un procesamiento correcto:
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {['Torneo', 'Jugador', 'Tipo de energia', 'Victorias', 'Empates', 'Puntos'].map(col => (
                <span key={col} className="px-2 py-1 rounded-lg bg-white/5 border border-white/5 text-[10px] font-bold text-zinc-300">
                  {col}
                </span>
              ))}
            </div>
          </GlassCard>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-white/5 bg-white/5 p-6">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-3">Automatización</h4>
              <ul className="space-y-2 text-xs text-zinc-400 font-medium">
                <li className="flex items-start gap-2">• Alta de jugadores nuevos</li>
                <li className="flex items-start gap-2">• Creación de tipos de mazo</li>
                <li className="flex items-start gap-2">• Registro de torneos</li>
              </ul>
            </div>
            <div className="rounded-3xl border border-amber-500/10 bg-amber-500/5 p-6">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-500 mb-3">Recordatorio</h4>
              <p className="text-xs text-amber-200/60 leading-relaxed font-medium">
                La temporada no viene definida en el CSV. Debes seleccionarla manualmente arriba antes de subir el archivo.
              </p>
            </div>
          </div>
        </section>
      </section>
    </div>
  );
}


type SecurityTabProps = {
  currentUser: {
    displayName: string;
    username: string;
    role: AdminRole;
  };
  adminUsers: Array<{
    id: number;
    username: string;
    displayName: string;
    role: AdminRole;
  }>;
  page: number;
  totalPages: number;
  selectedAdminUser:
  | {
    id: number;
    username: string;
    displayName: string;
    role: AdminRole;
    isActive: boolean;
  }
  | null;
};

export function SecurityTab({
  currentUser,
  adminUsers,
  page,
  totalPages,
  selectedAdminUser,
}: SecurityTabProps) {
  // Actions imported at top level

  return (
    <div className="space-y-10">
      <section className="grid gap-10 xl:grid-cols-[0.8fr_1.2fr]">
        <GlassCard className="flex flex-col">
          <h3 className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-6">Sesión Actual</h3>
          <div className="flex items-center gap-4 mb-8">
            <div className="h-14 w-14 rounded-2xl bg-indigo-600 flex items-center justify-center text-xl font-black text-white shadow-lg shadow-indigo-600/20">
              {currentUser.displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-lg font-bold text-white leading-tight">{currentUser.displayName}</p>
              <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mt-1">@{currentUser.username}</p>
            </div>
          </div>

          <div className="mt-auto space-y-4 pt-6 border-t border-white/5">
            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
              <span className="text-zinc-600">Rango de acceso</span>
              <span className="text-indigo-400">{currentUser.role}</span>
            </div>
            <p className="text-[10px] leading-relaxed text-zinc-500 font-medium">
              Tu sesión está protegida por protocolos de seguridad HttpOnly y tokens cifrados.
            </p>
          </div>
        </GlassCard>

        {currentUser.role === AdminRole.SUPER_ADMIN && (
          <ShellCard
            title={selectedAdminUser ? `Editar: ${selectedAdminUser.username}` : "Nuevo administrador"}
            description="Concede o revoca permisos de acceso al panel de gestión."
          >
            <form action={selectedAdminUser ? updateAdminUserAction : createAdminUserAction} className="grid gap-6 md:grid-cols-2">
              <input type="hidden" name="redirectTab" value="security" />
              {selectedAdminUser ? <input type="hidden" name="adminUserId" value={selectedAdminUser.id} /> : null}

              <Field label="Nombre de usuario" name="username" required defaultValue={selectedAdminUser?.username} />
              <Field label="Nombre para mostrar" name="displayName" required defaultValue={selectedAdminUser?.displayName} />
              <Field
                label={selectedAdminUser ? "Cambiar contraseña" : "Contraseña"}
                name="password"
                type="password"
                required={!selectedAdminUser}
              />

              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Rol asignado</span>
                <select
                  name="role"
                  defaultValue={selectedAdminUser?.role ?? "ADMIN"}
                  className="rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50 focus:bg-white/10"
                >
                  <option value="ADMIN" className="text-zinc-900">ADMINISTRADOR</option>
                  <option value="SUPER_ADMIN" className="text-zinc-900">SUPER ADMINISTRADOR</option>
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Disponibilidad</span>
                <label className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm font-bold text-zinc-200 transition-colors hover:bg-white/10">
                  <input
                    name="isActive"
                    type="checkbox"
                    defaultChecked={selectedAdminUser?.isActive ?? true}
                    className="size-5 accent-indigo-600"
                  />
                  Permitir acceso
                </label>
              </div>

              <div className="md:col-span-2 flex items-center gap-4 pt-4 border-t border-white/5">
                <AdminButton type="submit" variant="white">
                  {selectedAdminUser ? "Guardar cambios" : "Crear administrador"}
                </AdminButton>
                {selectedAdminUser && (
                  <>
                    <Link href={buildAdminHref({ tab: "security" })}>
                      <AdminButton variant="secondary">Cancelar</AdminButton>
                    </Link>
                    <div className="ml-auto">
                      <form action={deleteAdminUserAction}>
                        <input type="hidden" name="redirectTab" value="security" />
                        <input type="hidden" name="adminUserId" value={selectedAdminUser.id} />
                        <AdminButton type="submit" variant="danger">Eliminar</AdminButton>
                      </form>
                    </div>
                  </>
                )}
              </div>
            </form>
          </ShellCard>
        )}
      </section>

      <ShellCard
        title="Cuentas administrativas"
        description="Gestión centralizada de todos los perfiles con acceso al sistema."
      >
        {adminUsers.length === 0 ? (
          <EmptyState text="No se han encontrado otras cuentas administrativas." />
        ) : (
          <StatTable headers={["Identidad", "Nombre", "Rango", "Acciones"]}>
            {adminUsers.map((user) => (
              <tr key={user.id} className="group hover:bg-white/[0.02] transition-colors">
                <td className="px-6 py-4">
                  <span className="font-bold text-white">@{user.username}</span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm font-medium text-zinc-400">{user.displayName}</span>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${user.role === 'SUPER_ADMIN' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-zinc-500/10 text-zinc-500'}`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link href={buildAdminHref({ tab: "security", adminUserId: user.id })}>
                      <AdminButton variant="secondary" size="sm">Editar</AdminButton>
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </StatTable>
        )}
        <Pagination
          page={page}
          totalPages={totalPages}
          buildHref={(nextPage) => buildAdminHref({ tab: "security", page: nextPage })}
        />
      </ShellCard>
    </div>
  );
}


type AuditTabProps = {
  logs: Array<{
    id: number;
    summary: string;
    action: string;
    entityType: string;
    createdAt: Date;
    actorUser: {
      displayName: string;
      username: string;
    };
  }>;
  page: number;
  totalPages: number;
};

export function AuditTab({ logs, page, totalPages }: AuditTabProps) {
  return (
    <div className="space-y-10">
      <ShellCard
        title="Registro de Auditoría"
        description="Trazabilidad completa de cada acción realizada por el equipo administrativo."
      >
        {logs.length === 0 ? (
          <EmptyState text="No se han registrado movimientos auditados todavía." />
        ) : (
          <div className="grid gap-4">
            {logs.map((log) => (
              <GlassCard
                key={log.id}
                className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between hover:bg-white/[0.08] transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-2 py-0.5 rounded-lg bg-indigo-600/20 text-indigo-400 text-[10px] font-black uppercase tracking-widest">
                      {log.action}
                    </span>
                    <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
                      {log.entityType}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-white leading-tight">{log.summary}</p>
                </div>

                <div className="flex items-center gap-4 border-t border-white/5 pt-4 lg:border-0 lg:pt-0">
                  <div className="text-right">
                    <p className="text-xs font-bold text-zinc-300">{log.actorUser.displayName}</p>
                    <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest mt-0.5">@{log.actorUser.username}</p>
                  </div>
                  <div className="h-8 w-[1px] bg-white/5 hidden lg:block" />
                  <div className="text-right whitespace-nowrap">
                    <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{log.createdAt.toLocaleDateString()}</p>
                    <p className="text-[10px] font-bold text-zinc-600 mt-0.5">{log.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          buildHref={(nextPage) => buildAdminHref({ tab: "audit", page: nextPage })}
        />
      </ShellCard>
    </div>
  );
}


type HallOfFameTabProps = {
  hallOfFame: Array<{
    id: number;
    isAbsolute: boolean;
    notes: string | null;
    season: NamedEntity;
    player: NamedEntity;
    deckType: NamedEntity;
  }>;
  players: NamedEntity[];
  deckTypes: NamedEntity[];
  seasons: NamedEntity[];
  page: number;
  totalPages: number;
  selectedHof: any | null;
  filters: {
    seasonId?: number;
    playerId?: number;
    deckTypeId?: number;
  };
};

export function HallOfFameTab({
  hallOfFame,
  players,
  deckTypes,
  seasons,
  page,
  totalPages,
  selectedHof,
  filters,
}: HallOfFameTabProps) {
  const {
  } = {}; // All actions now imported at top level

  return (
    <div className="space-y-10">
      <ShellCard
        title={selectedHof ? `Editar registro HoF #${selectedHof.id}` : "Nuevo Honor"}
        description="Asigna manualmente los líderes por tipo y campeones absolutos de cada temporada."
        className="max-w-5xl"
      >
        <form
          action={selectedHof ? updateHallOfFameAction : createHallOfFameAction}
          className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          <input type="hidden" name="redirectTab" value="hall-of-fame" />
          {selectedHof ? <input type="hidden" name="hofId" value={selectedHof.id} /> : null}

          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Temporada</span>
            <select
              name="seasonId"
              required
              defaultValue={String(selectedHof?.seasonId ?? filters.seasonId ?? "")}
              className="rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50 focus:bg-white/10"
            >
              <option value="" className="text-zinc-900">Selecciona temporada</option>
              {seasons.map((s) => (
                <option key={s.id} value={s.id} className="text-zinc-900">{s.name}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Jugador</span>
            <select
              name="playerId"
              required
              defaultValue={String(selectedHof?.playerId ?? filters.playerId ?? "")}
              className="rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50 focus:bg-white/10"
            >
              <option value="" className="text-zinc-900">Selecciona jugador</option>
              {players.map((p) => (
                <option key={p.id} value={p.id} className="text-zinc-900">{p.name}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Tipo de mazo</span>
            <select
              name="deckTypeId"
              required
              defaultValue={String(selectedHof?.deckTypeId ?? filters.deckTypeId ?? "")}
              className="rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500/50 focus:bg-white/10"
            >
              <option value="" className="text-zinc-900">Selecciona tipo</option>
              {deckTypes.map((t) => (
                <option key={t.id} value={t.id} className="text-zinc-900">{t.name}</option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <Field label="Notas o Menciones (opcional)" name="notes" defaultValue={selectedHof?.notes ?? ""} />
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Reconocimiento</span>
            <label className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm font-bold text-zinc-200 transition-colors hover:bg-white/10">
              <input
                name="isAbsolute"
                type="checkbox"
                defaultChecked={selectedHof?.isAbsolute ?? false}
                className="size-5 accent-amber-500 rounded-lg"
              />
              Campeón Absoluto
            </label>
          </div>

          <div className="lg:col-span-3 flex items-center gap-4 pt-4 border-t border-white/5">
            <AdminButton type="submit" variant="white">
              {selectedHof ? "Guardar cambios" : "Elevar al Salón"}
            </AdminButton>
          </div>
        </form>

        {selectedHof && (
          <div className="mt-4 flex justify-end px-4">
            <form action={deleteHallOfFameAction}>
              <input type="hidden" name="redirectTab" value="hall-of-fame" />
              <input type="hidden" name="hofId" value={selectedHof.id} />
              <AdminButton type="submit" variant="danger">Eliminar Registro</AdminButton>
            </form>
          </div>
        )}
      </ShellCard>

      <ShellCard
        title="Salón de la Fama"
        description="El olimpo de la liga. Jugadores que han dominado sus categorías o temporadas."
      >
        {hallOfFame.length === 0 ? (
          <EmptyState text="Todavía no hay leyendas registradas." />
        ) : (
          <StatTable headers={["Temporada", "Jugador", "Arquetipo", "Mención", "Acciones"]}>
            {hallOfFame.map((hof) => (
              <tr key={hof.id} className="group hover:bg-white/[0.02] transition-colors">
                <td className="px-6 py-4">
                  <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">{hof.season.name}</span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{hof.player.name}</span>
                    {hof.isAbsolute && (
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-amber-950 shadow-lg shadow-amber-400/20">
                        <TrophyIcon className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`rounded-xl border px-3 py-1 text-[10px] font-black uppercase tracking-widest ${getDeckTypeColorClasses(hof.deckType.name)}`}>
                    {hof.deckType.name}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-xs font-medium text-zinc-400 italic">
                    {hof.notes || (hof.isAbsolute ? "Campeón de liga" : "Líder de categoría")}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link href={buildAdminHref({ tab: "hall-of-fame", hofId: hof.id })}>
                      <AdminButton variant="secondary" size="sm">Editar</AdminButton>
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </StatTable>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          buildHref={(nextPage) => buildAdminHref({ tab: "hall-of-fame", page: nextPage, ...filters })}
        />
      </ShellCard>
    </div>
  );
}

