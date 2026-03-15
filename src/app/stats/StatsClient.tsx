"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { CircuitStats } from "@/app/hooks/useStatsData";
import { TrophyIcon, ChartIcon, GamepadIcon, HistoryIcon } from "@/app/components/standings/Icons";

export default function StatsClient({ stats }: { stats: CircuitStats }) {
  const [activeTab, setActiveTab] = useState<'absolute' | 'detailed' | 'archetypes'>('absolute');

  return (
    <div className="min-h-screen bg-[#07090d] text-zinc-100 selection:bg-indigo-500/30">
      <header className="relative w-full overflow-hidden bg-zinc-900 py-16 sm:py-28">
        <div className="absolute inset-0 z-0">
          <img 
            src="/banner6.webp" 
            alt="Stats Banner" 
            className="h-full w-full object-cover object-center opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-[#07090d]" />
          <div className="absolute inset-0 bg-indigo-500/10 mix-blend-overlay" />
        </div>
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center">
            <h1 className="text-5xl sm:text-7xl font-black tracking-tighter text-white mb-6">
              Estadísticas del <span className="text-indigo-400">Circuito</span>
            </h1>
            <p className="max-w-2xl text-base font-medium text-zinc-300 sm:text-xl leading-relaxed drop-shadow-sm">
              Análisis competitivo detallado de la temporada actual del circuito Gym Leader Challenge en Sevilla.  
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-24 -mt-10 relative z-10">
        <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
          {[
            { id: 'absolute', label: 'Clasificación sin líder de tipo', icon: <TrophyIcon className="h-4 w-4" /> },
            { id: 'detailed', label: 'Puntuaje con cada mazo', icon: <HistoryIcon className="h-4 w-4" /> },
            { id: 'archetypes', label: 'Metajuego', icon: <ChartIcon className="h-4 w-4" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold transition-all border ${
                activeTab === tab.id
                  ? "bg-indigo-500 text-white shadow-xl shadow-indigo-500/20 border-indigo-400"
                  : "bg-zinc-900/80 text-zinc-400 hover:bg-zinc-800 border-white/5 backdrop-blur-md"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'absolute' && <AbsoluteRanking stats={stats.absoluteRanking} />}
            {activeTab === 'detailed' && <DetailedRanking stats={stats.detailedRanking} />}
            {activeTab === 'archetypes' && <ArchetypeAnalysis stats={stats.archetypeStats} />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

function AbsoluteRanking({ stats }: { stats: any[] }) {
  return (
    <div className="grid gap-4">
      <div className="hidden sm:grid grid-cols-[80px_1fr_150px_100px_100px] gap-6 px-8 text-[11px] font-bold text-zinc-500 mb-2">
        <span>Rango</span>
        <span>Jugador</span>
        <span className="text-center">Mejor mazo</span>
        <span className="text-center">Torneos</span>
        <span className="text-right">Puntos</span>
      </div>
      {stats.map((row, i) => (
        <Link 
          key={row.playerId} 
          href={`/players/${row.playerId}`}
          className="group relative overflow-hidden rounded-[32px] border border-white/5 bg-white/5 p-6 sm:p-7 shadow-sm transition-all hover:bg-white/10 hover:shadow-xl flex flex-col sm:grid sm:grid-cols-[80px_1fr_150px_100px_100px] sm:items-center gap-4 sm:gap-6"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-lg font-black text-white group-hover:bg-indigo-500 group-hover:text-white transition-colors">
            {i + 1}º
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tight text-white group-hover:text-indigo-400 transition-colors">
              {row.playerName}
            </span>
            <span className="text-[10px] font-bold text-zinc-500 leading-none mt-1">
              V/E/D: {row.overallWins}/{row.overallDraws}/{row.overallLosses}
            </span>
          </div>
          <div className="flex sm:justify-center">
            <span className={`rounded-full px-3 py-1 text-[10px] font-bold border transition-colors ${row.bestDeckColorClasses}`}>
              {row.bestDeckType}
            </span>
          </div>
          <div className="flex sm:justify-center flex-col items-start sm:items-center">
             <span className="text-[10px] font-bold text-zinc-500 sm:hidden">Torneos</span>
             <span className="font-bold tabular-nums text-zinc-200">{row.totalTournaments}</span>
          </div>
          <div className="flex sm:justify-end flex-col items-start sm:items-end">
             <span className="text-[10px] font-bold text-indigo-400 sm:hidden">Mejor Puntuación</span>
             <span className="text-3xl font-black text-indigo-400 tabular-nums leading-none">
               {row.bestScore}
             </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

function DetailedRanking({ stats }: { stats: any[] }) {
  return (
    <div className="space-y-4">
      {stats.map((row) => (
        <Link 
          key={`${row.playerId}-${row.deckTypeId}`}
          href={`/players/${row.playerId}`}
          className="group grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_150px_150px_100px] items-center gap-6 rounded-3xl border border-white/5 bg-white/5 p-5 px-8 transition-all hover:bg-white/10"
        >
          <div className="flex flex-col min-w-0">
            <span className="font-bold text-white group-hover:text-indigo-400 transition-colors truncate">
              {row.playerName}
            </span>
            <div className="flex items-center gap-2 mt-1">
               <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
               <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Activo este ciclo</span>
            </div>
          </div>
          <div className="hidden sm:flex justify-start">
             <div className={`rounded-xl border px-3 py-1.5 transition-colors ${row.colorClasses}`}>
               <span className="text-[10px] font-bold">{row.deckTypeName}</span>
             </div>
          </div>
          <div className="hidden sm:flex flex-col items-center">
             <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Hitos</span>
             <span className="text-sm font-bold tabular-nums text-zinc-200">{row.wins}W / {row.draws}D</span>
          </div>
          <div className="flex flex-col items-end">
             <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest">Puntos</span>
             <span className="text-2xl font-black text-indigo-400 tabular-nums">
               {row.score}
             </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

function ArchetypeAnalysis({ stats }: { stats: any[] }) {
  const totalMatches = stats.reduce((acc, s) => acc + s.totalMatches, 0);

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* Overview Cards */}
      <div className="space-y-6">
        <h3 className="text-xl font-black tracking-tight flex items-center gap-3 text-white">
          <div className="h-1.5 w-6 bg-emerald-500 rounded-full" />
          Métricas de Rendimiento
        </h3>
        <div className="grid gap-4">
          {stats.map((type) => (
            <div key={type.name} className="relative overflow-hidden rounded-3xl border border-white/5 bg-white/5 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                 <div className="flex items-center gap-4">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center font-bold text-lg shadow-inner ${type.colorClasses}`}>
                      {type.displayName[0]}
                    </div>
                    <div className="flex flex-col">
                       <span className="font-bold text-white tracking-tight">{type.displayName}</span>
                       <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">{type.playerCount} jugadores únicos</span>
                    </div>
                 </div>
                 <div className="text-right">
                    <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-[0.2em] leading-none">Win Rate</span>
                    <p className="text-2xl font-black text-white tabular-nums leading-none mt-1">{type.winRate.toFixed(1)}%</p>
                 </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-[9px] font-bold text-zinc-500 uppercase tracking-widest">
                  <span>Popularidad</span>
                  <span>{type.popularity.toFixed(1)}% de las entradas</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    whileInView={{ width: `${type.popularity}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={`h-full rounded-full ${type.colorClasses.replace('text-', 'bg-').split(' ')[0]}`} 
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Meta Distribution Sidebar */}
      <div className="space-y-6">
         <h3 className="text-xl font-black tracking-tight flex items-center gap-3 text-white">
          <div className="h-1.5 w-6 bg-indigo-500 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.3)]" />
          Cuota de Mercado (Meta)
        </h3>
        <div className="rounded-[40px] bg-zinc-900 p-8 text-white shadow-2xl relative overflow-hidden border border-white/5">
           <div className="absolute top-0 right-0 p-8 opacity-5">
              <ChartIcon className="h-48 w-48" />
           </div>
           <div className="relative z-10 space-y-8">
              {stats.map((type) => (
                <div key={type.name} className="space-y-2">
                   <div className="flex justify-between items-end">
                      <div className="flex flex-col">
                        <span className="text-2xl font-black text-white">{type.popularity.toFixed(1)}%</span>
                        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-none mt-1">{type.displayName}</span>
                      </div>
                      <div className="text-right flex flex-col items-end">
                        <span className="text-sm font-bold text-zinc-300">{type.totalWins} Victorias</span>
                        <span className="text-[9px] font-bold text-zinc-600 uppercase tracking-wider">{type.totalMatches} Partidas</span>
                      </div>
                   </div>
                   <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        whileInView={{ width: `${type.popularity}%` }}
                        viewport={{ once: true }}
                        className={`h-full bg-indigo-500 rounded-full shadow-[0_0_12px_rgba(99,102,241,0.5)]`}
                      />
                   </div>
                </div>
              ))}
              
              <div className="mt-12 p-6 rounded-3xl bg-white/5 border border-white/10 text-center">
                 <p className="text-[10px] font-medium text-zinc-500 leading-relaxed italic uppercase tracking-widest">
                   Métricas calculadas en base a {totalMatches} encuentros registrados esta temporada.
                 </p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
