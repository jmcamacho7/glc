import { notFound } from "next/navigation";
import Link from "next/link";
import { getTournamentDetails } from "@/app/hooks/useTournamentData";
import { TrophyIcon, ChartIcon, GamepadIcon } from "@/app/components/standings/Icons";
import { getDeckTypeColorClasses } from "@/lib/deck-type-colors";

export default async function TournamentPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const id = parseInt(resolvedParams.id);
  if (isNaN(id)) notFound();

  const tournament = await getTournamentDetails(id);
  if (!tournament) notFound();

  return (
    <div className="min-h-screen bg-[#07090d] text-zinc-100 selection:bg-indigo-500/30">
      {/* Header */}
      <header className="relative w-full overflow-hidden bg-zinc-900 py-12 sm:py-24">
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-[#07090d]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link 
            href="/"
            className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 hover:text-white transition-colors mb-6 sm:mb-8 group"
          >
            <svg className="h-4 w-4 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Volver al inicio
          </Link>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="space-y-4">
              <div className="inline-flex rounded-full bg-indigo-500/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-indigo-400 border border-indigo-500/20 backdrop-blur-md">
                Resultados Oficiales • {tournament.seasonName}
              </div>
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tighter text-white leading-tight">
                {tournament.name}
              </h1>
              <p className="text-base sm:text-lg font-medium text-zinc-500 tracking-widest uppercase">
                {tournament.playedAt 
                  ? new Date(tournament.playedAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
                  : "Fecha no registrada"}
              </p>
            </div>
            <div className="flex items-center gap-4 sm:gap-6 bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 backdrop-blur-xl w-fit">
               <div className="flex flex-col items-start lg:items-end">
                 <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-none mb-1">Participación</span>
                 <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{tournament.standings.length} Jugadores</span>
               </div>
               <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl sm:rounded-2xl bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/40">
                 <TrophyIcon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
               </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-10 py-12 lg:py-20 -mt-6 sm:-mt-10">
        <div className="flex flex-col lg:grid lg:gap-12 lg:grid-cols-[1fr_350px] gap-12">
          
          {/* Standings Section */}
          <section className="space-y-6 sm:space-y-8 order-2 lg:order-1">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-3">
                <span className="h-1.5 w-6 sm:w-8 bg-indigo-500 rounded-full" />
                Clasificación final
              </h2>
            </div>

            <div className="grid gap-4 sm:gap-6">
              {tournament.standings.map((row: any) => (
                <article 
                  key={row.playerId}
                  className="group relative overflow-hidden rounded-[32px] border border-white/5 bg-white/5 p-5 sm:p-6 shadow-sm hover:border-indigo-400/20 transition-all hover:bg-white/10"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    {/* Player Info & Identity */}
                    <div className="flex items-center gap-4 sm:gap-6">
                      <div className="relative flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center">
                         <span className={`absolute inset-0 rounded-2xl opacity-10 ${row.rank === 1 ? 'bg-amber-400' : row.rank === 2 ? 'bg-zinc-400' : row.rank === 3 ? 'bg-orange-400' : 'bg-zinc-800'}`} />
                         <span className={`relative text-xl sm:text-2xl font-bold tabular-nums ${row.rank === 1 ? 'text-amber-500' : row.rank === 2 ? 'text-zinc-400' : row.rank === 3 ? 'text-orange-500' : 'text-zinc-500'}`}>
                           {row.rank}
                         </span>
                      </div>
                      <div className="flex flex-col min-w-0">
                        <Link href={`/players/${row.playerId}`}>
                          <h3 className="text-lg sm:text-xl font-bold text-white leading-tight mb-2 truncate group-hover:text-indigo-400 transition-colors tracking-tight">
                            {row.playerName}
                          </h3>
                        </Link>
                        <div className={`inline-flex items-center gap-2 rounded-full border-2 px-2.5 py-1 w-fit transition-colors ${getDeckTypeColorClasses(row.deckTypeName)}`}>
                          <span className="text-[10px] font-bold uppercase tracking-widest">{row.deckTypeName}</span>
                        </div>
                      </div>
                    </div>

                    {/* Stats & Points */}
                    <div className="flex items-center justify-between sm:justify-end gap-6 sm:gap-12 pt-4 sm:pt-0 border-t sm:border-t-0 border-white/5">
                      <div className="flex flex-col items-start sm:items-end">
                         <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">V / E / D</span>
                         <span className="text-sm font-bold text-zinc-400 tabular-nums">{row.wins} / {row.draws} / {row.losses}</span>
                      </div>
                      <div className="h-10 w-px bg-white/5 hidden sm:block" />
                      <div className="flex flex-col items-end">
                         <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1">Puntos</span>
                         <span className="text-3xl sm:text-4xl font-black text-indigo-400 tabular-nums leading-none">{row.score}</span>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Meta distribution Sidebar */}
          <aside className="space-y-8 sm:space-y-10 order-1 lg:order-2">
            <section className="rounded-[40px] bg-zinc-900/60 p-6 sm:p-8 text-white shadow-2xl border border-white/10 backdrop-blur-xl">
               <div className="flex items-center gap-3 mb-6 sm:mb-8">
                 <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl sm:rounded-2xl bg-white/5 flex items-center justify-center">
                   <ChartIcon className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-400" />
                 </div>
                 <h2 className="text-lg sm:text-xl font-bold tracking-tight">Metajuego</h2>
               </div>

               <div className="space-y-4 sm:space-y-6">
                 {tournament.metaDistribution.map((deck: any) => (
                   <div key={deck.name} className="space-y-1.5 sm:space-y-2">
                     <div className="flex items-center justify-between text-[9px] sm:text-[10px] font-bold uppercase tracking-widest">
                       <span className="text-zinc-500">{deck.name}</span>
                       <span className="text-zinc-200">{deck.count} {deck.count === 1 ? 'Jugador' : 'Jugadores'} • {deck.percentage.toFixed(0)}%</span>
                     </div>
                     <div className="h-1.5 sm:h-2 w-full bg-white/5 rounded-full overflow-hidden">
                       <div 
                         className="h-full rounded-full transition-all duration-1000 shadow-[0_0_8px_rgba(255,255,255,0.1)]"
                         style={{ width: `${deck.percentage}%`, backgroundColor: deck.color }}
                       />
                     </div>
                   </div>
                 ))}
               </div>

               <div className="mt-8 sm:mt-10 p-4 rounded-3xl bg-white/5 border border-white/5">
                 <p className="text-[10px] font-medium text-zinc-600 leading-relaxed italic text-center uppercase tracking-tight">
                   Distribución de tipos de deck utilizados en este torneo oficial.
                 </p>
               </div>
            </section>

            <section className="rounded-[32px] border border-white/5 bg-white/5 p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-5 sm:mb-6">
                <GamepadIcon className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-400" />
                <h3 className="font-bold tracking-tight text-white text-sm sm:text-base uppercase tracking-widest">Puntuación</h3>
              </div>
              <ul className="space-y-2 sm:space-y-3">
                <li className="flex items-center justify-between text-[10px] sm:text-xs font-bold uppercase tracking-widest">
                  <span className="text-zinc-500">Victoria</span>
                  <span className="text-indigo-400 font-black">+3 Pts</span>
                </li>
                <li className="flex items-center justify-between text-[10px] sm:text-xs font-bold uppercase tracking-widest">
                  <span className="text-zinc-500">Empate</span>
                  <span className="text-indigo-400 font-black">+1 Pts</span>
                </li>
                <li className="flex items-center justify-between text-[10px] sm:text-xs font-bold uppercase tracking-widest">
                  <span className="text-zinc-500">Derrota</span>
                  <span className="text-indigo-400 font-black">0 Pts</span>
                </li>
              </ul>
            </section>
          </aside>

        </div>
      </main>
    </div>
  );
}
