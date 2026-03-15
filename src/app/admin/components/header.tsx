import Link from "next/link";
import { logoutAction } from "@/app/admin/actions";
import { adminTabs, buildAdminHref, type AdminTab } from "@/app/admin/data";
import { MessageBanner, MetricCard } from "@/app/admin/components/ui";

type HeaderProps = {
  activeTab: AdminTab;
  currentUser: {
    displayName: string;
    username: string;
    role: string;
  };
  errorMessage: string | null;
  successMessage: string | null;
};

export function AdminHeader({
  activeTab,
  currentUser,
  errorMessage,
  successMessage,
}: HeaderProps) {
  const currentTabName = adminTabs.find(t => t.id === activeTab)?.label || "Admin";

  return (
    <header className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-white">
            {currentTabName}
          </h1>
          <p className="mt-1 text-sm font-bold text-zinc-500 uppercase tracking-widest">
            Gestión de la liga / {currentTabName}
          </p>
        </div>

        <div className="group flex items-center gap-4 rounded-3xl border border-white/5 bg-white/5 p-2 pr-6 transition-all hover:bg-white/10">
          <div className="h-10 w-10 rounded-2xl bg-indigo-600 flex items-center justify-center font-black text-white shadow-lg shadow-indigo-600/20">
            {currentUser.displayName.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <p className="text-sm font-black text-white leading-none">{currentUser.displayName}</p>
            <p className="mt-1 text-[10px] font-bold text-zinc-500 uppercase leading-none">
              {currentUser.role}
            </p>
          </div>
          <form action={logoutAction}>
            <button className="text-[10px] font-black uppercase text-zinc-500 hover:text-rose-400 transition-colors">
              Salir
            </button>
          </form>
        </div>
      </div>

      <div className="space-y-3">
        {errorMessage ? <MessageBanner tone="error" text={errorMessage} /> : null}
        {successMessage ? <MessageBanner tone="success" text={successMessage} /> : null}
      </div>
    </header>
  );
}
