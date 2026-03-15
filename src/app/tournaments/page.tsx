import { getAllTournaments, getSeasonsForFilter } from "@/app/hooks/useTournamentData";
import { isDatabaseAvailable } from "@/lib/db-status";
import Error from "@/app/components/Error";
import TournamentsClient from "./TournamentsClient";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function TournamentsPage() {
  const dbAvailable = await isDatabaseAvailable();

  if (!dbAvailable) {
    return (
      <Error
        statusCode={503}
        eyebrow="Base de datos"
        title="Error de conexión"
        message="No se ha podido cargar el archivo de torneos."
        hint="Comprueba que PostgreSQL esté levantado."
      />
    );
  }

  const items = await getAllTournaments();
  const seasons = await getSeasonsForFilter();

  return <TournamentsClient initialItems={items} seasons={seasons} />;
}
