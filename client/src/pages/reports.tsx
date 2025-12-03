import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ReportGenerator } from "@/components/report-generator";
import { ThemeToggle } from "@/components/theme-toggle";
import { Link } from "wouter";
import { format, addMonths, subMonths, addYears, subYears } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { Transaction } from "@shared/schema";

export default function Reports() {
  const [monthDate, setMonthDate] = useState(new Date());
  const [yearDate, setYearDate] = useState(new Date());

  const { data: transactions = [], isLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const handlePrevMonth = () => setMonthDate(subMonths(monthDate, 1));
  const handleNextMonth = () => setMonthDate(addMonths(monthDate, 1));
  const handlePrevYear = () => setYearDate(subYears(yearDate, 1));
  const handleNextYear = () => setYearDate(addYears(yearDate, 1));

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  ← Voltar
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold">Relatórios</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Gere relatórios financeiros em PDF
                </p>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-8">
        <Tabs defaultValue="month" className="space-y-8">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="month" data-testid="tab-report-month">
              Relatório Mensal
            </TabsTrigger>
            <TabsTrigger value="year" data-testid="tab-report-year">
              Relatório Anual
            </TabsTrigger>
          </TabsList>

          {/* Monthly Report Tab */}
          <TabsContent value="month" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">
                {format(monthDate, "MMMM 'de' yyyy", { locale: ptBR })}
              </h2>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handlePrevMonth}
                  data-testid="button-prev-month"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleNextMonth}
                  data-testid="button-next-month"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {isLoading ? (
              <div className="text-center py-12 text-muted-foreground">
                Carregando transações...
              </div>
            ) : (
              <ReportGenerator
                transactions={transactions}
                period="month"
                date={monthDate}
              />
            )}
          </TabsContent>

          {/* Annual Report Tab */}
          <TabsContent value="year" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">
                {format(yearDate, "yyyy", { locale: ptBR })}
              </h2>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handlePrevYear}
                  data-testid="button-prev-year"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleNextYear}
                  data-testid="button-next-year"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {isLoading ? (
              <div className="text-center py-12 text-muted-foreground">
                Carregando transações...
              </div>
            ) : (
              <ReportGenerator
                transactions={transactions}
                period="year"
                date={yearDate}
              />
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
