import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Wallet, TrendingUp, TrendingDown, Target, PiggyBank, Repeat, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/theme-toggle";
import { StatCard } from "@/components/stat-card";
import { TransactionForm } from "@/components/transaction-form";
import { TransactionList } from "@/components/transaction-list";
import { ExpenseChart } from "@/components/expense-chart";
import { FilterBar, getFilteredDateRange, type FilterPeriod } from "@/components/filter-bar";
import { GoalCard } from "@/components/goal-card";
import { GoalForm } from "@/components/goal-form";
import { BudgetCard } from "@/components/budget-card";
import { BudgetForm } from "@/components/budget-form";
import { RecurringList } from "@/components/recurring-list";
import { RecurringForm } from "@/components/recurring-form";
import type { Transaction, Goal, Budget, RecurringTransaction } from "@shared/schema";

export default function Dashboard() {
  const [transactionFormOpen, setTransactionFormOpen] = useState(false);
  const [goalFormOpen, setGoalFormOpen] = useState(false);
  const [budgetFormOpen, setBudgetFormOpen] = useState(false);
  const [recurringFormOpen, setRecurringFormOpen] = useState(false);
  
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [editingRecurring, setEditingRecurring] = useState<RecurringTransaction | null>(null);
  
  const [filterPeriod, setFilterPeriod] = useState<FilterPeriod>("month");

  const { data: transactions = [], isLoading: isLoadingTransactions } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const { data: goals = [], isLoading: isLoadingGoals } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const { data: budgets = [], isLoading: isLoadingBudgets } = useQuery<Budget[]>({
    queryKey: ["/api/budgets"],
  });

  const { data: recurring = [], isLoading: isLoadingRecurring } = useQuery<RecurringTransaction[]>({
    queryKey: ["/api/recurring"],
  });

  const filterDate = getFilteredDateRange(filterPeriod);
  const filteredTransactions = filterDate
    ? transactions.filter((t) => new Date(t.date) >= filterDate)
    : transactions;

  const totalIncome = filteredTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpenses = filteredTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const balance = totalIncome - totalExpenses;

  // Calculate total savings progress
  const totalSavingsTarget = goals.reduce((sum, g) => sum + Number(g.targetAmount), 0);
  const totalSavingsCurrent = goals.reduce((sum, g) => sum + Number(g.currentAmount), 0);

  const existingBudgetCategories = budgets.map(b => b.category);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Finanças Pessoais</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Gerencie suas receitas, despesas e metas
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/reports">
                <Button variant="outline" size="sm" className="flex items-center gap-2" data-testid="button-reports">
                  <FileText className="h-4 w-4" />
                  <span className="hidden sm:inline">Relatórios</span>
                </Button>
              </Link>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <Tabs defaultValue="dashboard" className="space-y-8">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-flex">
            <TabsTrigger value="dashboard" className="flex items-center gap-2" data-testid="tab-dashboard">
              <Wallet className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="goals" className="flex items-center gap-2" data-testid="tab-goals">
              <Target className="h-4 w-4" />
              <span className="hidden sm:inline">Metas</span>
            </TabsTrigger>
            <TabsTrigger value="budgets" className="flex items-center gap-2" data-testid="tab-budgets">
              <PiggyBank className="h-4 w-4" />
              <span className="hidden sm:inline">Orçamentos</span>
            </TabsTrigger>
            <TabsTrigger value="recurring" className="flex items-center gap-2" data-testid="tab-recurring">
              <Repeat className="h-4 w-4" />
              <span className="hidden sm:inline">Recorrentes</span>
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-8">
            {isLoadingTransactions ? (
              <div className="grid gap-6 md:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-32" />
                ))}
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-3">
                <StatCard
                  title="Saldo Atual"
                  value={`R$ ${balance.toFixed(2).replace('.', ',')}`}
                  icon={Wallet}
                  iconColor={balance >= 0 ? "text-primary" : "text-destructive"}
                  testId="text-balance"
                />
                <StatCard
                  title="Total de Receitas"
                  value={`R$ ${totalIncome.toFixed(2).replace('.', ',')}`}
                  icon={TrendingUp}
                  iconColor="text-primary"
                  testId="text-income"
                />
                <StatCard
                  title="Total de Despesas"
                  value={`R$ ${totalExpenses.toFixed(2).replace('.', ',')}`}
                  icon={TrendingDown}
                  iconColor="text-destructive"
                  testId="text-expenses"
                />
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
              {isLoadingTransactions ? (
                <>
                  <Skeleton className="h-96" />
                  <Skeleton className="h-96" />
                </>
              ) : (
                <>
                  <ExpenseChart transactions={filteredTransactions} />
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xl font-semibold">Filtrar por Período</h2>
                    </div>
                    <FilterBar
                      activePeriod={filterPeriod}
                      onPeriodChange={setFilterPeriod}
                    />
                    
                    {/* Quick Goals Summary */}
                    {goals.length > 0 && (
                      <div className="mt-6 p-4 rounded-lg bg-card border">
                        <h3 className="font-semibold mb-2 flex items-center gap-2">
                          <Target className="h-4 w-4 text-primary" />
                          Resumo de Metas
                        </h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Poupado</p>
                            <p className="text-lg font-bold font-mono text-primary">
                              R$ {totalSavingsCurrent.toFixed(2).replace('.', ',')}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Objetivo Total</p>
                            <p className="text-lg font-bold font-mono">
                              R$ {totalSavingsTarget.toFixed(2).replace('.', ',')}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <h2 className="text-xl font-semibold">
                  Todas as Transações
                  {filteredTransactions.length > 0 && (
                    <span className="ml-2 text-sm text-muted-foreground font-normal">
                      ({filteredTransactions.length})
                    </span>
                  )}
                </h2>
                <Button onClick={() => setTransactionFormOpen(true)} data-testid="button-add-transaction">
                  <Plus className="mr-2 h-4 w-4" />
                  Nova Transação
                </Button>
              </div>

              {isLoadingTransactions ? (
                <div className="space-y-2">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16" />
                  ))}
                </div>
              ) : (
                <TransactionList transactions={filteredTransactions} />
              )}
            </div>
          </TabsContent>

          {/* Goals Tab */}
          <TabsContent value="goals" className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h2 className="text-2xl font-bold">Metas de Poupança</h2>
                <p className="text-muted-foreground mt-1">
                  Defina objetivos financeiros e acompanhe seu progresso
                </p>
              </div>
              <Button onClick={() => { setEditingGoal(null); setGoalFormOpen(true); }} data-testid="button-add-goal">
                <Plus className="mr-2 h-4 w-4" />
                Nova Meta
              </Button>
            </div>

            {isLoadingGoals ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-64" />
                ))}
              </div>
            ) : goals.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg">Nenhuma meta definida.</p>
                <p className="text-sm mt-2">
                  Crie uma meta para começar a poupar para seus objetivos.
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {goals.map((goal) => (
                  <GoalCard 
                    key={goal.id} 
                    goal={goal} 
                    onEdit={(g) => { setEditingGoal(g); setGoalFormOpen(true); }}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Budgets Tab */}
          <TabsContent value="budgets" className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h2 className="text-2xl font-bold">Orçamentos por Categoria</h2>
                <p className="text-muted-foreground mt-1">
                  Defina limites mensais de gastos e receba alertas
                </p>
              </div>
              <Button onClick={() => { setEditingBudget(null); setBudgetFormOpen(true); }} data-testid="button-add-budget">
                <Plus className="mr-2 h-4 w-4" />
                Novo Orçamento
              </Button>
            </div>

            {isLoadingBudgets ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-48" />
                ))}
              </div>
            ) : budgets.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <PiggyBank className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg">Nenhum orçamento definido.</p>
                <p className="text-sm mt-2">
                  Crie orçamentos para controlar seus gastos por categoria.
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {budgets.map((budget) => (
                  <BudgetCard 
                    key={budget.id} 
                    budget={budget} 
                    transactions={transactions}
                    onEdit={(b) => { setEditingBudget(b); setBudgetFormOpen(true); }}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Recurring Tab */}
          <TabsContent value="recurring" className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h2 className="text-2xl font-bold">Transações Recorrentes</h2>
                <p className="text-muted-foreground mt-1">
                  Gerencie transações automáticas como salário e contas fixas
                </p>
              </div>
              <Button onClick={() => { setEditingRecurring(null); setRecurringFormOpen(true); }} data-testid="button-add-recurring">
                <Plus className="mr-2 h-4 w-4" />
                Nova Recorrente
              </Button>
            </div>

            {isLoadingRecurring ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16" />
                ))}
              </div>
            ) : (
              <RecurringList 
                recurring={recurring}
                onEdit={(r) => { setEditingRecurring(r); setRecurringFormOpen(true); }}
              />
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Forms */}
      <TransactionForm open={transactionFormOpen} onOpenChange={setTransactionFormOpen} />
      
      <GoalForm 
        open={goalFormOpen} 
        onOpenChange={(open) => { setGoalFormOpen(open); if (!open) setEditingGoal(null); }}
        goal={editingGoal}
      />
      
      <BudgetForm 
        open={budgetFormOpen} 
        onOpenChange={(open) => { setBudgetFormOpen(open); if (!open) setEditingBudget(null); }}
        budget={editingBudget}
        existingCategories={existingBudgetCategories}
      />
      
      <RecurringForm 
        open={recurringFormOpen} 
        onOpenChange={(open) => { setRecurringFormOpen(open); if (!open) setEditingRecurring(null); }}
        recurring={editingRecurring}
      />
    </div>
  );
}
