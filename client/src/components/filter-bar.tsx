import { Button } from "@/components/ui/button";
import { startOfMonth, startOfYear, subMonths } from "date-fns";

export type FilterPeriod = "all" | "month" | "quarter" | "year";

interface FilterBarProps {
  activePeriod: FilterPeriod;
  onPeriodChange: (period: FilterPeriod) => void;
}

export function FilterBar({ activePeriod, onPeriodChange }: FilterBarProps) {
  const periods: { value: FilterPeriod; label: string }[] = [
    { value: "month", label: "Este Mês" },
    { value: "quarter", label: "Últimos 3 Meses" },
    { value: "year", label: "Este Ano" },
    { value: "all", label: "Tudo" },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {periods.map((period) => (
        <Button
          key={period.value}
          variant={activePeriod === period.value ? "default" : "outline"}
          size="sm"
          onClick={() => onPeriodChange(period.value)}
          data-testid={`button-filter-${period.value}`}
        >
          {period.label}
        </Button>
      ))}
    </div>
  );
}

export function getFilteredDateRange(period: FilterPeriod): Date | null {
  const now = new Date();
  
  switch (period) {
    case "month":
      return startOfMonth(now);
    case "quarter":
      return subMonths(now, 3);
    case "year":
      return startOfYear(now);
    case "all":
    default:
      return null;
  }
}
