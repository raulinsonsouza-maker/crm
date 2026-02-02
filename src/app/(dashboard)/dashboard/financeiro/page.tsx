import { getDashboardContext } from "@/lib/dashboard-context";
import {
  getFinanceKpis,
  listTransactions,
  listCategories,
  ensureDefaultCategories,
  getCashFlowData,
  getCategoryBreakdown,
  syncExistingSales,
} from "@/server/actions/finance";
import { FinancePageContent } from "@/components/features/FinancePageContent";

export default async function FinanceiroPage() {
  const { tenantId } = await getDashboardContext();

  // Em paralelo: setup inicial + dados principais (reduz tempo de carregamento)
  const [_, __, kpis, transactions, categories, cashFlow, categoryBreakdown] = await Promise.all([
    ensureDefaultCategories(tenantId),
    syncExistingSales(tenantId),
    getFinanceKpis(tenantId, 30),
    listTransactions(tenantId),
    listCategories(tenantId),
    getCashFlowData(tenantId, 30),
    getCategoryBreakdown(tenantId, 30),
  ]);

  return (
    <FinancePageContent
      tenantId={tenantId}
      kpis={kpis}
      transactions={transactions.map((tx) => ({
        ...tx,
        date: tx.date.toISOString(),
        categoryId: tx.categoryId,
        notes: tx.notes,
      }))}
      categories={categories.map((c) => ({
        id: c.id,
        name: c.name,
        type: c.type as "INCOME" | "EXPENSE",
        color: c.color,
      }))}
      cashFlowData={cashFlow}
      categoryBreakdown={categoryBreakdown}
    />
  );
}
