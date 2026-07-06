import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

/**
 * Converts an array of objects into a CSV string and triggers a download.
 *
 * @param data Array of objects to export
 * @param filename Name of the file to save (e.g. "export.csv")
 */
export function exportToCSV<T extends Record<string, any>>(data: T[], filename: string) {
  if (!data || !data.length) {
    return;
  }

  const headers = Object.keys(data[0]);
  
  const csvRows = [];
  
  // Header row
  csvRows.push(headers.join(','));
  
  // Data rows
  for (const row of data) {
    const values = headers.map(header => {
      const val = row[header];
      // Escape quotes and wrap in quotes if there's a comma
      const escaped = ('' + val).replace(/"/g, '""');
      return `"${escaped}"`;
    });
    csvRows.push(values.join(','));
  }
  
  const csvString = csvRows.join('\n');
  const blob = new Blob([csvString], { type: 'text/csv' });
  
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('hidden', '');
  a.setAttribute('href', url);
  a.setAttribute('download', filename);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}

/**
 * Exports data to an Excel (.xlsx) file.
 */
export function exportToExcel<T extends Record<string, any>>(data: T[], filename: string) {
  if (!data || !data.length) return;
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Applications");
  XLSX.writeFile(workbook, filename);
}

/**
 * Exports data to a PDF file using jsPDF and autoTable.
 */
export function exportToPDF<T extends Record<string, any>>(data: T[], filename: string, title = "Export") {
  if (!data || !data.length) return;
  
  const doc = new jsPDF("landscape");
  
  // Title
  doc.setFontSize(14);
  doc.text(title, 14, 15);
  
  const headers = Object.keys(data[0]);
  const rows = data.map(obj => headers.map(h => String(obj[h] || '')));
  
  autoTable(doc, {
    head: [headers],
    body: rows,
    startY: 20,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [41, 128, 185] }
  });
  
  doc.save(filename);
}
