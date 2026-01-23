import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ExportData = Record<string, any>[];

interface ExportColumn {
  key: string;
  label: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  format?: (value: any) => string;
}

/**
 * Export data to CSV format
 */
export function exportToCSV(
  data: ExportData, 
  columns: ExportColumn[], 
  filename: string
): void {
  if (data.length === 0) return;

  // BOM for Excel UTF-8 support
  const BOM = '\uFEFF';
  
  // Header row
  const headers = columns.map(col => `"${col.label}"`).join(';');
  
  // Data rows
  const rows = data.map(row => {
    return columns.map(col => {
      const value = row[col.key];
      const formatted = col.format ? col.format(value) : String(value ?? '');
      // Escape quotes and wrap in quotes
      return `"${formatted.replace(/"/g, '""')}"`;
    }).join(';');
  });

  const csvContent = BOM + [headers, ...rows].join('\n');
  
  downloadFile(csvContent, `${filename}.csv`, 'text/csv;charset=utf-8');
}

/**
 * Export data to Excel format (using HTML table approach for compatibility)
 */
export function exportToExcel(
  data: ExportData, 
  columns: ExportColumn[], 
  filename: string
): void {
  if (data.length === 0) return;

  // Build HTML table
  const headerCells = columns.map(col => `<th>${escapeHtml(col.label)}</th>`).join('');
  
  const dataRows = data.map(row => {
    const cells = columns.map(col => {
      const value = row[col.key];
      const formatted = col.format ? col.format(value) : String(value ?? '');
      return `<td>${escapeHtml(formatted)}</td>`;
    }).join('');
    return `<tr>${cells}</tr>`;
  }).join('');

  const htmlContent = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" 
          xmlns:x="urn:schemas-microsoft-com:office:excel" 
          xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="UTF-8">
        <style>
          table { border-collapse: collapse; }
          th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
          th { background-color: #f0f0f0; font-weight: bold; }
        </style>
      </head>
      <body>
        <table>
          <thead><tr>${headerCells}</tr></thead>
          <tbody>${dataRows}</tbody>
        </table>
      </body>
    </html>
  `;

  downloadFile(htmlContent, `${filename}.xls`, 'application/vnd.ms-excel;charset=utf-8');
}

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, m => map[m] || m);
}

function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
}

// Helpers for date formatting
export function formatDateForExport(date: string | Date | null | undefined): string {
  if (!date) return '';
  try {
    return format(new Date(date), 'dd.MM.yyyy HH:mm', { locale: ru });
  } catch {
    return String(date);
  }
}

export function formatDateOnlyForExport(date: string | Date | null | undefined): string {
  if (!date) return '';
  try {
    return format(new Date(date), 'dd.MM.yyyy', { locale: ru });
  } catch {
    return String(date);
  }
}
