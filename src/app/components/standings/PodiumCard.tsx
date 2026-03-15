import { motion, Variants } from "framer-motion";
import Link from "next/link";
import { BoardItem } from "./types";
import { IconRenderer, TrophyIcon } from "./Icons";

const rowVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.5, ease: [0.23, 1, 0.32, 1] } 
  }
};

const podiumStyles = [
  {
    container: "bg-amber-400 ring-amber-400/20",
    icon: <TrophyIcon className="h-8 w-8 text-amber-950" />,
  },
  {
    container: "bg-zinc-700 ring-zinc-700/10",
    label: "#2",
  },
  {
    container: "bg-orange-700 ring-orange-700/10",
    label: "#3",
  },
];

export const PodiumCard = ({ item, index }: { item: BoardItem; index: number }) => {
  const style = podiumStyles[index] || podiumStyles[0];

  return (
    <motion.article
      variants={rowVariants}
      whileHover={{ y: -8 }}
      className="group relative overflow-hidden rounded-[40px] border-2 border-white/10 bg-zinc-900 p-8 shadow-xl"
    >
      <div
        className="absolute inset-0 opacity-[0.15]"
        style={{ backgroundColor: item.category?.themeColor }}
      />
      
      <div className="relative z-10 flex flex-col h-full min-h-[350px]">
        <div className="flex items-start justify-between mb-8">
          <div className={`flex h-14 w-14 items-center justify-center rounded-2xl shadow-2xl ring-4 ${style.container}`}>
            {style.icon || <span className="text-xl font-bold text-white">{style.label}</span>}
          </div>
          {item.category && (
            <span className={`rounded-full border px-3 py-1 text-[10px] font-bold tracking-tight ${item.category.colorClasses || ""}`}>
              {item.category.label}
            </span>
          )}
        </div>

        <div className="flex-grow">
          {item.playerId ? (
            <Link href={`/players/${item.playerId}`}>
              <h3 className="text-3xl font-bold tracking-tight text-white leading-tight hover:text-indigo-400 transition-colors">
                {item.title}
              </h3>
            </Link>
          ) : (
            <h3 className="text-3xl font-bold tracking-tight text-white leading-tight">
              {item.title}
            </h3>
          )}
          <div className="mt-8 space-y-4">
            {item.metadata?.map((meta, i) => (
              <div key={i} className="flex items-center gap-4 p-3.5 rounded-2xl bg-white/5 border border-white/5">
                 <IconRenderer type={meta.icon} className="h-5 w-5 text-zinc-400" />
                 <div className="flex flex-col">
                   <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">{meta.label}</span>
                   <span className="text-lg font-bold text-zinc-100 tabular-nums">{meta.value}</span>
                 </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-white/5">
          <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">{item.scoreLabel}</p>
          <p className="mt-1 text-5xl font-black tracking-tighter text-indigo-400">{item.score}</p>
        </div>
      </div>
    </motion.article>
  );
};
