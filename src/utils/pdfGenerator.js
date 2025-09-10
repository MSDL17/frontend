import jsPDF from 'jspdf';
// SOLUCIÓN 1: Cambiamos la forma de importar jspdf-autotable
import autoTable from 'jspdf-autotable';

export const generateReceipt = (pago) => {
  if (!pago || !pago.pedido) {
    alert("Error: No se pueden generar el recibo sin datos del pago.");
    return;
  }

  const doc = new jsPDF();
  const pedido = pago.pedido;

  // ... (Encabezado e Información del Pedido sin cambios)
  doc.setFontSize(20);
  doc.text("Recibo de Venta - Hestia ERP/CRM", 105, 20, { align: 'center' });
  doc.setFontSize(10);
  doc.text("Dirección: Calle Falsa 123, Ciudad", 105, 28, { align: 'center' });
  doc.text(`Fecha: ${new Date(pago.fecha_pago).toLocaleString()}`, 105, 33, { align: 'center' });
  doc.setLineWidth(0.5);
  doc.line(15, 38, 195, 38);

  const mesoneroNombre = pedido.mesonero ? `${pedido.mesonero.first_name}` : 'No asignado';
  doc.setFontSize(12);
  doc.text(`Pedido #: ${pedido.id || 'N/A'}`, 15, 45);
  doc.text(`Mesa #: ${pedido.mesa?.numero_mesa || 'N/A'}`, 105, 45, { align: 'center' });
  doc.text(`Mesonero: ${mesoneroNombre}`, 195, 45, { align: 'right' });


  const tableColumn = ["Cant.", "Producto", "P. Unitario", "Subtotal"];
  const tableRows = [];

  pedido.items?.forEach(item => {
    const itemData = [
      item.cantidad,
      item.plato?.nombre || 'Producto desconocido',
      `$${parseFloat(item.precio_unitario).toFixed(2)}`,
      `$${parseFloat(item.subtotal).toFixed(2)}`,
    ];
    tableRows.push(itemData);
  });

  // SOLUCIÓN 2: Cambiamos la forma de llamar a la función autoTable
  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 55,
    theme: 'grid',
    headStyles: { fillColor: [41, 128, 185] },
  });

  // ... (Totales y pie de página sin cambios)
  const finalY = doc.lastAutoTable.finalY || 80;
  doc.setFontSize(14);
  doc.text("Total:", 140, finalY + 15);
  doc.setFont("helvetica", "bold");
  doc.text(`$${parseFloat(pedido.total).toFixed(2)}`, 195, finalY + 15, { align: 'right' });
  doc.setFont("helvetica", "normal");
  
  doc.setFontSize(10);
  doc.text(`Método de Pago: ${pago.metodo_pago.replace('_', ' ')}`, 15, finalY + 25);
  
  doc.setFontSize(12);
  doc.text("¡Gracias Por Su Visita, Vuelva Pronto!", 105, finalY + 40, { align: 'center' });
  
  doc.autoPrint();
  doc.output('dataurlnewwindow');
};