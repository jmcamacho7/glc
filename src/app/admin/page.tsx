import type { ComponentProps } from "react";
import { AdminHeader } from "@/app/admin/components/header";
import { DatabaseUnavailableView, LoginView } from "@/app/admin/components/states";
import {
  AuditTab,
  CatalogTab,
  HallOfFameTab,
  ImportsTab,
  OverviewTab,
  PlayersTab,
  ResultsTab,
  SeasonsTab,
  SecurityTab,
  TournamentsTab,
  TypesTab,
} from "@/app/admin/components/tabs";
import { loadAdminPageData, type AdminSearchParams } from "@/app/admin/data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { AdminSidebar } from "@/app/admin/components/sidebar";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<AdminSearchParams>;
}) {
  const pageData = await loadAdminPageData(await searchParams);

  if (!pageData.dbAvailable) {
    return (
      <DatabaseUnavailableView
        errorMessage={pageData.errorMessage}
        successMessage={pageData.successMessage}
      />
    );
  }

  if (!pageData.currentUser) {
    return (
      <LoginView
        adminUsersCount={pageData.adminUsersCount}
        errorMessage={pageData.errorMessage}
        successMessage={pageData.successMessage}
      />
    );
  }

  const { activeTab, currentUser, errorMessage, successMessage, metrics, tabData } = pageData;
  const overviewData = tabData as ComponentProps<typeof OverviewTab>;
  const catalogData = tabData as ComponentProps<typeof CatalogTab>;
  const playersData = tabData as Omit<ComponentProps<typeof PlayersTab>, "page">;
  const seasonsData = tabData as Omit<ComponentProps<typeof SeasonsTab>, "page">;
  const tournamentsData = tabData as Omit<ComponentProps<typeof TournamentsTab>, "page">;
  const resultsData = tabData as Omit<ComponentProps<typeof ResultsTab>, "page">;
  const hofData = tabData as Omit<ComponentProps<typeof HallOfFameTab>, "page">;
  const typesData = tabData as Omit<ComponentProps<typeof TypesTab>, "page">;
  const importsData = tabData as ComponentProps<typeof ImportsTab>;
  const securityData = tabData as Omit<ComponentProps<typeof SecurityTab>, "page">;
  const auditData = tabData as Omit<ComponentProps<typeof AuditTab>, "page">;

  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans selection:bg-indigo-500/30">
      <AdminSidebar activeTab={activeTab} />
      
      <div className="lg:pl-72 flex flex-col min-h-screen">
        <main className="flex-1 px-4 py-8 sm:px-8 lg:px-12 max-w-[1600px] mx-auto w-full flex flex-col gap-10">
          <AdminHeader
            activeTab={activeTab}
            currentUser={{
              displayName: currentUser.displayName,
              username: currentUser.username,
              role: currentUser.role,
            }}
            errorMessage={errorMessage}
            successMessage={successMessage}
          />

          <div className="flex-1">
            {activeTab === "overview" && (
              <OverviewTab
                players={overviewData.players}
                tournaments={overviewData.tournaments}
                activeSeason={overviewData.activeSeason}
                metrics={metrics}
              />
            )}

            {activeTab === "catalog" && (
              <CatalogTab
                players={catalogData.players}
                deckTypes={catalogData.deckTypes}
                seasons={catalogData.seasons}
              />
            )}

            {activeTab === "players" && (
              <PlayersTab
                players={playersData.players}
                page={pageData.page}
                totalPages={playersData.totalPages}
                selectedPlayer={playersData.selectedPlayer}
                selectedPlayerId={playersData.selectedPlayerId}
              />
            )}

            {activeTab === "seasons" && (
              <SeasonsTab
                seasons={seasonsData.seasons}
                page={pageData.page}
                totalPages={seasonsData.totalPages}
                selectedSeason={seasonsData.selectedSeason}
                selectedSeasonId={seasonsData.selectedSeasonId}
              />
            )}

            {activeTab === "tournaments" && (
              <TournamentsTab
                tournaments={tournamentsData.tournaments}
                seasons={tournamentsData.seasons}
                page={pageData.page}
                totalPages={tournamentsData.totalPages}
                selectedTournament={tournamentsData.selectedTournament}
                selectedSeasonId={tournamentsData.selectedSeasonId}
              />
            )}

            {activeTab === "results" && (
              <ResultsTab
                results={resultsData.results}
                page={pageData.page}
                totalPages={resultsData.totalPages}
                players={resultsData.players}
                tournaments={resultsData.tournaments}
                deckTypes={resultsData.deckTypes}
                selectedResult={resultsData.selectedResult}
                filters={resultsData.filters}
              />
            )}

            {activeTab === "hall-of-fame" && (
              <HallOfFameTab
                hallOfFame={hofData.hallOfFame}
                players={hofData.players}
                deckTypes={hofData.deckTypes}
                seasons={hofData.seasons}
                page={pageData.page}
                totalPages={hofData.totalPages}
                selectedHof={hofData.selectedHof}
                filters={hofData.filters}
              />
            )}

            {activeTab === "types" && (
              <TypesTab
                deckTypes={typesData.deckTypes}
                page={pageData.page}
                totalPages={typesData.totalPages}
                selectedDeckType={typesData.selectedDeckType}
                selectedDeckTypeId={typesData.selectedDeckTypeId}
              />
            )}

            {activeTab === "imports" && <ImportsTab seasons={importsData.seasons} />}

            {activeTab === "security" && (
              <SecurityTab
                currentUser={{
                  displayName: currentUser.displayName,
                  username: currentUser.username,
                  role: currentUser.role,
                }}
                adminUsers={securityData.adminUsers}
                page={pageData.page}
                totalPages={securityData.totalPages}
                selectedAdminUser={securityData.selectedAdminUser}
              />
            )}

            {activeTab === "audit" && (
              <AuditTab logs={auditData.logs} page={pageData.page} totalPages={auditData.totalPages} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
