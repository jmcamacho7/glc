"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { TournamentArchiveItem, SeasonFilterItem } from "@/app/hooks/useTournamentData";
import { GamepadIcon, TrophyIcon } from "@/app/components/standings/Icons";
import { ChevronRight } from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const itemVariants: any = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "circOut" } },
};

export default function TournamentsClient({
  initialItems,
  seasons,
}: {
  initialItems: TournamentArchiveItem[];
  seasons: SeasonFilterItem[];
}) {
  const [search, setSearch] = useState("");
  const [selectedSeason, setSelectedSeason] = useState<number | null>(null);

  const filteredItems = useMemo(() => {
    return initialItems.filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
      const matchesSeason = !selectedSeason || item.season.id === selectedSeason;
      return matchesSearch && matchesSeason;
    });
  }, [initialItems, search, selectedSeason]);

  return (
    <div className="min-h-screen pb-24 bg-[#07090d]">
      <header className="relative w-full overflow-hidden bg-zinc-900 py-24 sm:py-40">
        <div className="absolute inset-0 z-0">
          <img 
            src="/banner2.webp" 
            alt="Tournament Banner" 
            className="h-full w-full object-cover object-center opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-[#07090d]" />
          <div className="absolute inset-0 bg-indigo-500/10 mix-blend-overlay" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl sm:text-8xl font-black tracking-tighter text-white mb-6 uppercase">
            Historial de <span className="bg-gradient-to-b from-white to-white/40 bg-clip-text text-transparent">Torneos</span>
          </h1>
          <p className="max-w-2xl text-lg sm:text-xl font-medium text-zinc-300 leading-relaxed drop-shadow-sm">
            Consulta todos los resultados del circuito GLC Sevilla. Filtra por nombre o temporada para encontrar cualquier competición.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-12 sm:-mt-16">
        <section className="sticky top-20 z-40 mb-12 rounded-[32px] border border-white/5 bg-black/60 p-6 shadow-2xl backdrop-blur-2xl sm:p-10">
          <div className="flex flex-col lg:flex-row gap-6 lg:items-end">
            <div className="flex-1 space-y-3">
              <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 ml-1">Buscar por nombre</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Nombre del torneo..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-zinc-900 px-6 py-4 text-sm font-medium transition-all focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 text-white"
                />
              </div>
            </div>
            <div className="w-full lg:w-64 space-y-3">
              <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 ml-1">Temporada</label>
              <select
                value={selectedSeason || ""}
                onChange={(e) => setSelectedSeason(e.target.value ? Number(e.target.value) : null)}
                className="w-full rounded-2xl border border-white/10 bg-zinc-900 px-6 py-4 text-sm font-medium transition-all focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 text-white appearance-none cursor-pointer"
              >
                <option value="" className="bg-zinc-900">Todas las temporadas</option>
                {seasons.map((s) => (
                  <option key={s.id} value={s.id} className="bg-zinc-900">{s.name}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <AnimatePresence mode="wait">
          {filteredItems.length > 0 ? (
            <motion.div
              key="list"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filteredItems.map((item) => (
                <motion.article key={item.id} variants={itemVariants}>
                  <Link
                    href={`/tournaments/${item.id}`}
                    className="group flex flex-col h-full rounded-[32px] border border-white/5 bg-white/5 p-6 shadow-sm transition-all hover:border-indigo-400/20 hover:shadow-xl hover:bg-white/10"
                  >
                    <div className="flex items-start justify-between mb-6">
                      <div className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-indigo-500/10 transition-colors">
                        <GamepadIcon className="h-6 w-6 text-zinc-400 group-hover:text-indigo-400 transition-colors" />
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-none mb-1">Participación</span>
                        <span className="text-xl font-bold text-white tabular-nums">{item.playerCount}</span>
                      </div>
                    </div>
                    
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-indigo-400 transition-colors leading-tight">
                      {item.name}
                    </h3>
                    
                    <div className="mt-auto pt-6 flex items-center justify-between border-t border-white/5">
                      <div className="flex flex-col">
                        <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-1">{item.season.name}</span>
                        <span className="text-xs font-semibold text-zinc-400">
                          {item.playedAt ? new Date(item.playedAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : "Pendiente"}
                        </span>
                      </div>
                      <div className="h-8 w-8 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-indigo-500 group-hover:text-white transition-all">
                        <ChevronRight className="h-4 w-4" strokeWidth={3} />
                      </div>
                    </div>
                  </Link>
                </motion.article>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[40px] border border-dashed border-white/10 bg-black/20 py-32 text-center"
            >
              <TrophyIcon className="mx-auto h-16 w-16 text-zinc-800 mb-6" />
              <p className="text-lg font-bold text-zinc-400">No se encontraron torneos con esos criterios.</p>
              <button 
                onClick={() => { setSearch(""); setSelectedSeason(null); }}
                className="mt-6 text-sm font-bold text-indigo-400 hover:underline"
              >
                Limpiar filtros
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
