
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

// Define types for report data
export type ReportType = "sales" | "inventory" | "customers" | "suppliers";
export type ReportFormat = "pdf" | "excel" | "csv";

export interface ReportOptions {
  title: string;
  startDate?: Date;
  endDate?: Date;
  type: ReportType;
  format: ReportFormat;
}

// Helper to format date for filenames and displays
export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

// Generate filename based on report options
export const generateFilename = (options: ReportOptions): string => {
  const today = formatDate(new Date());
  return `${options.title.toLowerCase().replace(/\s+/g, '-')}-${today}`;
};

// Export data as CSV
export const exportToCsv = (data: any[], options: ReportOptions) => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const csvOutput = XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob([csvOutput], { type: "text/csv;charset=utf-8" });
  saveAs(blob, `${generateFilename(options)}.csv`);
};

// Export data as Excel
export const exportToExcel = (data: any[], options: ReportOptions) => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, options.title);
  const excelOutput = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  const blob = new Blob([excelOutput], { type: "application/octet-stream" });
  saveAs(blob, `${generateFilename(options)}.xlsx`);
};

// Export data as PDF using jsPDF
export const exportToPdf = (data: any[], options: ReportOptions) => {
  const doc = new jsPDF();
  
  // Add title
  doc.setFontSize(18);
  doc.text(options.title, 14, 22);
  
  // Add date range if available
  if (options.startDate && options.endDate) {
    doc.setFontSize(12);
    doc.text(
      `Period: ${formatDate(options.startDate)} to ${formatDate(options.endDate)}`,
      14, 32
    );
  }
  
  // Convert data to table format expected by autotable
  // Get headers from the first object keys
  const headers = data.length > 0 ? Object.keys(data[0]) : [];
  const rows = data.map(item => headers.map(header => item[header]));
  
  // @ts-ignore - jspdf-autotable extends jsPDF prototype
  doc.autoTable({
    head: [headers],
    body: rows,
    startY: options.startDate && options.endDate ? 36 : 26,
    margin: { top: 20 },
    styles: {
      fontSize: 10,
      cellPadding: 3,
    },
    headStyles: {
      fillColor: [66, 66, 166],
      textColor: 255,
      fontStyle: 'bold',
    },
  });
  
  doc.save(`${generateFilename(options)}.pdf`);
};

// Main export function that handles all formats
export const exportReport = (data: any[], options: ReportOptions) => {
  switch (options.format) {
    case "pdf":
      exportToPdf(data, options);
      break;
    case "excel":
      exportToExcel(data, options);
      break;
    case "csv":
      exportToCsv(data, options);
      break;
  }
};

// Generate sample report data based on type
export const generateReportData = async (options: ReportOptions, rawData: any[]): Promise<any[]> => {
  // Process raw data according to report type
  // This implementation would be expanded based on actual data structure
  
  switch (options.type) {
    case "sales":
      // Return sales data with relevant fields
      return rawData.map(order => {
        // Handle creation date safely
        const createdAtDate = order.createdAt?.toDate ? new Date(order.createdAt.toDate()) 
                            : order.createdAt instanceof Date ? order.createdAt : new Date();
                            
        return {
          OrderID: order.orderNumber,
          Customer: order.customerName,
          Date: formatDate(createdAtDate),
          Total: `$${order.total ? order.total.toFixed(2) : '0.00'}`,
          Status: order.status
        };
      });
      
    case "inventory":
      // Return inventory data with relevant fields
      return rawData.map(product => ({
        SKU: product.sku || "N/A",
        Name: product.name,
        Category: product.category || "N/A",
        Stock: product.stock || 0,
        Price: `$${product.price ? product.price.toFixed(2) : '0.00'}`,
      }));
      
    case "suppliers":
      // Return supplier data
      return rawData.map(supplier => ({
        ID: supplier.id,
        Name: supplier.name,
        Contact: supplier.contactPerson || "N/A",
        Email: supplier.email || "N/A",
        Phone: supplier.phone || "N/A",
      }));
      
    case "customers":
      // This would be implemented with customer data
      return rawData;
      
    default:
      return rawData;
  }
};
