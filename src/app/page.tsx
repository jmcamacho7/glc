import Error from "@/app/components/Error";
import HomeClient from "@/app/components/HomeClient";
import { getHomePageData } from "@/app/hooks/useHomePageData";
import { isDatabaseAvailable } from "@/lib/db-status";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function Home() {
  const dbAvailable = await isDatabaseAvailable();

  if (!dbAvailable) {
    return (
      <Error
        statusCode={503}
        eyebrow="Base de datos"
        title="Error de conexion con PostgreSQL"
        message="No se ha podido cargar la informacion de la liga en este momento."
        hint="Comprueba que PostgreSQL este levantado y que DATABASE_URL y DIRECT_URL apunten a una base accesible."
      />
    );
  }

  const data = await getHomePageData();

  return <HomeClient data={data} />;
}
