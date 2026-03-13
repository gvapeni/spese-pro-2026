import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarIcon, Pencil } from "lucide-react";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import { z } from "zod";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUpdateExpense } from "@/hooks/use-expenses";
import { expenseSchema, CATEGORIES } from "@/lib/types";
import type { Expense } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

const formSchema = expenseSchema.omit({ id: true, data: true }).extend({
  data: z.date({ required_error: "Seleziona una data" }),
});

type FormValues = z.infer<typeof formSchema>;

interface Props {
  expense: Expense;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditExpenseDialog({ expense, open, onOpenChange }: Props) {
  const { toast } = useToast();
  const updateExpense = useUpdateExpense();
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      data: new Date(expense.data),
      descrizione: expense.descrizione,
      categoria: expense.categoria,
      importo: expense.importo,
    },
  });

  // Re-populate form whenever the dialog opens with this expense
  useEffect(() => {
    if (open) {
      form.reset({
        data: new Date(expense.data),
        descrizione: expense.descrizione,
        categoria: expense.categoria,
        importo: expense.importo,
      });
    }
  }, [open, expense]);

  function onSubmit(values: FormValues) {
    updateExpense.mutate(
      { ...values, data: values.data.getTime(), id: expense.id },
      {
        onSuccess: () => {
          toast({
            title: "Spesa aggiornata",
            description: "Il movimento è stato modificato correttamente.",
          });
          onOpenChange(false);
        },
        onError: () => {
          toast({
            title: "Errore",
            description: "Impossibile salvare le modifiche.",
            variant: "destructive",
          });
        },
      }
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[560px] rounded-2xl border-border/60 shadow-2xl">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <Pencil className="h-4 w-4" />
            </div>
            <DialogTitle className="text-xl font-display font-semibold">
              Modifica Spesa
            </DialogTitle>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 mt-2">
            {/* DATA */}
            <FormField
              control={form.control}
              name="data"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Data Operazione
                  </FormLabel>
                  <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={cn(
                            "h-11 w-full pl-3 text-left font-medium rounded-xl border-border/80",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value
                            ? format(field.value, "dd MMMM yyyy", { locale: it })
                            : "Seleziona data"}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 rounded-2xl shadow-xl" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={(date) => {
                          if (date) field.onChange(date);
                          setIsCalendarOpen(false);
                        }}
                        initialFocus
                        locale={it}
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            {/* DESCRIZIONE */}
            <FormField
              control={form.control}
              name="descrizione"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Descrizione
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      className="h-11 rounded-xl border-border/80 bg-background/50"
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            {/* CATEGORIA */}
            <FormField
              control={form.control}
              name="categoria"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Categoria
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-11 rounded-xl border-border/80 bg-background/50 font-medium">
                        <SelectValue placeholder="Seleziona..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="rounded-xl shadow-xl border-border/50">
                      {CATEGORIES.map((cat) => (
                        <SelectItem
                          key={cat}
                          value={cat}
                          className="rounded-lg cursor-pointer focus:bg-primary/10 focus:text-primary font-medium my-0.5"
                        >
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            {/* IMPORTO */}
            <FormField
              control={form.control}
              name="importo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Importo (€)
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <span className="text-muted-foreground font-medium">€</span>
                      </div>
                      <Input
                        type="number"
                        step="0.01"
                        {...field}
                        className="h-11 pl-8 rounded-xl border-border/80 bg-background/50 font-semibold text-lg"
                      />
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-2 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="rounded-xl h-11"
              >
                Annulla
              </Button>
              <Button
                type="submit"
                disabled={updateExpense.isPending}
                className="h-11 px-8 rounded-xl bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-lg shadow-primary/25 font-semibold"
              >
                {updateExpense.isPending ? "Salvataggio..." : "Salva Modifiche"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
