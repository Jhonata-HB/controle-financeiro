import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Pencil, Trash2, Target, Plus, Minus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { Goal } from "@shared/schema";

interface GoalCardProps {
  goal: Goal;
  onEdit: (goal: Goal) => void;
}

export function GoalCard({ goal, onEdit }: GoalCardProps) {
  const { toast } = useToast();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [depositAmount, setDepositAmount] = useState("");
  const [depositOpen, setDepositOpen] = useState(false);

  const currentAmount = Number(goal.currentAmount);
  const targetAmount = Number(goal.targetAmount);
  const progress = targetAmount > 0 ? (currentAmount / targetAmount) * 100 : 0;
  const remaining = targetAmount - currentAmount;

  const deleteMutation = useMutation({
    mutationFn: () => apiRequest("DELETE", `/api/goals/${goal.id}`, undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      toast({
        title: "Meta eliminada",
        description: "A meta foi removida com sucesso.",
      });
      setDeleteOpen(false);
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível eliminar a meta.",
        variant: "destructive",
      });
    },
  });

  const updateAmountMutation = useMutation({
    mutationFn: (newAmount: number) =>
      apiRequest("PUT", `/api/goals/${goal.id}`, { currentAmount: newAmount }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      toast({
        title: "Meta atualizada",
        description: "O valor foi atualizado com sucesso.",
      });
      setDepositAmount("");
      setDepositOpen(false);
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o valor.",
        variant: "destructive",
      });
    },
  });

  const handleDeposit = (isDeposit: boolean) => {
    const amount = parseFloat(depositAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({
        title: "Valor inválido",
        description: "Digite um valor válido maior que zero.",
        variant: "destructive",
      });
      return;
    }

    const newAmount = isDeposit 
      ? currentAmount + amount 
      : Math.max(0, currentAmount - amount);
    updateAmountMutation.mutate(newAmount);
  };

  return (
    <>
      <Card className="hover-elevate">
        <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg" data-testid={`text-goal-name-${goal.id}`}>
              {goal.name}
            </CardTitle>
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(goal)}
              data-testid={`button-edit-goal-${goal.id}`}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDeleteOpen(true)}
              data-testid={`button-delete-goal-${goal.id}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Progresso</span>
              <span className="font-medium">{progress.toFixed(0)}%</span>
            </div>
            <Progress value={Math.min(progress, 100)} className="h-2" />
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Atual</p>
              <p className="text-xl font-bold font-mono text-primary" data-testid={`text-goal-current-${goal.id}`}>
                R$ {currentAmount.toFixed(2).replace('.', ',')}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Meta</p>
              <p className="text-xl font-bold font-mono" data-testid={`text-goal-target-${goal.id}`}>
                R$ {targetAmount.toFixed(2).replace('.', ',')}
              </p>
            </div>
          </div>

          {remaining > 0 && (
            <p className="text-sm text-muted-foreground">
              Faltam <span className="font-semibold text-foreground">R$ {remaining.toFixed(2).replace('.', ',')}</span> para atingir a meta
            </p>
          )}

          {goal.deadline && (
            <p className="text-sm text-muted-foreground">
              Prazo: {format(new Date(goal.deadline), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
            </p>
          )}

          <Popover open={depositOpen} onOpenChange={setDepositOpen}>
            <PopoverTrigger asChild>
              <Button className="w-full" data-testid={`button-deposit-goal-${goal.id}`}>
                Depositar / Retirar
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64">
              <div className="space-y-4">
                <h4 className="font-medium">Atualizar valor</h4>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Valor"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  data-testid="input-deposit-amount"
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={() => handleDeposit(true)}
                    disabled={updateAmountMutation.isPending}
                    data-testid="button-confirm-deposit"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Depositar
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => handleDeposit(false)}
                    disabled={updateAmountMutation.isPending}
                    data-testid="button-confirm-withdraw"
                  >
                    <Minus className="h-4 w-4 mr-1" />
                    Retirar
                  </Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </CardContent>
      </Card>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar meta?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. A meta "{goal.name}" será permanentemente eliminada.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteMutation.mutate()}
              data-testid="button-confirm-delete-goal"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
