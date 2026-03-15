import { getPastSeasons, getGlobalHallOfFame } from "@/app/hooks/useArchiveData";
import { SeasonCard, HallOfFameWall } from "@/app/components/archive/ArchiveComponents";
import { TrophyIcon, ArchiveBoxIcon } from "@/app/components/standings/Icons";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function ArchivePage() {
  const [seasons, globalHoF] = await Promise.all([
    getPastSeasons(),
    getGlobalHallOfFame()
  ]);

  return (
    <main className="min-h-screen bg-[#07090d] text-white selection:bg-white/20">
      {/* Header Full Width */}
      <header className="relative w-full overflow-hidden py-32 sm:py-48 mb-20">
        <div className="absolute inset-0 z-0">
          <img 
            src="/banner5.avif" 
            alt="Archive Banner" 
            className="h-full w-full object-cover object-center opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black via-black/40 to-[#07090d]" />
          <div className="absolute inset-0 bg-zinc-500/5 mix-blend-overlay" />
        </div>

        <div className="relative z-10 container mx-auto max-w-7xl px-4 lg:px-8 space-y-8 text-center">
          <div className="inline-flex h-20 w-20 items-center justify-center rounded-[2.5rem] bg-gradient-to-br from-white/10 to-white/5 shadow-2xl shadow-white/5 ring-1 ring-white/10 mx-auto transition-transform hover:scale-110 duration-500">
            <ArchiveBoxIcon className="h-10 w-10 text-white" />
          </div>
          <div className="space-y-4">
            <h1 className="text-6xl font-black tracking-tighter sm:text-8xl uppercase">
              Archivo de <span className="bg-gradient-to-b from-white to-white/40 bg-clip-text text-transparent">Temporadas</span>
            </h1>
            <p className="mx-auto max-w-2xl text-lg font-medium text-zinc-400 uppercase tracking-[0.2em]">
              Historia del Circuito GLC Sevilla
            </p>
          </div>
        </div>
      </header>

      <div className="container relative mx-auto max-w-7xl px-4 pb-20 lg:px-8">
        {/* Past Seasons Grid */}
        <section className="space-y-10">
          <div className="flex items-end justify-between border-b border-white/5 pb-6">
             <div className="space-y-1">
                <h2 className="text-2xl font-black tracking-tight">Temporadas Finalizadas</h2>
                <p className="text-zinc-500 text-sm">Registro histórico de competiciones anteriores.</p>
              </div>
          </div>

          {seasons.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/10 p-20 text-center">
              <p className="font-bold text-zinc-600 uppercase tracking-widest text-xs">No hay temporadas archivadas todavía</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {seasons.map((season) => (
                <SeasonCard key={season.id} season={season} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
