import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Pencil, Trash2, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Budget, Transaction } from "@shared/schema";

interface BudgetCardProps {
  budget: Budget;
  transactions: Transaction[];
  onEdit: (budget: Budget) => void;
}

export function BudgetCard({ budget, transactions, onEdit }: BudgetCardProps) {
  const { toast } = useToast();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const monthlyLimit = Number(budget.monthlyLimit);
  
  // Calculate current month's spending for this category
  const now = new Date();
  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  
  const spent = transactions
    .filter(t => 
      t.type === "expense" && 
      t.category === budget.category &&
      new Date(t.date) >= firstDayOfMonth
    )
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const progress = monthlyLimit > 0 ? (spent / monthlyLimit) * 100 : 0;
  const remaining = monthlyLimit - spent;
  const isOverBudget = remaining < 0;
  const isNearLimit = progress >= 80 && progress < 100;

  const deleteMutation = useMutation({
    mutationFn: () => apiRequest("DELETE", `/api/budgets/${budget.id}`, undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/budgets"] });
      toast({
        title: "Orçamento eliminado",
        description: "O orçamento foi removido com sucesso.",
      });
      setDeleteOpen(false);
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível eliminar o orçamento.",
        variant: "destructive",
      });
    },
  });

  return (
    <>
      <Card className={`hover-elevate ${isOverBudget ? 'border-destructive' : isNearLimit ? 'border-yellow-500' : ''}`}>
        <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
          <div className="flex items-center gap-2">
            <CardTitle className="text-lg" data-testid={`text-budget-category-${budget.id}`}>
              {budget.category}
            </CardTitle>
            {isOverBudget && (
              <Badge variant="destructive" className="flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" />
                Limite excedido
              </Badge>
            )}
            {isNearLimit && !isOverBudget && (
              <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                Próximo do limite
              </Badge>
            )}
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(budget)}
              data-testid={`button-edit-budget-${budget.id}`}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDeleteOpen(true)}
              data-testid={`button-delete-budget-${budget.id}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Uso do orçamento</span>
              <span className={`font-medium ${isOverBudget ? 'text-destructive' : ''}`}>
                {progress.toFixed(0)}%
              </span>
            </div>
            <Progress 
              value={Math.min(progress, 100)} 
              className={`h-2 ${isOverBudget ? '[&>div]:bg-destructive' : isNearLimit ? '[&>div]:bg-yellow-500' : ''}`}
            />
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Gasto este mês</p>
              <p className={`text-xl font-bold font-mono ${isOverBudget ? 'text-destructive' : ''}`} 
                 data-testid={`text-budget-spent-${budget.id}`}>
                R$ {spent.toFixed(2).replace('.', ',')}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Limite mensal</p>
              <p className="text-xl font-bold font-mono" data-testid={`text-budget-limit-${budget.id}`}>
                R$ {monthlyLimit.toFixed(2).replace('.', ',')}
              </p>
            </div>
          </div>

          <p className={`text-sm ${isOverBudget ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>
            {isOverBudget ? (
              <>Excedeu o limite em <span className="font-semibold">R$ {Math.abs(remaining).toFixed(2).replace('.', ',')}</span></>
            ) : (
              <>Restam <span className="font-semibold text-foreground">R$ {remaining.toFixed(2).replace('.', ',')}</span> disponíveis</>
            )}
          </p>
        </CardContent>
      </Card>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar orçamento?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. O orçamento para "{budget.category}" será permanentemente eliminado.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteMutation.mutate()}
              data-testid="button-confirm-delete-budget"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
