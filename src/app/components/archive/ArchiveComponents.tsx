"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TrophyIcon, CalendarIcon, UsersIcon, SwatchIcon } from "@/app/components/standings/Icons";
import { getDeckTypeColorClasses } from "@/lib/deck-type-colors";

export function TypeBadge({ name, className = "" }: { name: string, className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[9px] font-black uppercase tracking-wider ${getDeckTypeColorClasses(name)} ${className}`}>
      {name}
    </span>
  );
}

export function SeasonCard({
  season
}: {
  season: {
    id: number;
    name: string;
    startDate: Date | null;
    tournamentCount: number;
    playerCount: number;
    hallOfFame: Array<{ player: { id: number; name: string }, deckType: { name: string } }>
  }
}) {
  const router = useRouter();
  const absoluteWinner = season.hallOfFame[0];

  const handleCardClick = () => {
    router.push(`/archive/seasons/${season.id}`);
  };

  return (
    <div
      onClick={handleCardClick}
      className="group relative cursor-pointer overflow-hidden rounded-[2rem] border border-white/5 bg-zinc-900/40 p-6 transition-all hover:border-white/10 hover:bg-zinc-900/60"
    >
      <div className="absolute -right-4 -top-4 opacity-5 transition-transform group-hover:scale-110 group-hover:opacity-10">
        <TrophyIcon className="h-32 w-32" />
      </div>

      <div className="relative space-y-4">
        <div className="flex items-center justify-between">
          <div className="rounded-full bg-white/5 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-zinc-400">
            {season.startDate ? new Date(season.startDate).getFullYear() : "N/A"}
          </div>
          <span className="text-zinc-600 transition-colors group-hover:text-white">
            →
          </span>
        </div>

        <div>
          <h3 className="text-xl font-black text-white">{season.name}</h3>
          <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Temporada Finalizada</p>
        </div>

        <div className="flex gap-4">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">
            <CalendarIcon className="h-3 w-3" />
            <span>{season.tournamentCount} Torneos</span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">
            <UsersIcon className="h-3 w-3" />
            <span>{season.playerCount} Jugadores</span>
          </div>
        </div>

        {absoluteWinner && (
          <div className="mt-4 rounded-2xl bg-amber-400/10 p-3 border border-amber-400/20">
            <div className="text-[8px] font-black uppercase tracking-[0.2em] text-amber-500/80">Campeón Absoluto</div>
            <Link
              href={`/players/${(absoluteWinner.player as any).id}`}
              className="text-sm font-black text-amber-200 hover:text-white transition-colors block relative z-10"
              onClick={(e) => e.stopPropagation()}
            >
              {absoluteWinner.player.name}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export function HallOfFameListItem({ hof }: { hof: any }) {
  return (
    <div className="group relative rounded-2xl border border-white/5 bg-zinc-900/20 p-4 transition-all hover:border-white/10 hover:bg-zinc-900/40">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5 text-left text-wrap whitespace-normal">
          <div className="flex items-center gap-2">
            <div className={`h-1.5 w-1.5 rounded-full ${hof.isAbsolute ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]' : 'bg-zinc-600'}`} />
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 line-clamp-1">
              {hof.isAbsolute ? "Campeón de liga" : "Líder de Tipo"}
            </span>
          </div>
          <Link
            href={`/players/${hof.player.id}`}
            className="text-sm font-black text-white hover:text-indigo-400 transition-colors inline-block"
          >
            {hof.player.name}
          </Link>
          <div className="flex pt-0.5">
            <TypeBadge name={hof.deckType.name} />
          </div>
          {hof.notes && (
            <div className="mt-2 text-[10px] italic text-zinc-500 leading-tight">
              "{hof.notes}"
            </div>
          )}
        </div>
        <div className="shrink-0 text-zinc-800 transition-colors group-hover:text-amber-500/20">
          <TrophyIcon className="h-8 w-8" />
        </div>
      </div>
    </div>
  );
}

export function HallOfFameWall({ items }: { items: any[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((hof) => (
        <div
          key={hof.id}
          className="group relative flex items-center gap-5 overflow-hidden rounded-[2rem] border border-white/5 bg-zinc-900/40 p-5 transition-all hover:border-white/10 hover:bg-zinc-900/60"
        >
          <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br shadow-lg ${hof.isAbsolute ? 'from-amber-400 to-amber-600 ring-2 ring-amber-400/20' : 'from-zinc-800 to-zinc-900 ring-1 ring-white/5'}`}>
            <TrophyIcon className={`h-8 w-8 ${hof.isAbsolute ? 'text-amber-950' : 'text-zinc-500'}`} />
          </div>

          <div className="flex-1 space-y-1 min-w-0">
            <div className="text-[10px] font-black uppercase tracking-widest text-zinc-500 truncate">
              {hof.season?.name || "Temporada"}
            </div>
            <Link
              href={`/players/${hof.player?.id}`}
              className="text-lg font-black tracking-tight text-white transition-colors hover:text-amber-400 inline-block"
            >
              {hof.player?.name || "Jugador"}
            </Link>

            <div className="pt-1">
              <TypeBadge name={hof.deckType?.name || "Neutral"} />
            </div>
            {hof.notes && (
              <p className="mt-2 text-[11px] italic text-zinc-500 leading-relaxed line-clamp-2 italic">
                "{hof.notes}"
              </p>
            )}
          </div>

          {hof.isAbsolute && (
            <div className="absolute -right-4 -top-4 -z-10 h-24 w-24 rounded-full bg-amber-500/10 blur-2xl" />
          )}
        </div>
      ))}
    </div>
  );
}

export function ArchiveMetric({ label, value, icon, detail }: { label: string, value: string | number, icon: React.ReactNode, detail?: string }) {
  return (
    <div className="group relative overflow-hidden rounded-[2rem] border border-white/5 bg-zinc-900/40 p-6 transition-all hover:border-white/10">
      <div className="relative z-10 flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-zinc-400 ring-1 ring-white/5 group-hover:bg-white/10 group-hover:text-white">
          {icon}
        </div>
        <div>
          <div className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{label}</div>
          <div className="text-2xl font-black text-white">{value}</div>
        </div>
      </div>
      {detail && (
        <div className="mt-4 border-t border-white/5 pt-3 text-[10px] font-bold uppercase tracking-tight text-zinc-600 transition-colors group-hover:text-zinc-400">
          {detail}
        </div>
      )}
      <div className="absolute right-0 top-0 -z-10 h-full w-1/2 bg-gradient-to-l from-white/[0.02] to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
    </div>
  );
}
