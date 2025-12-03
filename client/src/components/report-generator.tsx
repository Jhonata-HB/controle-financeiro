import { useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format, startOfMonth, endOfMonth, startOfYear, endOfYear } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { Transaction } from "@shared/schema";

interface ReportGeneratorProps {
  transactions: Transaction[];
  period: "month" | "year";
  date?: Date;
}

export function ReportGenerator({ transactions, period, date = new Date() }: ReportGeneratorProps) {
  const reportRef = useRef<HTMLDivElement>(null);

  // Filter transactions by period
  const getFilteredTransactions = () => {
    if (period === "month") {
      const start = startOfMonth(date);
      const end = endOfMonth(date);
      return transactions.filter((t) => {
        const tDate = new Date(t.date);
        return tDate >= start && tDate <= end;
      });
    } else {
      const start = startOfYear(date);
      const end = endOfYear(date);
      return transactions.filter((t) => {
        const tDate = new Date(t.date);
        return tDate >= start && tDate <= end;
      });
    }
  };

  const filteredTransactions = getFilteredTransactions();

  // Calculate totals
  const totalIncome = filteredTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpenses = filteredTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  // Calculate by category
  const expensesByCategory = filteredTransactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => {
      const cat = t.category;
      acc[cat] = (acc[cat] || 0) + Number(t.amount);
      return acc;
    }, {} as Record<string, number>);

  const generatePDF = async () => {
    if (!reportRef.current) return;

    try {
      const canvas = await html2canvas(reportRef.current, {
        backgroundColor: "#ffffff",
        scale: 2,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const fileName = period === "month" 
        ? `relatorio-${format(date, "MMMM-yyyy", { locale: ptBR })}.pdf`
        : `relatorio-${format(date, "yyyy", { locale: ptBR })}.pdf`;

      pdf.save(fileName);
    } catch (error) {
      console.error("Erro ao gerar PDF:", error);
    }
  };

  const reportTitle = period === "month"
    ? format(date, "MMMM 'de' yyyy", { locale: ptBR })
    : format(date, "yyyy", { locale: ptBR });

  return (
    <div className="space-y-4">
      <div
        ref={reportRef}
        className="bg-white p-12 rounded-lg space-y-8"
      >
        {/* Header */}
        <div className="border-b pb-8">
          <h1 className="text-3xl font-bold text-black">Relatório Financeiro</h1>
          <p className="text-gray-600 mt-2">
            {period === "month" ? "Relatório Mensal" : "Relatório Anual"} - {reportTitle}
          </p>
          <p className="text-sm text-gray-500 mt-4">
            Data de geração: {format(new Date(), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}
          </p>
        </div>

        {/* Summary Section */}
        <div className="grid grid-cols-3 gap-6">
          <div className="border rounded-lg p-6">
            <p className="text-gray-600 text-sm font-medium">Total de Receitas</p>
            <p className="text-2xl font-bold text-green-600 mt-2">
              R$ {totalIncome.toFixed(2).replace(".", ",")}
            </p>
          </div>
          <div className="border rounded-lg p-6">
            <p className="text-gray-600 text-sm font-medium">Total de Despesas</p>
            <p className="text-2xl font-bold text-red-600 mt-2">
              R$ {totalExpenses.toFixed(2).replace(".", ",")}
            </p>
          </div>
          <div className="border rounded-lg p-6">
            <p className="text-gray-600 text-sm font-medium">Saldo</p>
            <p className={`text-2xl font-bold mt-2 ${(totalIncome - totalExpenses) >= 0 ? "text-green-600" : "text-red-600"}`}>
              R$ {(totalIncome - totalExpenses).toFixed(2).replace(".", ",")}
            </p>
          </div>
        </div>

        {/* Expenses by Category */}
        {Object.keys(expensesByCategory).length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-black mb-4">Despesas por Categoria</h2>
            <div className="space-y-3">
              {Object.entries(expensesByCategory)
                .sort(([, a], [, b]) => b - a)
                .map(([category, amount]) => (
                  <div key={category} className="flex justify-between items-center border-b pb-3">
                    <span className="text-gray-700 font-medium">{category}</span>
                    <span className="text-gray-900 font-semibold">
                      R$ {amount.toFixed(2).replace(".", ",")}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Transactions List */}
        {filteredTransactions.length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-black mb-4">
              Transações ({filteredTransactions.length})
            </h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-2 font-bold text-gray-800">Data</th>
                  <th className="text-left py-3 px-2 font-bold text-gray-800">Descrição</th>
                  <th className="text-left py-3 px-2 font-bold text-gray-800">Categoria</th>
                  <th className="text-right py-3 px-2 font-bold text-gray-800">Valor</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .map((transaction) => (
                    <tr key={transaction.id} className="border-b">
                      <td className="py-3 px-2 text-gray-700">
                        {format(new Date(transaction.date), "dd/MM/yyyy")}
                      </td>
                      <td className="py-3 px-2 text-gray-700">{transaction.description}</td>
                      <td className="py-3 px-2 text-gray-700">{transaction.category}</td>
                      <td className={`py-3 px-2 text-right font-semibold ${
                        transaction.type === "income" ? "text-green-600" : "text-red-600"
                      }`}>
                        {transaction.type === "income" ? "+" : "-"} R$ {Number(transaction.amount).toFixed(2).replace(".", ",")}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer */}
        <div className="border-t pt-8 text-center text-gray-500 text-xs">
          <p>Relatório gerado automaticamente</p>
          <p>Finanças Pessoais - Sistema de Gestão</p>
        </div>
      </div>

      <Button
        onClick={generatePDF}
        className="w-full"
        data-testid="button-download-report"
      >
        <Download className="h-4 w-4 mr-2" />
        Exportar PDF
      </Button>
    </div>
  );
}
