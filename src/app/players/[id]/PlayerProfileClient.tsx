"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { PlayerProfile } from "@/types/player";
import { getPlayerTheme } from "@/lib/player-themes";
import { TrophyIcon, ChartIcon, CheckIcon, MinusIcon, XIcon, BoltIcon, UsersIcon } from "@/app/components/standings/Icons";

export default function PlayerProfileClient({
  profile,
}: {
  profile: PlayerProfile;
}) {
  const [selectedSeasonId, setSelectedSeasonId] = useState<number | null>(
    profile.seasonalResults.find(s => s.isCurrent)?.seasonId || (profile.seasonalResults[0]?.seasonId ?? null)
  );

  const theme = getPlayerTheme(profile.stats.mainDeckType);
  const currentSeason = profile.seasonalResults.find(s => s.seasonId === selectedSeasonId);

  return (
    <div className="relative min-h-screen pb-24 overflow-hidden bg-[#07090d]">
      <div className="absolute inset-0 z-0 h-[60vh] w-full">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-[20s] hover:scale-105 opacity-40 blur-[2px]"
          style={{ backgroundImage: `url('${theme.bgImage}')` }}
        />
        <div className={`absolute inset-0 bg-gradient-to-b ${theme.bgGradient} via-[#07090d]/80 to-[#07090d]`} />
      </div>
      
      <header className="relative pt-24 pb-32 sm:pt-32 sm:pb-48">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end gap-8">
            <div className={`relative h-32 w-32 rounded-[40px] bg-zinc-900 shadow-2xl flex items-center justify-center border-4 border-zinc-700 ${theme.ringColor}`}>
              <UsersIcon className={`h-16 w-16 ${theme.accentColor}`} />
              <div className="absolute -bottom-2 -right-2 h-10 w-10 rounded-2xl bg-indigo-500 shadow-lg flex items-center justify-center text-white font-bold text-xl">
                {profile.name.charAt(0).toUpperCase()}
              </div>
            </div>
            
            <div className="flex-1 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-4xl sm:text-6xl font-black tracking-tighter text-white">
                  {profile.name}
                </h1>
                {profile.hallOfFame.map((hof, i) => (
                  <div 
                    key={i} 
                    title={hof.isAbsolute ? `Campeón Absoluto - Temporada ${hof.seasonName}` : `Líder por tipo (${hof.deckTypeName}) - Temporada ${hof.seasonName}`}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold shadow-sm border transition-transform hover:scale-105 ${
                      hof.isAbsolute 
                        ? "bg-amber-400 border-amber-500 text-amber-950 shadow-amber-400/20" 
                        : hof.deckTypeColorClasses
                    }`}
                  >
                    <TrophyIcon className={hof.isAbsolute ? "h-3.5 w-3.5" : "h-3 w-3"} />
                    <span>{hof.seasonName}{hof.isAbsolute ? ' · Absoluto' : ''}</span>
                  </div>
                ))}
              </div>
              
              <div className="flex gap-6">
                 <div className="space-y-0.5">
                   <p className="text-[10px] font-bold text-zinc-500">Mazo Principal</p>
                   <p className={`text-lg font-bold text-white`}>{profile.stats.mainDeckType}</p>
                 </div>
                 <div className="space-y-0.5">
                   <p className="text-[10px] font-bold text-zinc-500">Participaciones</p>
                   <p className="text-lg font-bold text-white tabular-nums">{profile.stats.tournamentsPlayed}</p>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-20 sm:-mt-24 space-y-8">
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
           <StatCard label="Tasa de Victoria" value={`${profile.stats.winRate.toFixed(1)}%`} icon={<ChartIcon />} theme={theme} />
           <StatCard label="Victorias" value={profile.stats.totalWins} icon={<CheckIcon className="text-emerald-500" />} theme={theme} />
           <StatCard label="Empates" value={profile.stats.totalDraws} icon={<MinusIcon className="text-zinc-500" />} theme={theme} />
           <StatCard label="Derrotas" value={profile.stats.totalLosses} icon={<XIcon className="text-rose-500" />} theme={theme} />
           <StatCard label="Puntos de Carrera" value={profile.stats.totalPoints} highlight theme={theme} />
           <StatCard label="Eficiencia (puntos / ronda)" value={profile.stats.efficiency.toFixed(2)} icon={<BoltIcon />} theme={theme} />
        </div>

        <section className="rounded-[40px] border border-white/5 bg-white/5 p-6 shadow-sm sm:p-10">
          <div className="mb-8">
            <h2 className="text-2xl font-black tracking-tight text-white">Arquetipos Usados</h2>
            <p className="text-sm font-medium text-zinc-500">Historial de tipos de mazo y rendimiento individual.</p>
          </div>
          <div className="flex flex-wrap gap-4">
            {profile.usedArchetypes.map((arch, i) => (
              <div key={i} className={`flex flex-col gap-2 rounded-3xl border p-5 transition-all hover:scale-[1.02] ${arch.colorClasses} min-w-[170px] flex-1 sm:flex-initial`}>
                <div className="flex items-center justify-between gap-4">
                  <span className="font-black text-sm">{arch.name}</span>
                  <div className="h-8 w-8 rounded-xl bg-black/10 flex items-center justify-center font-black text-xs">
                    {arch.count}
                  </div>
                </div>
                <div className="flex items-end justify-between mt-2">
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-bold opacity-60">Winrate</p>
                    <p className="font-black text-lg">{arch.winRate.toFixed(1)}%</p>
                  </div>
                  <div className="text-[10px] font-bold opacity-60 text-right">
                    {arch.wins}V - {arch.draws}E - {arch.matches - arch.wins - arch.draws}D
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Results Section */}
        <section className="rounded-[40px] border border-white/5 bg-black/40 p-6 shadow-xl backdrop-blur-2xl sm:p-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-12">
            <div>
              <h2 className="text-2xl font-black tracking-tight text-white">Desempeño por Temporada</h2>
              <p className="text-sm font-medium text-zinc-500">Desglose detallado de resultados en cada etapa.</p>
            </div>
            
            <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-hide">
              {profile.seasonalResults.map(s => (
                <button
                  key={s.seasonId}
                  onClick={() => setSelectedSeasonId(s.seasonId)}
                  className={`whitespace-nowrap rounded-2xl px-6 py-2.5 text-sm font-bold transition-all ${
                    selectedSeasonId === s.seasonId
                      ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20"
                      : "bg-white/5 text-zinc-400 hover:bg-white/10"
                  }`}
                >
                  {s.seasonName}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={selectedSeasonId}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              {currentSeason?.tournaments.length ? (
                currentSeason.tournaments.map(t => (
                  <Link
                    key={t.id}
                    href={`/tournaments/${t.id}`}
                    className="group flex flex-col sm:flex-row sm:items-center gap-4 rounded-3xl border border-white/5 bg-white/5 p-5 transition-all hover:border-indigo-500/20 hover:shadow-lg hover:bg-white/10"
                  >
                    <div className="flex flex-1 items-center gap-4">
                      <div className={`h-12 w-12 rounded-2xl flex items-center justify-center text-xl font-bold ${
                        t.rank === 1 ? 'bg-amber-400 text-amber-950 shadow-lg shadow-amber-400/20' : 
                        t.rank === 2 ? 'bg-zinc-700 text-zinc-100' :
                        t.rank === 3 ? 'bg-orange-700 text-white' :
                        'bg-white/5 text-zinc-500'
                      }`}>
                        {t.rank}º
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="font-bold text-white group-hover:text-indigo-400 transition-colors">
                          {t.name}
                        </h4>
                        <p className="text-xs font-semibold text-zinc-500">
                          {t.date ? new Date(t.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' }) : 'Pendiente'}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-6 sm:px-4">
                       <div className={`rounded-xl border px-3 py-1.5 ${t.deckTypeColorClasses}`}>
                         <span className="text-[10px] font-bold">{t.deckTypeName}</span>
                       </div>
                       <div className="flex flex-col items-end min-w-[60px]">
                         <span className="text-[10px] font-bold text-zinc-500">Puntos</span>
                         <span className="text-lg font-black text-indigo-400 tabular-nums">+{t.points}</span>
                       </div>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="py-20 text-center opacity-50">
                   <p className="font-bold text-zinc-500">No hay registros para esta temporada</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
}

function StatCard({ label, value, icon, highlight, theme }: any) {
  return (
    <div className={`rounded-3xl border border-white/5 bg-white/5 p-6 shadow-sm ${highlight ? `ring-2 ${theme.ringColor}` : ''}`}>
      <div className="flex items-start justify-between mb-4">
        {icon && <div className={`h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center ${theme.accentColor}`}>{icon}</div>}
        {highlight && <div className="h-10 w-10 rounded-xl bg-indigo-500 flex items-center justify-center text-white"><TrophyIcon /></div>}
      </div>
      <p className="text-[10px] font-bold text-zinc-500 mb-1">{label}</p>
      <p className={`text-2xl font-black ${highlight ? 'text-indigo-400' : 'text-white'} tabular-nums`}>
        {value}
      </p>
    </div>
  );
}
