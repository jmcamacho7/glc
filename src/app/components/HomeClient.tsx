"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { HomePageData } from "@/app/hooks/useHomePageData";
import StandingsBoard from "@/app/components/StandingsBoard";
import { getDeckTypeColorClasses } from "@/lib/deck-type-colors";
import type { BoardItem } from "./standings/types";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    }
  },
};

const heroTitleVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    }
  },
};

import { TrophyIcon, GamepadIcon, HandshakeIcon } from "./standings/Icons";
import { ChevronsRight, ChevronsRightLeft } from "lucide-react";

export default function HomeClient({ data }: { data: HomePageData }) {
  const { activeSeason, recentTournaments, standings } = data;

  const getThemeColor = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes("psychic") || n.includes("psiquico")) return "#a78bfa";
    if (n.includes("lightning") || n.includes("electrica")) return "#fbbf24";
    if (n.includes("fighting") || n.includes("lucha")) return "#ea580c";
    if (n.includes("fire") || n.includes("fuego")) return "#ef4444";
    if (n.includes("water") || n.includes("agua")) return "#3b82f6";
    if (n.includes("darkness") || n.includes("siniestro")) return "#475569";
    if (n.includes("grass") || n.includes("planta")) return "#22c55e";
    if (n.includes("dragon")) return "#d97706";
    if (n.includes("metal")) return "#71717a";
    if (n.includes("fairy") || n.includes("hada")) return "#f472b6";
    return "#6366f1";
  };

  const boardItems: BoardItem[] = standings.map((row) => ({
    id: `${row.deckTypeId}-${row.playerId}`,
    playerId: row.playerId,
    title: row.playerName,
    category: {
      id: row.deckTypeId,
      label: row.deckTypeName,
      colorClasses: getDeckTypeColorClasses(row.deckTypeName),
      themeColor: getThemeColor(row.deckTypeName),
    },
    score: row.score,
    scoreLabel: "Puntos",
    metadata: [
      { label: "V/E/D", value: `${row.wins}/${row.draws}/${row.losses}`, icon: "chart" },
      { label: "Partidas", value: row.matchesPlayed, icon: "game" },
      { label: "Torneos", value: row.tournamentsPlayed, icon: "calendar" },
    ],
  }));

  const latestTournament = recentTournaments[0];

  return (
    <div className="min-h-screen bg-[#07090d] text-zinc-100 selection:bg-indigo-500/30">
      {/* Hero Section */}
      <motion.section
        initial="hidden"
        animate="visible"
        variants={heroTitleVariants}
        className="relative w-full overflow-hidden bg-zinc-900 shadow-2xl"
      >
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-[30s] hover:scale-105 opacity-60"
          style={{ backgroundImage: "url('/banner.webp')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/40 to-[#07090d]" />
        
        <div className="relative mx-auto max-w-7xl px-6 py-20 sm:py-32 lg:px-8 lg:py-48">
          <div className="flex flex-col items-center text-center">
            <motion.div variants={itemVariants} className="inline-flex rounded-full bg-indigo-500 px-4 py-1 text-[10px] font-bold tracking-[0.3em] uppercase text-white shadow-lg shadow-indigo-500/30 mb-8 text-center justify-center">
              GLC Sevilla Circuit
            </motion.div>
            <motion.h1
              variants={heroTitleVariants}
              className="text-[clamp(3rem,12vw,7.5rem)] font-black leading-[0.85] tracking-[-0.06em] text-white [text-shadow:_0_8px_48px_rgba(0,0,0,0.5)]"
            >
              GLC <span className="text-indigo-400">Sevilla</span>
            </motion.h1>
            <motion.p
              variants={itemVariants}
              className="mt-8 max-w-2xl text-base font-medium text-zinc-300 sm:text-xl lg:text-2xl leading-relaxed"
            >
              Resultados, estadísticas oficiales y el ranking de líderes del circuito Gym Leader Challenge en Sevilla.
            </motion.p>
            
            {activeSeason && (
              <motion.div 
                variants={itemVariants}
                className="mt-10 group flex items-center gap-4 rounded-3xl bg-indigo-500/5 p-2 pl-5 pr-4 border border-indigo-500/20 backdrop-blur-md hover:bg-white/5 transition-all cursor-default shadow-xl"
              >
                <div className="flex flex-col items-start leading-none">
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-none mb-1">Temporada Actual</span>
                  <span className="text-base sm:text-lg font-bold text-white transition-colors group-hover:text-indigo-400 leading-none">{activeSeason.name}</span>
                </div>
                <div className="h-10 w-10 rounded-2xl bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/40 group-hover:scale-105 transition-transform group-hover:shadow-indigo-500/60">
                  <TrophyIcon className="h-5 w-5 text-white" />
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </motion.section>

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-16 sm:gap-24 px-4 sm:px-8 lg:px-10 pb-24 -mt-10 sm:-mt-20">
        
        {/* Latest Activity Spotlight */}
        {latestTournament && (
          <Link
            href={`/tournaments/${latestTournament.id}`}
            className="group relative overflow-hidden block rounded-[32px] sm:rounded-[40px] border border-white/5 bg-white/5 p-6 sm:p-8 shadow-2xl hover:bg-white/10 transition-all hover:scale-[1.01] active:scale-[0.99]"
          >
            <div className="absolute right-0 top-0 h-64 w-64 bg-indigo-500/10 blur-[100px] rounded-full" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 sm:gap-8">
              <div className="space-y-3 sm:space-y-4">
                <div className="inline-flex rounded-full bg-emerald-500/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-emerald-400 border border-emerald-500/20">
                  Último Torneo
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  {latestTournament.name}
                </h2>
                <div className="flex items-center gap-4 text-[10px] sm:text-xs font-semibold text-zinc-400 tracking-widest uppercase">
                  <span>
                    {latestTournament.playedAt
                      ? new Date(latestTournament.playedAt).toLocaleDateString('es-ES', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })
                      : "Finalizado recientemente"}
                  </span>
                  <span className="h-1 w-1 bg-zinc-700 rounded-full" />
                  <span className="text-indigo-400">Ver detalles</span>
                </div>
              </div>
              <div className="flex items-center justify-between md:justify-end gap-6 border-t border-white/5 pt-6 md:border-0 md:pt-0">
                <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-[20px] sm:rounded-[24px] bg-white/10 flex items-center justify-center group-hover:bg-indigo-500 transition-colors pointer-events-none">
                  <ChevronsRight className="h-7 w-7 sm:h-8 sm:w-8 text-white" />
                </div>
              </div>
            </div>
          </Link>
        )}

        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={itemVariants}
          className="relative"
        >
          <StandingsBoard
            title="Clasificación de Temporada"
            subtitle={`Ranking de los líderes por tipo de deck`}
            badge="Leaderboard"
            emptyMessage="Aún no hay resultados para esta temporada."
            items={boardItems}
          />
        </motion.section>

        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={containerVariants}
          className="grid gap-8 lg:grid-cols-2"
        >
          <motion.div
            variants={itemVariants}
            className="flex flex-col relative overflow-hidden rounded-[40px] border border-white/5 bg-zinc-900 p-8 shadow-2xl sm:p-12"
          >
            <div className="absolute right-0 top-0 h-40 w-40 bg-indigo-500/10 blur-[80px] rounded-full" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-8 sm:mb-10">
                <div className="inline-flex rounded-full bg-white/10 px-4 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-300 border border-white/10">
                  Competiciones
                </div>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-4">
                Torneos anteriores
              </h2>
              <p className="text-zinc-400 mb-8 sm:mb-10 font-medium italic text-sm sm:text-base">Consulta el historial de las últimas competiciones celebradas en Sevilla.</p>

              <div className="grid gap-3">
                {recentTournaments.length === 0 ? (
                  <div className="rounded-[32px] bg-white/5 px-6 py-16 text-center text-zinc-500 border border-dashed border-white/10">
                    No hay registros oficiales pendientes.
                  </div>
                ) : (
                  recentTournaments.map((tournament) => (
                    <Link
                      key={tournament.id}
                      href={`/tournaments/${tournament.id}`}
                      className="group flex items-center justify-between rounded-2xl sm:rounded-3xl bg-white/5 px-5 sm:px-6 py-4 sm:py-5 transition-all hover:bg-white/10 border border-white/5 active:scale-[0.98]"
                    >
                      <div className="flex flex-col">
                        <span className="font-bold text-white group-hover:text-indigo-400 transition-colors tracking-tight text-base sm:text-lg">
                          {tournament.name}
                        </span>
                        <span className="mt-1 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                          {tournament.playedAt
                            ? new Date(tournament.playedAt).toLocaleDateString('es-ES', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            })
                            : "Próximamente"}
                        </span>
                      </div>
                      <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl sm:rounded-2xl bg-white/5 flex items-center justify-center transition-all group-hover:bg-indigo-500/20">
                         <svg className="h-4 w-4 sm:h-5 sm:w-5 text-zinc-400 group-hover:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                           <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                         </svg>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="flex flex-col rounded-[40px] border-2 border-white/10 bg-white/5 p-8 shadow-2xl sm:p-12 hover:shadow-indigo-500/5 transition-all"
          >
            <div className="inline-flex w-fit rounded-full bg-indigo-400/10 px-4 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-400 border border-indigo-500/20 mb-8 sm:mb-10 text-center justify-center">
              Circuito Oficial
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-4">
              Sistema <span className="text-indigo-400">Puntuable</span>
            </h2>
            <p className="text-zinc-400 mb-8 sm:mb-10 font-medium text-sm sm:text-base">Reglas de puntuación para la clasificación general de la temporada.</p>
            
            <div className="grid gap-4 bg-black/40 rounded-[32px] sm:rounded-[40px] p-4 sm:p-6 lg:p-8 border border-white/5">
              {[
                { label: "Partida jugada", value: "+1", desc: "Por participar en el torneo.", icon: <GamepadIcon className="h-5 w-5 sm:h-6 sm:w-6" />, color: "bg-zinc-800" },
                { label: "Victoria", value: "+3", desc: "Por ganar una ronda oficial.", icon: <TrophyIcon className="h-5 w-5 sm:h-6 sm:w-6" />, color: "bg-amber-400 ring-4 ring-amber-400/20" },
                { label: "Empate", value: "+1", desc: "Al finalizar el tiempo reglamentario.", icon: <HandshakeIcon className="h-5 w-5 sm:h-6 sm:w-6" />, color: "bg-indigo-500 ring-4 ring-indigo-500/20" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-4 sm:gap-6 p-4 rounded-[24px] sm:rounded-[32px] bg-zinc-900 shadow-sm border border-white/10 transition-colors">
                  <div className={`flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl ${item.color} ${item.label === 'Victoria' ? 'text-amber-950' : item.label === 'Empate' ? 'text-white' : 'text-zinc-400'}`}>
                    {item.icon}
                  </div>
                  <div className="flex flex-col flex-1">
                    <span className="font-bold text-zinc-100 tracking-tight leading-tight text-sm sm:text-base leading-none mb-1">{item.label}</span>
                    <span className="text-[10px] sm:text-xs text-zinc-500 font-medium leading-none">{item.desc}</span>
                  </div>
                  <div className="text-xl sm:text-2xl font-bold text-indigo-400 tabular-nums">{item.value}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.section>
      </main>
    </div>
  );
}
