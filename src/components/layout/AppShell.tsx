"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { PageHeaderProvider } from "@/contexts/PageHeaderContext";

const PATH_TITLES: Record<string, string> = {
  "/dashboard": "Visão Geral",
  "/dashboard/leads": "Pipeline",
  "/dashboard/leads/novo": "Novo Lead",
  "/dashboard/financeiro": "Financeiro",
  "/dashboard/agenda": "Agenda",
  "/dashboard/configuracoes": "Configurações",
  "/dashboard/configuracoes/sdr": "Configurações › SDR IA",
};

function titleForPath(path: string): string {
  if (PATH_TITLES[path]) return PATH_TITLES[path];
  if (/^\/dashboard\/leads\/[^/]+$/.test(path)) return "Lead";
  return "";
}

export interface AppShellProps {
  title?: string;
  children: React.ReactNode;
  headerActions?: React.ReactNode;
  tenantId?: string;
}

export function AppShell({ title, children, headerActions, tenantId }: AppShellProps) {
  const pathname = usePathname() ?? "";
  const resolvedTitle = title ?? titleForPath(pathname);
  const [branding, setBranding] = useState<{ name: string; logoUrl: string | null; primaryColor: string | null } | null>(null);

  useEffect(() => {
    if (tenantId) {
      import("@/server/actions/tenant")
        .then(({ getTenantBranding }) => getTenantBranding(tenantId).then(setBranding))
        .catch((err) => {
          console.error("[AppShell] Erro ao carregar branding:", err);
          setBranding({ name: "CRM", logoUrl: null, primaryColor: null });
        });
    }
  }, [tenantId]);

  return (
    <div
      className={clsx(
        "flex min-h-screen",
        "bg-neutral-100 dark:bg-neutral-950"
      )}
    >
      {/* Sidebar */}
      <Sidebar
        currentPath={pathname}
        logoUrl={branding?.logoUrl}
        primaryColor={branding?.primaryColor}
        appName={branding?.name}
      />

      {/* Main Content */}
      <PageHeaderProvider>
        <div className="flex flex-1 flex-col min-w-0">
          <Header title={resolvedTitle}>{headerActions}</Header>
          <main
            className={clsx(
              "flex-1 overflow-auto",
              "p-4 lg:p-6",
              "animate-fade-in"
            )}
          >
            {children}
          </main>
        </div>
      </PageHeaderProvider>
    </div>
  );
}
