import { 
  Trophy, 
  BarChart3, 
  Check, 
  Minus, 
  X, 
  Gamepad2, 
  History, 
  Zap, 
  Calendar, 
  Handshake, 
  Users, 
  ShieldCheck, 
  Archive, 
  Search, 
  Layers, 
  Palette, 
  Star 
} from "lucide-react";

export const TrophyIcon = ({ className = "h-5 w-5" }) => <Trophy className={className} />;
export const ChartIcon = ({ className = "h-5 w-5" }) => <BarChart3 className={className} />;
export const CheckIcon = ({ className = "h-5 w-5" }) => <Check className={className} />;
export const MinusIcon = ({ className = "h-5 w-5" }) => <Minus className={className} />;
export const XIcon = ({ className = "h-5 w-5" }) => <X className={className} />;
export const GamepadIcon = ({ className = "h-5 w-5" }) => <Gamepad2 className={className} />;
export const HistoryIcon = ({ className = "h-5 w-5" }) => <History className={className} />;
export const BoltIcon = ({ className = "h-5 w-5" }) => <Zap className={className} />;
export const CalendarIcon = ({ className = "h-5 w-5" }) => <Calendar className={className} />;
export const HandshakeIcon = ({ className = "h-5 w-5" }) => <Handshake className={className} />;
export const UsersIcon = ({ className = "h-5 w-5" }) => <Users className={className} />;
export const ShieldCheckIcon = ({ className = "h-5 w-5" }) => <ShieldCheck className={className} />;
export const ArchiveBoxIcon = ({ className = "h-5 w-5" }) => <Archive className={className} />;
export const DocumentMagnifyingGlassIcon = ({ className = "h-5 w-5" }) => <Search className={className} />;
export const Square3Stack3DIcon = ({ className = "h-5 w-5" }) => <Layers className={className} />;
export const SwatchIcon = ({ className = "h-5 w-5" }) => <Palette className={className} />;
export const StarIcon = ({ className = "h-5 w-5" }) => <Star className={className} />;

export const IconRenderer = ({ type, className }: { type?: 'chart' | 'game' | 'calendar', className?: string }) => {
  switch (type) {
    case 'chart': return <ChartIcon className={className || "text-indigo-500"} />;
    case 'game': return <GamepadIcon className={className || "text-emerald-500"} />;
    case 'calendar': return <CalendarIcon className={className || "text-amber-500"} />;
    default: return null;
  }
};
