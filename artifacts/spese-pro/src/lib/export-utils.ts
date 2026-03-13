import { format } from 'date-fns';
import type { Expense } from './types';

export const exportToCSV = (expenses: Expense[]) => {
  const header = ['Data', 'Descrizione', 'Categoria', 'Importo'];

  const rows = expenses.map(exp => [
    format(new Date(exp.data), 'dd/MM/yyyy'),
    `"${exp.descrizione.replace(/"/g, '""')}"`,
    exp.categoria,
    exp.importo.toFixed(2).replace('.', ','),
  ]);

  const csvContent = [header.join(';'), ...rows.map(r => r.join(';'))].join('\r\n');

  const BOM = '\uFEFF'; // UTF-8 BOM for Excel compatibility
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `SpesePro_${format(new Date(), 'yyyy-MM-dd')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};
