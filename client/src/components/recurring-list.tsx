import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Pencil, Trash2, TrendingUp, TrendingDown, Repeat, Pause, Play } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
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
import type { RecurringTransaction } from "@shared/schema";
import { FREQUENCY_OPTIONS } from "@shared/schema";

interface RecurringListProps {
  recurring: RecurringTransaction[];
  onEdit: (recurring: RecurringTransaction) => void;
}

export function RecurringList({ recurring, onEdit }: RecurringListProps) {
  const { toast } = useToast();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest("DELETE", `/api/recurring/${id}`, undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/recurring"] });
      toast({
        title: "Transação recorrente eliminada",
        description: "A transação recorrente foi removida com sucesso.",
      });
      setDeletingId(null);
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível eliminar a transação recorrente.",
        variant: "destructive",
      });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      apiRequest("PUT", `/api/recurring/${id}`, { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/recurring"] });
      toast({
        title: "Status atualizado",
        description: "A transação recorrente foi atualizada com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar a transação recorrente.",
        variant: "destructive",
      });
    },
  });

  const getFrequencyLabel = (frequency: string) => {
    return FREQUENCY_OPTIONS.find(f => f.value === frequency)?.label || frequency;
  };

  if (recurring.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <Repeat className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p className="text-lg">Nenhuma transação recorrente.</p>
        <p className="text-sm mt-2">
          Adicione transações que se repetem automaticamente.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Descrição</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Frequência</TableHead>
              <TableHead>Próxima Data</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recurring.map((item) => (
              <TableRow 
                key={item.id} 
                className={!item.isActive ? 'opacity-50' : ''}
                data-testid={`row-recurring-${item.id}`}
              >
                <TableCell>
                  <div className="flex items-center gap-2">
                    {item.type === "income" ? (
                      <TrendingUp className="h-4 w-4 text-primary" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-destructive" />
                    )}
                    <span data-testid={`text-recurring-description-${item.id}`}>
                      {item.description}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">{item.category}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    <Repeat className="h-3 w-3 mr-1" />
                    {getFrequencyLabel(item.frequency)}
                  </Badge>
                </TableCell>
                <TableCell>
                  {format(new Date(item.nextDate), "dd/MM/yyyy", { locale: ptBR })}
                </TableCell>
                <TableCell className="text-right font-mono font-semibold">
                  <span
                    className={
                      item.type === "income"
                        ? "text-primary"
                        : "text-destructive"
                    }
                  >
                    {item.type === "income" ? "+" : "-"} R$ 
                    {Number(item.amount).toFixed(2).replace('.', ',')}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge variant={item.isActive ? "default" : "secondary"}>
                    {item.isActive ? "Ativa" : "Pausada"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => 
                        toggleMutation.mutate({ 
                          id: item.id, 
                          isActive: !item.isActive 
                        })
                      }
                      data-testid={`button-toggle-recurring-${item.id}`}
                    >
                      {item.isActive ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(item)}
                      data-testid={`button-edit-recurring-${item.id}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeletingId(item.id)}
                      data-testid={`button-delete-recurring-${item.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!deletingId} onOpenChange={(open) => !open && setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar transação recorrente?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. A transação recorrente será permanentemente eliminada.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingId && deleteMutation.mutate(deletingId)}
              data-testid="button-confirm-delete-recurring"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
