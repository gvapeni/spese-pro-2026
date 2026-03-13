import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarIcon, PlusCircle } from "lucide-react";
import { format } from "date-fns";
import { it } from "date-fns/locale";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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
import { useAddExpense } from "@/hooks/use-expenses";
import { expenseSchema, CATEGORIES } from "@/lib/types";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

const formSchema = expenseSchema.omit({ id: true, data: true }).extend({
  data: z.date({
    required_error: "Seleziona una data",
  }),
});

type FormValues = z.infer<typeof formSchema>;

export function ExpenseForm() {
  const { toast } = useToast();
  const addExpense = useAddExpense();
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      data: new Date(),
      descrizione: "",
      importo: undefined,
    },
  });

  function onSubmit(values: FormValues) {
    addExpense.mutate({
      ...values,
      data: values.data.getTime(),
    }, {
      onSuccess: () => {
        toast({
          title: "Spesa aggiunta!",
          description: "Il movimento è stato registrato correttamente.",
        });
        // Reset only specific fields, keep date
        form.reset({
          data: values.data,
          descrizione: "",
          categoria: values.categoria, // keep last used category for speed
          importo: 0 as any, // clear amount
        });
        // small hack to truly clear the number input
        form.setValue("importo", "" as any);
      },
      onError: () => {
        toast({
          title: "Errore",
          description: "Si è verificato un problema durante il salvataggio.",
          variant: "destructive",
        });
      }
    });
  }

  return (
    <div className="bg-card rounded-2xl p-6 shadow-xl shadow-black/[0.03] border border-border/60">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border/50">
        <div className="h-10 w-10 rounded-full bg-accent/10 flex items-center justify-center text-accent">
          <PlusCircle className="h-5 w-5" />
        </div>
        <h2 className="text-xl font-display font-semibold text-foreground">Registra Nuova Spesa</h2>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* DATA */}
            <FormField
              control={form.control}
              name="data"
              render={({ field }) => (
                <FormItem className="flex flex-col justify-end">
                  <FormLabel className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Data Operazione</FormLabel>
                  <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "h-12 w-full pl-3 text-left font-medium rounded-xl border-border/80 focus-visible:ring-primary/20 transition-all shadow-sm",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "dd MMMM yyyy", { locale: it })
                          ) : (
                            <span>Seleziona data</span>
                          )}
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
                <FormItem className="flex flex-col justify-end">
                  <FormLabel className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Descrizione</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="es. Spesa supermercato" 
                      {...field} 
                      className="h-12 rounded-xl border-border/80 bg-background/50 focus-visible:ring-primary/20 shadow-sm transition-all"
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
                <FormItem className="flex flex-col justify-end">
                  <FormLabel className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Categoria</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-12 rounded-xl border-border/80 bg-background/50 focus-visible:ring-primary/20 shadow-sm transition-all font-medium">
                        <SelectValue placeholder="Seleziona..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="rounded-xl shadow-xl border-border/50">
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat} className="rounded-lg cursor-pointer focus:bg-primary/10 focus:text-primary font-medium my-0.5">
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
                <FormItem className="flex flex-col justify-end">
                  <FormLabel className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Importo (€)</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <span className="text-muted-foreground font-medium">€</span>
                      </div>
                      <Input 
                        type="number" 
                        step="0.01" 
                        placeholder="0.00" 
                        {...field} 
                        className="h-12 pl-8 rounded-xl border-border/80 bg-background/50 focus-visible:ring-primary/20 shadow-sm transition-all font-semibold text-lg"
                      />
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button 
              type="submit" 
              disabled={addExpense.isPending}
              className="h-12 px-8 rounded-xl bg-gradient-to-r from-primary to-primary/90 hover:from-primary/95 hover:to-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-300 font-semibold text-base"
            >
              {addExpense.isPending ? "Salvataggio..." : "Salva Movimento"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
