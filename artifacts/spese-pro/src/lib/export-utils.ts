import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';
import type { Expense } from './types';
import { formatCurrency } from './types';

export const exportToExcel = (expenses: Expense[]) => {
  const data = expenses.map(exp => ({
    'Data': format(new Date(exp.data), 'dd/MM/yyyy'),
    'Descrizione': exp.descrizione,
    'Categoria': exp.categoria,
    'Importo': exp.importo
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  
  // Auto-size columns
  const wscols = [
    {wch: 12}, // Data
    {wch: 35}, // Descrizione
    {wch: 20}, // Categoria
    {wch: 15}, // Importo
  ];
  worksheet['!cols'] = wscols;

  XLSX.utils.book_append_sheet(workbook, worksheet, "Spese");
  XLSX.writeFile(workbook, `SpesePro_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
};

export const exportToPDF = (expenses: Expense[]) => {
  const doc = new jsPDF();
  
  const total = expenses.reduce((sum, exp) => sum + exp.importo, 0);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("SpesePro - Resoconto Movimenti", 14, 22);
  
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text(`Generato il: ${format(new Date(), 'dd/MM/yyyy HH:mm')}`, 14, 32);
  
  doc.setFont("helvetica", "bold");
  doc.text(`Totale Uscite: ${formatCurrency(total)}`, 14, 40);

  const tableData = expenses.map(exp => [
    format(new Date(exp.data), 'dd/MM/yyyy'),
    exp.descrizione,
    exp.categoria,
    formatCurrency(exp.importo)
  ]);

  autoTable(doc, {
    startY: 48,
    head: [['Data', 'Descrizione', 'Categoria', 'Importo']],
    body: tableData,
    theme: 'striped',
    headStyles: { 
      fillColor: [100, 80, 220], // Indigo color to match brand
      textColor: 255,
      fontStyle: 'bold'
    },
    styles: {
      font: 'helvetica',
      fontSize: 10,
      cellPadding: 6,
    },
    columnStyles: {
      3: { halign: 'right', fontStyle: 'bold' }
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250]
    }
  });

  doc.save(`SpesePro_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
};
