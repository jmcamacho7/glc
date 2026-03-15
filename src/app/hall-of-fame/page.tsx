import { getGlobalHallOfFame } from "@/app/hooks/useArchiveData";
import { HallOfFameWall } from "@/app/components/archive/ArchiveComponents";
import { TrophyIcon } from "@/app/components/standings/Icons";
import Link from "next/link";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function StarIconCustom({ className = "h-5 w-5" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.921-.755 1.688-1.54 1.118l-3.976-2.888a1 1 0 00-1.175 0l-3.976 2.888c-.784.57-1.838-.197-1.539-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
    </svg>
  );
}

export default async function HallOfFamePage() {
  const allHoF = await getGlobalHallOfFame();

  return (
    <main className="min-h-screen bg-[#07090d] text-white selection:bg-white/20">
       {/* Background Decoration */}
       <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -left-[10%] -top-[10%] h-[40%] w-[40%] rounded-full bg-amber-500/5 blur-[120px]" />
        <div className="absolute -right-[10%] bottom-[10%] h-[40%] w-[40%] rounded-full bg-indigo-500/5 blur-[120px]" />
      </div>

      {/* Header Full Width */}
      <header className="relative w-full overflow-hidden py-32 sm:py-48 mb-24">
        <div className="absolute inset-0 z-0">
          <img 
            src="/banner4.avif" 
            alt="Hall of Fame Banner" 
            className="h-full w-full object-cover object-center opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black via-black/40 to-black" />
          <div className="absolute inset-0 bg-amber-500/5 mix-blend-overlay" />
        </div>

        <div className="relative z-10 container mx-auto max-w-7xl px-4 lg:px-8 space-y-8 text-center">
          <div className="inline-flex h-20 w-20 items-center justify-center rounded-[2.5rem] bg-gradient-to-br from-amber-400/20 to-amber-600/10 shadow-2xl shadow-amber-500/10 ring-1 ring-amber-400/20 mx-auto transition-transform hover:scale-110 duration-500">
            <TrophyIcon className="h-10 w-10 text-amber-400" />
          </div>
          <div className="space-y-4">
            <h1 className="text-6xl font-black tracking-tighter sm:text-8xl uppercase">
              Salón de la <span className="bg-gradient-to-b from-white to-white/40 bg-clip-text text-transparent">Fama</span>
            </h1>
            <p className="mx-auto max-w-2xl text-lg font-medium text-zinc-400 uppercase tracking-[0.2em]">
              Líderes de gimnasio del Circuito GLC Sevilla
            </p>
          </div>
        </div>
      </header>

      <div className="container relative mx-auto max-w-7xl px-4 pb-20 lg:px-8">
        {/* Absolute Champions Section */}
        {allHoF.filter((h: any) => h.isAbsolute).length > 0 && (
          <section className="mb-32 space-y-12">
            <div className="flex items-center gap-4">
               <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/10" />
               <h2 className="text-sm font-black uppercase tracking-[0.3em] text-amber-500">Campeones de Liga</h2>
               <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/10" />
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {allHoF.filter(h => (h as any).isAbsolute).map((hof: any) => (
                <div key={hof.id} className="group relative overflow-hidden rounded-[2.5rem] border border-amber-400/20 bg-zinc-900/40 p-8 transition-all hover:bg-zinc-900/60 hover:shadow-2xl hover:shadow-amber-500/5">
                   <div className="absolute -right-6 -top-6 text-amber-500/5 transition-transform group-hover:scale-110 group-hover:rotate-12">
                      <TrophyIcon className="h-40 w-40" />
                   </div>
                   <div className="relative space-y-6">
                      <div className="inline-flex rounded-full bg-amber-400/10 px-4 py-1.5 text-[10px] font-black uppercase tracking-widest text-amber-500 ring-1 ring-amber-400/20">
                        {hof.season.name}
                      </div>
                      <div className="space-y-1">
                        <Link 
                          href={`/players/${hof.player.id}`}
                          className="text-3xl font-black text-white hover:text-amber-400 transition-colors inline-block"
                        >
                          {hof.player.name}
                        </Link>
                        <div className="text-sm font-medium text-zinc-500">Campeon Absoluto de la Temporada</div>
                      </div>
                      <div className="flex items-center gap-2 pt-4">
                        <StarIconCustom className="h-4 w-4 text-amber-400" />
                        <span className="text-xs font-bold text-amber-200/80 uppercase tracking-wide">{hof.deckType.name}</span>
                      </div>
                      {hof.notes && (
                        <p className="mt-4 text-xs italic text-zinc-500 leading-relaxed border-l border-white/5 pl-3">
                          "{hof.notes}"
                        </p>
                      )}
                   </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Category Leaders */}
        <section className="space-y-12">
          <div className="flex items-center gap-4">
             <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/5" />
             <h2 className="text-sm font-black uppercase tracking-[0.3em] text-zinc-500">Líderes de Tipo</h2>
             <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/5" />
          </div>
          
          <HallOfFameWall items={allHoF.filter(h => !(h as any).isAbsolute)} />
        </section>

        {/* CTA to Archive */}
        <div className="mt-32 text-center">
           <Link href="/archive" className="inline-flex items-center gap-3 rounded-full bg-white/5 px-8 py-4 font-bold text-white ring-1 ring-white/10 transition-all hover:bg-white/10 hover:ring-white/20">
             <ArchiveBoxIcon className="h-5 w-5" />
             Ver Archivo de Temporadas
           </Link>
        </div>
      </div>
    </main>
  );
}

function ArchiveBoxIcon({ className }: any) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
        </svg>
    )
}
