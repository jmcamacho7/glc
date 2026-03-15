"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { TrophyIcon, UsersIcon } from "@/app/components/standings/Icons";
import { PlayerArchiveItem } from "@/types/player";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const itemVariants: any = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "circOut" } },
};

export default function PlayersClient({
  initialPlayers,
}: {
  initialPlayers: PlayerArchiveItem[];
}) {
  const [search, setSearch] = useState("");

  const filteredPlayers = useMemo(() => {
    return initialPlayers.filter((player) =>
      player.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [initialPlayers, search]);

  return (
    <div className="min-h-screen pb-24">
      <header className="relative w-full overflow-hidden bg-zinc-900 py-24 sm:py-40">
        <div className="absolute inset-0 z-0">
          <img 
            src="/banner3.webp" 
            alt="Players Discovery Banner" 
            className="h-full w-full object-cover object-center opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/80" />
          <div className="absolute inset-0 bg-indigo-500/10 mix-blend-overlay" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl sm:text-8xl font-black tracking-tighter text-white mb-6 uppercase">
            Buscador de <span className="bg-gradient-to-b from-white to-white/40 bg-clip-text text-transparent">Jugadores</span>
          </h1>
          <p className="max-w-2xl text-lg sm:text-xl font-medium text-zinc-300 leading-relaxed drop-shadow-sm">
            Explora el historial, logros y estadísticas de todos los jugadores que forman parte del circuito GLC Sevilla.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-12 sm:-mt-16">
        <section className="sticky top-20 z-40 mb-12 rounded-[32px] border border-black/5 bg-white/80 p-6 shadow-2xl backdrop-blur-2xl dark:border-white/5 dark:bg-black/60 sm:p-10">
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar por nombre..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl border border-black/10 bg-white px-6 py-5 text-lg font-medium transition-all focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-zinc-900 dark:text-white dark:focus:border-indigo-400 pl-14"
            />
            <UsersIcon className="absolute left-5 top-1/2 -translate-y-1/2 h-6 w-6 text-zinc-400" />
          </div>
        </section>

        <AnimatePresence mode="wait">
          {filteredPlayers.length > 0 ? (
            <motion.div
              key="list"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
              {filteredPlayers.map((player) => (
                <motion.article key={player.id} variants={itemVariants}>
                  <Link
                    href={`/players/${player.id}`}
                    className="group flex flex-col h-full rounded-[32px] border border-black/5 bg-white p-6 shadow-sm transition-all hover:border-indigo-500/20 hover:shadow-xl dark:border-white/5 dark:bg-white/5"
                  >
                    <div className="flex items-start justify-between mb-8">
                      <div className="flex flex-col">
                        <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-1 group-hover:text-indigo-500 transition-colors">
                          {player.name}
                        </h3>
                        <div className="flex items-center gap-2">
                          {player.hallOfFameCount > 0 ? (
                            <div className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors ${
                              player.hasAbsoluteTitle 
                                ? "bg-amber-400/10 border-amber-500/20 text-amber-600 dark:text-amber-500" 
                                : "bg-zinc-100 dark:bg-white/5 border-black/5 dark:border-white/10 text-zinc-500"
                            }`}>
                              <TrophyIcon className={player.hasAbsoluteTitle ? "h-3 w-3" : "h-2.5 w-2.5 opacity-60"} />
                              <span className="leading-none">{player.hallOfFameTitle}</span>
                            </div>
                          ) : (
                            <div className="inline-flex items-center rounded-full border border-black/5 bg-zinc-50 px-2 py-0.5 text-[10px] font-medium text-zinc-400 dark:border-white/5 dark:bg-white/5">
                              Competidor
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 mb-8">
                      {player.mostPlayedDeck ? (
                        <div className="space-y-1.5">
                          <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Mazo Principal</p>
                          <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 transition-colors ${player.mostPlayedDeck.colorClasses}`}>
                            <span className="text-[10px] font-bold uppercase tracking-widest">{player.mostPlayedDeck.name}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="h-[42px] flex items-center italic text-zinc-400 text-xs">Sin registros</div>
                      )}
                    </div>
                    
                    <div className="mt-auto grid grid-cols-2 gap-4 pt-6 border-t border-black/5 dark:border-white/5">
                      <div className="flex flex-col">
                        <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest mb-0.5">Torneos</span>
                        <span className="text-base font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">
                          {player.tournamentCount}
                        </span>
                      </div>
                      <div className="flex flex-col items-end text-right">
                        <span className="text-[9px] font-bold text-indigo-500 uppercase tracking-widest mb-0.5">Puntos</span>
                        <span className="text-base font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                          {player.totalPoints}
                        </span>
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
              className="rounded-[40px] border border-dashed border-black/10 bg-zinc-50/50 py-32 text-center dark:border-white/10 dark:bg-black/20"
            >
              <UsersIcon className="mx-auto h-16 w-16 text-zinc-300 mb-6" />
              <p className="text-lg font-bold text-zinc-500 dark:text-zinc-400">No se encontró ningún jugador con ese nombre.</p>
              <button 
                onClick={() => setSearch("")}
                className="mt-6 text-sm font-bold text-indigo-500 hover:underline"
              >
                Limpiar búsqueda
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
