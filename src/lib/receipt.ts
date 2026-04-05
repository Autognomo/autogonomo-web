import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { Order } from '../types';

export const generateReceiptPDF = (order: Order) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header
  doc.setFontSize(22);
  doc.setTextColor(34, 197, 94); // Gnomo Green
  doc.text('AutoGnomo', pageWidth / 2, 20, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text('Recibo de Pedido', pageWidth / 2, 28, { align: 'center' });

  // Order Info
  doc.setFontSize(12);
  doc.setTextColor(0);
  doc.text(`Pedido: #${order.id.slice(-6)}`, 20, 45);
  doc.text(`Fecha: ${new Date(order.createdAt?.seconds * 1000).toLocaleDateString()}`, 20, 52);
  doc.text(`Cliente: ${order.userName}`, 20, 59);
  doc.text(`Dirección: ${order.address}`, 20, 66);

  // Table
  const tableData = order.products.map(p => [
    p.name,
    p.quantity.toString(),
    `${p.price.toFixed(2)}€`,
    `${(p.price * p.quantity).toFixed(2)}€`
  ]);

  (doc as any).autoTable({
    startY: 75,
    head: [['Producto', 'Cant.', 'Precio', 'Total']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [34, 197, 94] },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 10;

  // Totals
  doc.setFontSize(10);
  doc.text(`Subtotal: ${order.subtotal?.toFixed(2) || order.total.toFixed(2)}€`, pageWidth - 60, finalY);
  doc.text(`Domicilio: ${order.deliveryFee?.toFixed(2) || '0.00'}€`, pageWidth - 60, finalY + 7);
  if (order.taxAmount) {
    doc.text(`Impuestos: ${order.taxAmount.toFixed(2)}€`, pageWidth - 60, finalY + 14);
  }
  
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`TOTAL: ${order.total.toFixed(2)}€`, pageWidth - 60, finalY + 25);

  // Footer
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(150);
  doc.text('Gracias por confiar en AutoGnomo', pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });

  doc.save(`recibo-autognomo-${order.id.slice(-6)}.pdf`);
};
