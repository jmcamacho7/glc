export type PlayerTheme = {
  bgGradient: string;
  bgImage: string;
  accentColor: string;
  shadowColor: string;
  ringColor: string;
  textColor: string;
};

export function getPlayerTheme(deckType: string): PlayerTheme {
  const normalized = deckType.trim().toLowerCase();
  
  switch (normalized) {
    case "psychic":
    case "psiquico":
      return {
        bgGradient: "from-violet-600/40 via-violet-900/40 to-black/80",
        bgImage: "/psiquico.webp",
        accentColor: "text-violet-400",
        shadowColor: "shadow-violet-500/20",
        ringColor: "ring-violet-500/30",
        textColor: "dark:text-violet-300 text-violet-700",
      };
    case "lightning":
    case "electrica":
    case "eléctrica":
      return {
        bgGradient: "from-amber-500/30 via-amber-900/40 to-black/80",
        bgImage: "/electrica.webp",
        accentColor: "text-amber-400",
        shadowColor: "shadow-amber-500/20",
        ringColor: "ring-amber-500/30",
        textColor: "dark:text-amber-300 text-amber-700",
      };
    case "fighting":
    case "lucha":
      return {
        bgGradient: "from-orange-700/40 via-orange-950/40 to-black/80",
        bgImage: "/lucha.webp",
        accentColor: "text-orange-500",
        shadowColor: "shadow-orange-600/20",
        ringColor: "ring-orange-600/30",
        textColor: "dark:text-orange-300 text-orange-700",
      };
    case "fire":
    case "fuego":
      return {
        bgGradient: "from-red-600/40 via-red-950/40 to-black/80",
        bgImage: "/fuego.webp",
        accentColor: "text-red-400",
        shadowColor: "shadow-red-500/20",
        ringColor: "ring-red-500/30",
        textColor: "dark:text-red-300 text-red-700",
      };
    case "colorless":
    case "normal":
      return {
        bgGradient: "from-stone-600/40 via-stone-900/40 to-black/80",
        bgImage: "/normal.webp",
        accentColor: "text-stone-400",
        shadowColor: "shadow-stone-500/20",
        ringColor: "ring-stone-500/30",
        textColor: "dark:text-stone-300 text-zinc-700",
      };
    case "water":
    case "agua":
      return {
        bgGradient: "from-blue-600/40 via-blue-950/40 to-black/80",
        bgImage: "/agua.webp",
        accentColor: "text-blue-400",
        shadowColor: "shadow-blue-500/20",
        ringColor: "ring-blue-500/30",
        textColor: "dark:text-blue-300 text-blue-700",
      };
    case "darkness":
    case "siniestro":
      return {
        bgGradient: "from-slate-800/60 via-slate-950/60 to-black/90",
        bgImage: "/siniestro.webp",
        accentColor: "text-slate-400",
        shadowColor: "shadow-slate-500/20",
        ringColor: "ring-slate-500/30",
        textColor: "dark:text-slate-300 text-slate-700",
      };
    case "dragon":
    case "dragón":
      return {
        bgGradient: "from-yellow-700/40 via-amber-950/40 to-black/80",
        bgImage: "/dragon.webp",
        accentColor: "text-yellow-500",
        shadowColor: "shadow-yellow-600/20",
        ringColor: "ring-yellow-600/30",
        textColor: "dark:text-yellow-300 text-yellow-700",
      };
    case "grass":
    case "planta":
      return {
        bgGradient: "from-emerald-600/40 via-emerald-950/40 to-black/80",
        bgImage: "/planta.webp",
        accentColor: "text-emerald-400",
        shadowColor: "shadow-emerald-500/20",
        ringColor: "ring-emerald-500/30",
        textColor: "dark:text-emerald-300 text-emerald-700",
      };
    case "metal":
    case "acero":
      return {
        bgGradient: "from-zinc-500/40 via-zinc-900/40 to-black/80",
        bgImage: "/metal.webp",
        accentColor: "text-zinc-400",
        shadowColor: "shadow-zinc-500/20",
        ringColor: "ring-zinc-500/30",
        textColor: "dark:text-zinc-300 text-zinc-700",
      };
    case "fairy":
    case "hada":
      return {
        bgGradient: "from-pink-500/30 via-pink-900/40 to-black/80",
        bgImage: "/hada.webp",
        accentColor: "text-pink-400",
        shadowColor: "shadow-pink-500/20",
        ringColor: "ring-pink-500/30",
        textColor: "dark:text-pink-300 text-pink-700",
      };
    default:
      return {
        bgGradient: "from-indigo-600/40 via-indigo-950/40 to-black/80",
        bgImage: "/banner.webp",
        accentColor: "text-indigo-400",
        shadowColor: "shadow-indigo-500/20",
        ringColor: "ring-indigo-500/30",
        textColor: "dark:text-indigo-300 text-indigo-700",
      };
  }
}
