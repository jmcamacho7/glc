import Link from "next/link";
import { adminTabs, buildAdminHref, type AdminTab } from "@/app/admin/data";
import { 
  ChartIcon, 
  UsersIcon, 
  CalendarIcon, 
  TrophyIcon, 
  BoltIcon, 
  GamepadIcon,
  ShieldCheckIcon,
  ArchiveBoxIcon,
  DocumentMagnifyingGlassIcon,
  Square3Stack3DIcon
} from "@/app/components/standings/Icons";

const iconMap: Record<string, any> = {
  overview: <ChartIcon className="h-5 w-5" />,
  catalog: <ArchiveBoxIcon className="h-5 w-5" />,
  players: <UsersIcon className="h-5 w-5" />,
  seasons: <CalendarIcon className="h-5 w-5" />,
  tournaments: <GamepadIcon className="h-5 w-5" />,
  results: <BoltIcon className="h-5 w-5" />,
  "hall-of-fame": <TrophyIcon className="h-5 w-5" />,
  types: <Square3Stack3DIcon className="h-5 w-5" />,
  imports: <ArchiveBoxIcon className="h-5 w-5" />,
  security: <ShieldCheckIcon className="h-5 w-5" />,
  audit: <DocumentMagnifyingGlassIcon className="h-5 w-5" />,
};

const navigationGroups = [
  {
    name: "General",
    tabs: ["overview"],
  },
  {
    name: "Liga",
    tabs: ["players", "seasons", "tournaments", "results", "hall-of-fame", "types"],
  },
  {
    name: "Sistema",
    tabs: ["imports", "security", "audit"],
  },
];

export function AdminSidebar({ activeTab }: { activeTab: AdminTab }) {
  return (
    <aside className="fixed left-0 top-0 hidden h-screen w-72 flex-col border-r border-white/5 bg-zinc-950 lg:flex">
      <div className="flex h-24 items-center px-8">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20">
            <span className="text-xl font-black text-white">G</span>
          </div>
          <div>
            <h2 className="text-lg font-black tracking-tight text-white leading-none">GLC Sevilla</h2>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-zinc-500">Admin Panel</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-4">
        {navigationGroups.map((group) => (
          <div key={group.name} className="space-y-1">
            <h3 className="px-4 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600">
              {group.name}
            </h3>
            <div className="space-y-1">
              {group.tabs.map((tabId) => {
                const tab = adminTabs.find((t) => t.id === tabId);
                if (!tab) return null;
                const isActive = activeTab === tabId;

                return (
                  <Link
                    key={tabId}
                    href={buildAdminHref({ tab: tabId as AdminTab })}
                    className={`group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition-all ${
                      isActive
                        ? "bg-white text-zinc-950 shadow-xl shadow-white/5"
                        : "text-zinc-500 hover:bg-white/5 hover:text-zinc-200"
                    }`}
                  >
                    <span className={`transition-colors ${isActive ? "text-indigo-600" : "group-hover:text-white"}`}>
                      {iconMap[tabId] || iconMap.overview}
                    </span>
                    {tab.label}
                    {isActive && (
                      <div className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-600" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/5 p-6">
        <div className="rounded-2xl bg-white/5 p-4 border border-white/5">
          <p className="text-[10px] font-bold text-zinc-500 uppercase">Versión</p>
          <p className="text-xs font-bold text-zinc-300">v2.0 Beta · NextJS 16</p>
        </div>
      </div>
    </aside>
  );
}
