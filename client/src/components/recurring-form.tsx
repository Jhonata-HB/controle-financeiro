import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  insertRecurringTransactionSchema,
  type InsertRecurringTransaction,
  type RecurringTransaction,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  FREQUENCY_OPTIONS,
} from "@shared/schema";

interface RecurringFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recurring?: RecurringTransaction | null;
}

export function RecurringForm({ open, onOpenChange, recurring }: RecurringFormProps) {
  const { toast } = useToast();
  const [transactionType, setTransactionType] = useState<"income" | "expense">(
    recurring?.type as "income" | "expense" || "expense"
  );
  const [customCategory, setCustomCategory] = useState(false);

  const form = useForm<InsertRecurringTransaction>({
    resolver: zodResolver(insertRecurringTransactionSchema),
    defaultValues: {
      description: "",
      amount: "" as unknown as number,
      category: "",
      type: "expense",
      frequency: "monthly",
      nextDate: new Date(),
      isActive: true,
    },
  });

  useEffect(() => {
    if (recurring) {
      form.reset({
        description: recurring.description,
        amount: Number(recurring.amount),
        category: recurring.category,
        type: recurring.type as "income" | "expense",
        frequency: recurring.frequency as "daily" | "weekly" | "monthly" | "yearly",
        nextDate: new Date(recurring.nextDate),
        isActive: recurring.isActive,
      });
      setTransactionType(recurring.type as "income" | "expense");
    } else {
      form.reset({
        description: "",
        amount: "" as unknown as number,
        category: "",
        type: "expense",
        frequency: "monthly",
        nextDate: new Date(),
        isActive: true,
      });
      setTransactionType("expense");
    }
  }, [recurring, form]);

  const createMutation = useMutation({
    mutationFn: (data: InsertRecurringTransaction) =>
      apiRequest("POST", "/api/recurring", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/recurring"] });
      toast({
        title: "Transação recorrente criada",
        description: "A transação recorrente foi criada com sucesso.",
      });
      onOpenChange(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível criar a transação recorrente.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: InsertRecurringTransaction) =>
      apiRequest("PUT", `/api/recurring/${recurring?.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/recurring"] });
      toast({
        title: "Transação recorrente atualizada",
        description: "A transação recorrente foi atualizada com sucesso.",
      });
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar a transação recorrente.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertRecurringTransaction) => {
    if (recurring) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const categories =
    transactionType === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {recurring ? "Editar Transação Recorrente" : "Nova Transação Recorrente"}
          </DialogTitle>
          <DialogDescription>
            {recurring
              ? "Atualize os detalhes da transação recorrente."
              : "Adicione uma transação que se repete automaticamente."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value);
                      setTransactionType(value as "income" | "expense");
                      form.setValue("category", "");
                    }}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger data-testid="select-recurring-type">
                        <SelectValue placeholder="Selecione o tipo" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="income">Receita</SelectItem>
                      <SelectItem value="expense">Despesa</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ex: Salário mensal"
                      {...field}
                      data-testid="input-recurring-description"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Valor</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value))}
                      data-testid="input-recurring-amount"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Categoria</FormLabel>
                  {!customCategory ? (
                    <>
                      <Select
                        onValueChange={(value) => {
                          if (value === "__custom__") {
                            setCustomCategory(true);
                            field.onChange("");
                          } else {
                            field.onChange(value);
                          }
                        }}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger data-testid="select-recurring-category">
                            <SelectValue placeholder="Selecione uma categoria" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories.map((cat) => (
                            <SelectItem key={cat} value={cat}>
                              {cat}
                            </SelectItem>
                          ))}
                          <SelectItem value="__custom__" data-testid="option-recurring-category-custom">
                            Outra (especifique)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </>
                  ) : (
                    <>
                      <FormControl>
                        <Input
                          placeholder="Digite a categoria"
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                          data-testid="input-custom-recurring-category"
                        />
                      </FormControl>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="mt-2"
                        onClick={() => {
                          setCustomCategory(false);
                          field.onChange("");
                        }}
                        data-testid="button-back-to-recurring-categories"
                      >
                        Voltar para categorias padrão
                      </Button>
                      <FormMessage />
                    </>
                  )}
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="frequency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Frequência</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-recurring-frequency">
                        <SelectValue placeholder="Selecione a frequência" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {FREQUENCY_OPTIONS.map((freq) => (
                        <SelectItem key={freq.value} value={freq.value}>
                          {freq.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="nextDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Próxima Data</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className="w-full justify-start text-left font-normal"
                          data-testid="button-recurring-date"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {field.value ? (
                            format(field.value, "dd/MM/yyyy")
                          ) : (
                            <span>Selecione uma data</span>
                          )}
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="flex-1"
                data-testid="button-cancel-recurring"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={createMutation.isPending || updateMutation.isPending}
                data-testid="button-save-recurring"
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "Salvando..."
                  : recurring
                  ? "Atualizar"
                  : "Criar"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
