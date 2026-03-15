"use client";

import { motion } from "framer-motion";
import { PodiumCard } from "./standings/PodiumCard";
import { StandingRow } from "./standings/StandingRow";
import { StandingsBoardProps } from "./standings/types";
import { GamepadIcon } from "./standings/Icons";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

export default function StandingsBoard({
  title, subtitle, badge, items, emptyMessage = "No hay datos disponibles."
}: StandingsBoardProps) {
  const podiumItems = items.slice(0, 3);
  const remainingItems = items.slice(3);

  return (
    <section className="h-full space-y-12">
      <div className="rounded-[44px] border border-white/10 bg-black/38 p-8 shadow-2xl backdrop-blur-xl sm:p-12">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {badge && <div className="inline-flex rounded-full bg-indigo-500/10 px-4 py-1 text-[10px] font-bold tracking-widest text-indigo-400 border border-indigo-500/20">{badge}</div>}
            <h2 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl">{title}</h2>
            {subtitle && <p className="mt-4 text-sm font-medium text-zinc-400">{subtitle}</p>}
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="rounded-[40px] border border-dashed border-white/10 bg-white/5 py-32 text-center">
          <GamepadIcon className="mx-auto h-20 w-20 text-zinc-800" />
          <p className="mt-6 text-xl font-bold text-zinc-400">{emptyMessage}</p>
        </motion.div>
      ) : (
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={containerVariants} className="space-y-24">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {podiumItems.map((item, index) => <PodiumCard key={item.id} item={item} index={index} />)}
          </div>

          <div className="space-y-6">
            <h3 className="px-8 text-[11px] font-bold uppercase tracking-[0.3em] text-zinc-500">Resto de la clasificación</h3>
            <div className="grid gap-4">
              {remainingItems.map((item, index) => <StandingRow key={item.id} item={item} index={index} />)}
            </div>
          </div>
        </motion.div>
      )}
    </section>
  );
}
