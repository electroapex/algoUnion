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
}
