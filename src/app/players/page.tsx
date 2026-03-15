import { getAllPlayers } from "@/app/hooks/usePlayerData";
import PlayersClient from "./PlayersClient";

export const dynamic = "force-dynamic";

export default async function PlayersPage() {
  const players = await getAllPlayers();

  return (
    <div className="min-h-screen bg-[#f8f8f6] dark:bg-[#07090d]">
      <PlayersClient initialPlayers={players} />
    </div>
  );
}
