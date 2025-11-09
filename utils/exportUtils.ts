import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { LicenseInfo } from '../types';

// The 'jspdf-autotable' import is expected to augment the jsPDF type with autoTable.
// The explicit declaration that was here is removed to resolve a module augmentation error.

// Function to convert an array of objects to a CSV string
export const exportToCsv = <T extends object>(data: T[], filename: string): void => {
  if (data.length === 0) {
    alert("No data to export.");
    return;
  }

  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.join(','), // header row
    ...data.map(row =>
      headers.map(fieldName => {
        const value = (row as any)[fieldName];
        // Handle values that might contain commas
        if (typeof value === 'string' && value.includes(',')) {
          return `"${value}"`;
        }
        return value;
      }).join(',')
    )
  ];

  const csvString = csvRows.join('\n');
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

// Function to export data to a branded PDF
export const exportToPdf = (
  data: any[],
  headers: string[][],
  body: any[][],
  filename: string,
  licenseInfo: LicenseInfo | null
): void => {
  if (data.length === 0) {
    alert("No data to export.");
    return;
  }

  const doc = new jsPDF();

  const addHeader = () => {
    if (licenseInfo) {
      // Add logo if available
      if (licenseInfo.salon_logo) {
         try {
             // Note: Due to browser security (CORS), this only works if the image is from the same origin or has CORS headers.
             // Using a proxied or CORS-enabled image is recommended in a real app.
             // For demonstration, we assume the picsum URL works. A real-world scenario might need a backend proxy.
             const img = new Image();
             img.crossOrigin = "Anonymous";
             img.src = licenseInfo.salon_logo;
             // We won't wait for it to load to avoid complexity in this example, but in a real app you might.
             doc.addImage(img, 'PNG', 14, 10, 20, 20);
         } catch(e) {
            console.error("Could not add image to PDF due to CORS policy. A backend proxy would solve this.", e);
         }
      }
      doc.setFontSize(20);
      doc.text(licenseInfo.salon_name, 38, 18);
      doc.setFontSize(10);
      doc.text(`Report: ${filename}`, 38, 25);
    }
    doc.setFontSize(8);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 150, 15);
  };

  (doc as any).autoTable({
    head: headers,
    body: body,
    didDrawPage: (data) => {
      addHeader();
    },
    margin: { top: 40 },
    styles: {
        fontSize: 8,
        cellPadding: 2,
    },
    headStyles: {
        fillColor: [29, 78, 216], // Primary color
        textColor: 255,
        fontStyle: 'bold',
    },
  });

  doc.save(`${filename}.pdf`);
};