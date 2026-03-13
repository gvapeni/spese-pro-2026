import { useRef, useState } from "react";
import Papa from "papaparse";
import { UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useImportExpenses } from "@/hooks/use-expenses";
import { useToast } from "@/hooks/use-toast";
import { CATEGORIES } from "@/lib/types";

export function CsvImporter() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importExpenses = useImportExpenses();
  const { toast } = useToast();
  const [isImporting, setIsImporting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);

    Papa.parse(file, {
      header: false, // We expect: data, descrizione, categoria, importo
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const rows = results.data as string[][];
          
          // Basic validation and mapping
          const newExpenses = rows.map((row, index) => {
            // Check if row has enough columns
            if (row.length < 4) throw new Error(`Riga ${index + 1} incompleta.`);
            
            // Parse date (assuming DD/MM/YYYY or YYYY-MM-DD)
            let dateNum = Date.now();
            if (row[0]) {
               const parts = row[0].includes('/') ? row[0].split('/') : row[0].split('-');
               if (parts.length === 3) {
                 // Assume DD/MM/YYYY if slash, else YYYY-MM-DD
                 const year = row[0].includes('/') ? parseInt(parts[2]) : parseInt(parts[0]);
                 const month = row[0].includes('/') ? parseInt(parts[1]) - 1 : parseInt(parts[1]) - 1;
                 const day = row[0].includes('/') ? parseInt(parts[0]) : parseInt(parts[2]);
                 dateNum = new Date(year, month, day).getTime();
               }
            }

            // Map category to nearest match or default to 'Varie'
            let cat = "Varie" as const;
            const rowCat = row[2]?.trim();
            if (CATEGORIES.includes(rowCat as any)) {
              cat = rowCat as any;
            }

            // Parse importo (handle Italian comma)
            let amount = parseFloat(row[3].replace(',', '.').replace(/[^\d.-]/g, ''));
            if (isNaN(amount)) amount = 0;

            return {
              data: dateNum,
              descrizione: row[1]?.trim() || "Spesa importata",
              categoria: cat,
              importo: amount,
            };
          });

          importExpenses.mutate(newExpenses, {
            onSuccess: () => {
              toast({
                title: "Importazione completata",
                description: `${newExpenses.length} movimenti importati con successo.`,
              });
            },
            onError: () => {
              throw new Error("Errore durante il salvataggio.");
            }
          });
        } catch (error: any) {
          toast({
            title: "Errore di importazione",
            description: error.message || "Formato CSV non valido.",
            variant: "destructive"
          });
        } finally {
          setIsImporting(false);
          // Reset file input
          if (fileInputRef.current) fileInputRef.current.value = '';
        }
      },
      error: () => {
        setIsImporting(false);
        toast({
          title: "Errore di lettura",
          description: "Impossibile leggere il file CSV.",
          variant: "destructive"
        });
      }
    });
  };

  return (
    <>
      <input 
        type="file" 
        accept=".csv" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
      />
      <Button 
        onClick={() => fileInputRef.current?.click()}
        disabled={isImporting}
        variant="outline"
        className="h-11 rounded-xl bg-background hover:bg-secondary border-border/80 shadow-sm font-medium text-foreground transition-all"
      >
        <UploadCloud className="mr-2 h-5 w-5 text-primary" />
        {isImporting ? "Importazione..." : "Importa CSV"}
      </Button>
    </>
  );
}
