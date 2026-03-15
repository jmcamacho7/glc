function normalizeDeckTypeName(name: string) {
  return name.trim().toLowerCase();
}

export function getDeckTypeColorClasses(name: string) {
  switch (normalizeDeckTypeName(name)) {
    case "psychic":
    case "psiquico":
      return "border-violet-500/30 bg-violet-500/10 text-violet-300";
    case "lightning":
    case "electrica":
    case "eléctrica":
      return "border-amber-500/30 bg-amber-500/10 text-amber-300";
    case "fighting":
    case "lucha":
      return "border-orange-500/30 bg-orange-500/10 text-orange-300";
    case "fire":
    case "fuego":
      return "border-rose-500/30 bg-rose-500/10 text-rose-400";
    case "colorless":
    case "normal":
      return "border-stone-500/30 bg-stone-500/10 text-stone-300";
    case "water":
    case "agua":
      return "border-sky-500/30 bg-sky-500/10 text-sky-300";
    case "darkness":
    case "siniestro":
      return "border-slate-700/50 bg-slate-800/50 text-slate-300";
    case "dragon":
    case "dragon ":
    case "dragón":
      return "border-yellow-600/30 bg-yellow-600/10 text-yellow-300";
    case "metal":
      return "border-zinc-500/30 bg-zinc-500/10 text-zinc-300";
    case "grass":
    case "planta":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
    case "fairy":
    case "hada":
      return "border-pink-500/30 bg-pink-500/10 text-pink-300";
    default:
      return "border-white/10 bg-white/5 text-zinc-400";
  }
}

export function getDeckTypeDisplayName(name: string) {
  switch (normalizeDeckTypeName(name)) {
    case "psychic":
    case "psiquico":
      return "Psíquico";
    case "lightning":
    case "electrica":
    case "eléctrica":
      return "Eléctrica";
    case "fighting":
    case "lucha":
      return "Lucha";
    case "fire":
    case "fuego":
      return "Fuego";
    case "colorless":
    case "normal":
      return "Normal";
    case "water":
    case "agua":
      return "Agua";
    case "darkness":
    case "siniestro":
      return "Siniestro";
    case "dragon":
    case "dragon ":
    case "dragón":
      return "Dragón";
    case "metal":
      return "Metal";
    case "grass":
    case "planta":
      return "Planta";
    case "fairy":
    case "hada":
      return "Hada";
    default:
      return name.charAt(0).toUpperCase() + name.slice(1);
  }
}
