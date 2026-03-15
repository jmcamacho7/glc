import { notFound } from "next/navigation";
import { getPlayerProfile } from "@/app/hooks/usePlayerData";
import PlayerProfileClient from "./PlayerProfileClient";

export const dynamic = "force-dynamic";

export default async function PlayerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const playerId = parseInt(id);
  
  if (isNaN(playerId)) notFound();

  const profile = await getPlayerProfile(playerId);

  if (!profile) notFound();

  return (
    <div className="min-h-screen bg-[#f8f8f6] dark:bg-[#07090d]">
      <PlayerProfileClient profile={profile} />
    </div>
  );
}
