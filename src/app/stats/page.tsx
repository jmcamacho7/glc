import { getCircuitStats } from "@/app/hooks/useStatsData";
import StatsClient from "./StatsClient";

export const metadata = {
  title: "Estadísticas del Circuito | GLC Sevilla",
  description: "Análisis competitivo detallado de la temporada actual del circuito Gym Leader Challenge en Sevilla.",
};

export default async function StatsPage() {
  const stats = await getCircuitStats();
  
  return <StatsClient stats={stats} />;
}
