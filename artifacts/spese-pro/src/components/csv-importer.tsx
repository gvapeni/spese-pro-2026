import { useRef, useState } from "react";
import { UploadCloud } from "lucide-react";
import { useImportExpenses } from "@/hooks/use-expenses";
import { useToast } from "@/hooks/use-toast";
import { CATEGORIES } from "@/lib/types";
import type { Category } from "@/lib/types";

function matchCategory(raw: string): Category {
  if (!raw) return "Varie";
  const s = raw.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  for (const cat of CATEGORIES) {
    const c = cat.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (s === c) return cat;
  }
  // Partial: category name is contained in the value or vice versa
  for (const cat of CATEGORIES) {
    const c = cat.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (s.includes(c) || c.includes(s)) return cat;
  }
  return "Varie";
}

function parseDate(raw: string): number {
  const s = raw.trim();
  // DD/MM/YYYY
  let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1]).getTime();
  // YYYY-MM-DD
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]).getTime();
  // DD-MM-YYYY
  m = s.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1]).getTime();
  const fallback = new Date(s).getTime();
  return isNaN(fallback) ? Date.now() : fallback;
}

function parseAmount(raw: string): number {
  // Remove currency symbols, spaces
  let s = raw.trim().replace(/[€$£\s]/g, "");
  // If there's a comma AND a dot, the last one is the decimal separator
  const hasDot = s.includes(".");
  const hasComma = s.includes(",");
  if (hasDot && hasComma) {
    // e.g. "1.234,56" -> Italian format
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (hasComma && !hasDot) {
    // e.g. "1234,56" -> comma is decimal
    s = s.replace(",", ".");
  }
  // else dot is decimal already, just parse
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}

function detectDelimiter(line: string): string {
  const semicolons = (line.match(/;/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  const tabs = (line.match(/\t/g) || []).length;
  if (semicolons >= commas && semicolons >= tabs) return ";";
  if (tabs > commas) return "\t";
  return ",";
}

function parseCSV(text: string): string[][] {
  const lines = text.split(/\r?\n/).filter(l => l.trim() !== "");
  if (lines.length === 0) return [];
  const delimiter = detectDelimiter(lines[0]);
  return lines.map(line => {
    const row: string[] = [];
    let cur = "";
    let inQuote = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuote = !inQuote;
      } else if (!inQuote && ch === delimiter) {
        row.push(cur);
        cur = "";
      } else {
        cur += ch;
      }
    }
    row.push(cur);
    return row;
  });
}

// Find column indices from header row (case-insensitive)
function findColumnIndices(header: string[]): { date: number; desc: number; cat: number; amount: number } {
  const norm = (s: string) => s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const h = header.map(norm);

  const find = (...keys: string[]) => {
    for (const key of keys) {
      const idx = h.findIndex(cell => cell.includes(key) || key.includes(cell));
      if (idx !== -1) return idx;
    }
    return -1;
  };

  return {
    date: find("data", "date", "giorno"),
    desc: find("descrizione", "description", "desc", "note", "causale", "dettaglio"),
    cat: find("categoria", "category", "cat", "tipo"),
    amount: find("importo", "amount", "valore", "spesa", "costo", "prezzo"),
  };
}

function processRows(rows: string[][]): ReturnType<typeof buildExpense>[] {
  if (rows.length === 0) return [];

  const firstRow = rows[0];
  const looksLikeHeader = firstRow.some(cell => {
    const n = cell.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return ["data", "date", "descrizione", "categoria", "importo", "amount"].includes(n);
  });

  let dataRows = rows;
  let dateIdx = 0, descIdx = 1, catIdx = 2, amountIdx = 3;

  if (looksLikeHeader) {
    const indices = findColumnIndices(firstRow);
    dateIdx = indices.date >= 0 ? indices.date : 0;
    descIdx = indices.desc >= 0 ? indices.desc : 1;
    catIdx = indices.cat >= 0 ? indices.cat : 2;
    amountIdx = indices.amount >= 0 ? indices.amount : 3;
    dataRows = rows.slice(1);
  }

  return dataRows
    .filter(row => row.length >= 2 && row.some(c => c.trim() !== ""))
    .map(row => buildExpense(row, dateIdx, descIdx, catIdx, amountIdx));
}

function buildExpense(row: string[], dateIdx: number, descIdx: number, catIdx: number, amountIdx: number) {
  return {
    data: parseDate(row[dateIdx] || ""),
    descrizione: (row[descIdx] || "Spesa importata").trim() || "Spesa importata",
    categoria: matchCategory(row[catIdx] || ""),
    importo: parseAmount(row[amountIdx] || "0"),
  };
}

function useImportLogic() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importExpenses = useImportExpenses();
  const { toast } = useToast();
  const [isImporting, setIsImporting] = useState(false);

  const handleFile = (file: File) => {
    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const rows = parseCSV(text);
        const expenses = processRows(rows).filter(exp => exp.importo > 0);

        if (expenses.length === 0) {
          toast({ title: "Nessun dato", description: "Il file CSV non contiene righe valide.", variant: "destructive" });
          setIsImporting(false);
          return;
        }

        importExpenses.mutate(expenses, {
          onSuccess: () => {
            toast({ title: "Importazione completata", description: `${expenses.length} movimenti importati.` });
            setIsImporting(false);
          },
          onError: () => {
            toast({ title: "Errore", description: "Impossibile salvare i dati.", variant: "destructive" });
            setIsImporting(false);
          },
        });
      } catch {
        toast({ title: "Errore", description: "Formato CSV non valido.", variant: "destructive" });
        setIsImporting(false);
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };
    reader.readAsText(file, "UTF-8");
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return { fileInputRef, isImporting, handleChange };
}

export function CsvImporterTrigger() {
  const { fileInputRef, isImporting, handleChange } = useImportLogic();

  return (
    <>
      <input type="file" accept=".csv,.txt" ref={fileInputRef} onChange={handleChange} className="hidden" />
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={isImporting}
        className="flex items-center gap-3 w-full rounded-lg h-11 px-3 transition-all hover:bg-secondary/60 text-sidebar-foreground cursor-pointer text-sm font-medium disabled:opacity-50"
      >
        <UploadCloud className="h-5 w-5 text-primary shrink-0" />
        <span>{isImporting ? "Importazione..." : "Importa CSV"}</span>
      </button>
    </>
  );
}
