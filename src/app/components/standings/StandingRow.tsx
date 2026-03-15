import { motion, Variants } from "framer-motion";
import Link from "next/link";
import { BoardItem } from "./types";
import { IconRenderer } from "./Icons";

const rowVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.5, ease: [0.23, 1, 0.32, 1] } 
  }
};

export const StandingRow = ({ item, index }: { item: BoardItem; index: number }) => (
  <motion.article
    variants={rowVariants}
    whileHover={{ x: 6, backgroundColor: "rgba(99, 102, 241, 0.05)" }}
    className="group relative overflow-hidden rounded-[32px] border-2 border-white/5 bg-white/5 p-6 transition-all duration-300 hover:bg-white/[0.08] sm:grid-cols-[auto_1fr_auto] grid items-center gap-8"
  >
    <div className="absolute left-0 top-0 bottom-0 w-1.5 opacity-60" style={{ backgroundColor: item.category?.themeColor }} />

    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800 text-base font-bold text-white shadow-lg">
      #{index + 4}
    </div>

    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-4 mb-4">
        {item.playerId ? (
          <Link href={`/players/${item.playerId}`} className="text-2xl font-bold text-white tracking-tight hover:text-indigo-400 transition-colors">
            {item.title}
          </Link>
        ) : (
          <p className="text-2xl font-bold text-white tracking-tight">{item.title}</p>
        )}
        {item.category && (
          <span className={`rounded-full border-2 px-3 py-1 text-[10px] font-bold tracking-tight ${item.category.colorClasses || ""}`}>
            {item.category.label}
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {item.metadata?.map((meta, i) => (
          <div key={i} className="flex items-center gap-3">
            <IconRenderer type={meta.icon} className="h-5 w-5 text-zinc-500" />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest leading-none mb-1">{meta.label}</span>
              <span className="text-base font-bold text-zinc-300 tabular-nums">{meta.value}</span>
            </div>
          </div>
        ))}
      </div>
    </div>

    <div className="sm:text-right border-t sm:border-t-0 sm:border-l-2 border-white/5 pt-4 sm:pt-0 sm:pl-8">
      <p className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-1">{item.scoreLabel}</p>
      <p className="text-5xl font-black tracking-tighter text-indigo-400">{item.score}</p>
    </div>
  </motion.article>
);
