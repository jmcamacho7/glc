import { getSeasonArchiveData } from "@/app/hooks/useArchiveData";
import { HallOfFameWall, ArchiveMetric, TypeBadge, HallOfFameListItem } from "@/app/components/archive/ArchiveComponents";
import { TrophyIcon, ChartIcon, GamepadIcon, SwatchIcon } from "@/app/components/standings/Icons";
import { getDeckTypeColorClasses } from "@/lib/deck-type-colors";
import Link from "next/link";
import Error from "@/app/components/Error";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function SeasonArchiveDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const data = await getSeasonArchiveData(parseInt(resolvedParams.id));

  if (!data) {
    return (
      <Error 
        statusCode={404} 
        eyebrow="Archivo" 
        title="Temporada no encontrada" 
        message="La temporada que buscas no existe o aún no ha sido archivada." 
      />
    );
  }

  const { season, standings, archetypes, hallOfFame } = data;

  return (
    <main className="min-h-screen bg-black text-white selection:bg-white/20">
      <div className="container mx-auto max-w-7xl px-4 py-20 lg:px-8">
        
        {/* Breadcrumbs */}
        <nav className="mb-12">
          <Link href="/archive" className="group flex items-center gap-2 text-sm font-bold text-zinc-500 transition-colors hover:text-white">
            <span className="text-lg transition-transform group-hover:-translate-x-1">←</span>
            Regresar al Archivo
          </Link>
        </nav>

        {/* Season Header */}
        <header className="mb-20 space-y-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="space-y-2">
              <div className="inline-flex rounded-full bg-white/5 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-zinc-400">
                Resumen Histórico
              </div>
              <h1 className="text-4xl font-black tracking-tighter sm:text-6xl">{season.name}</h1>
              <p className="text-lg text-zinc-500">Temporada finalizada el {season.endDate ? new Date(season.endDate).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }) : 'N/A'}</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
             <ArchiveMetric label="Torneos" value={season.tournaments.length} icon={<GamepadIcon className="h-6 w-6 transition-transform group-hover:scale-110" />} />
             <ArchiveMetric label="Arquetipos" value={archetypes.length} icon={<SwatchIcon className="h-6 w-6 transition-transform group-hover:scale-110" />} />
             <ArchiveMetric 
                label="Campeón" 
                value={hallOfFame.find((h: any) => h.isAbsolute)?.player.name || "N/A"} 
                icon={<TrophyIcon className="h-6 w-6 transition-transform group-hover:scale-110" />} 
                detail="Campeón de la temporada"
              />
              <ArchiveMetric 
                label="Meta Dominante" 
                value={archetypes[0]?.name || "N/A"} 
                icon={<ChartIcon className="h-6 w-6 transition-transform group-hover:scale-110" />} 
                detail={`${((archetypes[0]?.count || 0) / (season.tournaments.flatMap((t: any) => t.results).length || 1) * 100).toFixed(0)}% de presencia`}
              />
          </div>
        </header>

        <div className="grid gap-16 lg:grid-cols-12">
          
          {/* Main Standings */}
          <section className="space-y-10 lg:col-span-8">
            <div className="space-y-1 border-b border-white/5 pb-6">
              <h2 className="text-2xl font-black tracking-tight">Clasificación Final</h2>
              <p className="text-zinc-500 text-sm">Los mejores puntajes por cada tipo de energía.</p>
            </div>

            <div className="overflow-hidden rounded-3xl border border-white/5 bg-zinc-900/20 backdrop-blur-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/5 text-[10px] font-black uppercase tracking-widest text-zinc-500">
                      <th className="px-6 py-4">Puesto</th>
                      <th className="px-6 py-4">Jugador</th>
                      <th className="px-6 py-4">Tipo</th>
                      <th className="px-6 py-4 text-right">Puntos</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {standings.map((row, idx) => (
                      <tr key={`${row.playerId}-${row.deckTypeId}`} className="group transition-colors hover:bg-white/[0.02]">
                        <td className="px-6 py-6 font-black text-zinc-700 transition-colors group-hover:text-white">{(idx + 1).toString().padStart(2, '0')}</td>
                        <td className="px-6 py-6 font-bold text-white">
                          <Link 
                            href={`/players/${row.playerId}`}
                            className="hover:text-indigo-400 transition-colors"
                          >
                            {row.playerName}
                          </Link>
                        </td>
                        <td className="px-6 py-6">
                          <TypeBadge name={row.deckTypeName} />
                        </td>
                        <td className="px-6 py-6 text-right font-black text-indigo-400">{row.score}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Sidebar Area: Hall of Fame & Meta Stats */}
          <aside className="space-y-16 lg:col-span-4">
            
            {/* Hall of Fame */}
            <section className="space-y-6">
              <div className="space-y-1 border-b border-white/5 pb-4">
                <h3 className="text-xl font-black tracking-tight flex items-center gap-2">
                   <TrophyIcon className="h-5 w-5 text-amber-500" />
                   Salón de la Fama
                </h3>
              </div>
              <div className="space-y-4">
                {hallOfFame.map((hof: any) => (
                  <HallOfFameListItem key={hof.id} hof={hof} />
                ))}
              </div>
            </section>

            {/* Meta Stats */}
            <section className="space-y-6">
               <div className="space-y-1 border-b border-white/5 pb-4">
                <h3 className="text-xl font-black tracking-tight flex items-center gap-2">
                   <ChartIcon className="h-5 w-5 text-indigo-500" />
                   Análisis de Meta
                </h3>
              </div>
              <div className="space-y-4">
                {archetypes.slice(0, 5).map((arch) => (
                   <div key={arch.id} className="space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-zinc-500">
                        <span>{arch.name}</span>
                        <span className="text-white">{(arch.winRate * 100).toFixed(1)}% WR</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
                        <div 
                          className="h-full bg-indigo-500/50 transition-all duration-1000" 
                          style={{ width: `${(arch.winRate * 100)}%` }}
                        />
                      </div>
                      <div className="text-[9px] text-zinc-600">Presencia: {arch.count} registros</div>
                   </div>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
