import { useRef, useState } from "react";
import Papa from "papaparse";
import { UploadCloud } from "lucide-react";
import { useImportExpenses } from "@/hooks/use-expenses";
import { useToast } from "@/hooks/use-toast";
import { CATEGORIES } from "@/lib/types";

function normalizeCategory(raw: string): typeof CATEGORIES[number] {
  const cleaned = raw.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  for (const cat of CATEGORIES) {
    const catNorm = cat.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (cleaned === catNorm) return cat;
  }
  // Fuzzy: check if raw starts with category
  for (const cat of CATEGORIES) {
    const catNorm = cat.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (cleaned.startsWith(catNorm) || catNorm.startsWith(cleaned)) return cat;
  }
  return "Varie";
}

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
      header: false,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const rows = results.data as string[][];

          const newExpenses = rows
            .filter((row, i) => {
              // Skip header row if first cell looks like a label
              if (i === 0) {
                const first = row[0]?.toLowerCase().trim();
                if (first === "data" || first === "date") return false;
              }
              return row.length >= 4;
            })
            .map((row, index) => {
              if (row.length < 4) throw new Error(`Riga ${index + 1} incompleta.`);

              // Parse date (DD/MM/YYYY or YYYY-MM-DD)
              let dateNum = Date.now();
              if (row[0]) {
                const parts = row[0].trim().includes("/") ? row[0].trim().split("/") : row[0].trim().split("-");
                if (parts.length === 3) {
                  const hasSlash = row[0].includes("/");
                  const year = hasSlash ? parseInt(parts[2]) : parseInt(parts[0]);
                  const month = parseInt(parts[1]) - 1;
                  const day = hasSlash ? parseInt(parts[0]) : parseInt(parts[2]);
                  const parsed = new Date(year, month, day).getTime();
                  if (!isNaN(parsed)) dateNum = parsed;
                }
              }

              // Case-insensitive category matching
              const cat = normalizeCategory(row[2] || "");

              // Parse amount (handle Italian comma decimal or period)
              const rawAmount = row[3].trim().replace(/[€\s]/g, "");
              let amount = parseFloat(rawAmount.replace(",", ".").replace(/[^\d.-]/g, ""));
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
          });
        } catch (error: any) {
          toast({
            title: "Errore di importazione",
            description: error.message || "Formato CSV non valido.",
            variant: "destructive",
          });
        } finally {
          setIsImporting(false);
          if (fileInputRef.current) fileInputRef.current.value = "";
        }
      },
      error: () => {
        setIsImporting(false);
        toast({
          title: "Errore di lettura",
          description: "Impossibile leggere il file CSV.",
          variant: "destructive",
        });
      },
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
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={isImporting}
        className="w-full"
      >
        {isImporting ? "Importazione..." : null}
      </button>
    </>
  );
}

export function CsvImporterTrigger() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importExpenses = useImportExpenses();
  const { toast } = useToast();
  const [isImporting, setIsImporting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsImporting(true);

    Papa.parse(file, {
      header: false,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const rows = results.data as string[][];
          const newExpenses = rows
            .filter((row, i) => {
              if (i === 0) {
                const first = row[0]?.toLowerCase().trim();
                if (first === "data" || first === "date") return false;
              }
              return row.length >= 4;
            })
            .map((row, index) => {
              if (row.length < 4) throw new Error(`Riga ${index + 1} incompleta.`);
              let dateNum = Date.now();
              if (row[0]) {
                const parts = row[0].trim().includes("/") ? row[0].trim().split("/") : row[0].trim().split("-");
                if (parts.length === 3) {
                  const hasSlash = row[0].includes("/");
                  const year = hasSlash ? parseInt(parts[2]) : parseInt(parts[0]);
                  const month = parseInt(parts[1]) - 1;
                  const day = hasSlash ? parseInt(parts[0]) : parseInt(parts[2]);
                  const parsed = new Date(year, month, day).getTime();
                  if (!isNaN(parsed)) dateNum = parsed;
                }
              }
              const cat = normalizeCategory(row[2] || "");
              const rawAmount = row[3].trim().replace(/[€\s]/g, "");
              let amount = parseFloat(rawAmount.replace(",", ".").replace(/[^\d.-]/g, ""));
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
          });
        } catch (error: any) {
          toast({
            title: "Errore di importazione",
            description: error.message || "Formato CSV non valido.",
            variant: "destructive",
          });
        } finally {
          setIsImporting(false);
          if (fileInputRef.current) fileInputRef.current.value = "";
        }
      },
      error: () => {
        setIsImporting(false);
        toast({ title: "Errore di lettura", description: "Impossibile leggere il file CSV.", variant: "destructive" });
      },
    });
  };

  return (
    <>
      <input type="file" accept=".csv" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={isImporting}
        className="flex items-center gap-3 w-full rounded-lg h-11 px-3 transition-all hover:bg-secondary/60 text-sidebar-foreground cursor-pointer text-sm font-medium"
      >
        <UploadCloud className="h-5 w-5 text-primary shrink-0" />
        <span>{isImporting ? "Importazione..." : "Importa CSV"}</span>
      </button>
    </>
  );
}
