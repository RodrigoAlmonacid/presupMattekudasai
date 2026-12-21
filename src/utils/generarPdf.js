import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatearFecha } from "./fechas.js";

// La línea del footer está en y=281mm: nada del contenido puede bajar de acá
const LIMITE_INFERIOR = 272;
const MARGEN_SUPERIOR = 20;

// Arma el PDF del presupuesto y devuelve el documento (sin descargarlo)
export function generarPdf({ datosGenerales, items, logo }) {
  // 1. Inicializar jsPDF (formato A4, medición en milímetros)
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  // 2. Configurar fuentes y Diseñar Cabecera (Datos generales)
  doc.addImage(logo, 'PNG', 14, 12, 25, 15);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(31, 41, 55); // Color gris oscuro
  doc.text("PRESUPUESTO", 82, 25);

  // Línea decorativa superior
  doc.setDrawColor(37, 99, 235); // Azul primario
  doc.setLineWidth(1);
  doc.line(14, 34, 196, 34);

  // Bloque de metadatos (Fecha, hora, etc.)
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(107, 114, 128);

  const fechaFormateada = formatearFecha(datosGenerales.fecha);

  doc.text(`Fecha: ${fechaFormateada}`, 14, 32);

  // Ajustado a la altura del cuadro del cliente
  // Cuadro destacado para el Cliente
  doc.setFillColor(243, 244, 246); // Gris muy claro
  doc.roundedRect(14, 40, 182, 12, 2, 2, "F");
  doc.setFont("helvetica", "bold");
  doc.setTextColor(55, 65, 81);
  doc.text(`Cliente: ${datosGenerales.cliente || 'Consumidor Final'}`, 18, 47.5);

  // 3. Preparar las columnas reales basadas en tus componentes previos
  // Eliminamos columnas de cantidad/descuento e incorporamos la Nota si la usás por ítem
  const columnas = ["Detalle / Nota", "Total"];

  let netoAPagar = 0;

  const filas = items.map(item => {
    netoAPagar += item.precio;

    // Opción por Ítem: Si hay observación, la concatenamos abajo con un salto de línea
    const detalleCelda = item.observacion
      ? `${item.descripcion}\n📌 Nota: ${item.observacion}`
      : item.descripcion;

    return [
      detalleCelda,
      `$${item.precio.toFixed(2)}`
    ];
  });

  // 4. Renderizar la tabla en el PDF
  autoTable(doc, {
    startY: 58,
    head: [columnas],
    body: filas,
    theme: 'striped',
    headStyles: {
      fillColor: [37, 99, 235],  // Un azul brillante (RGB)
      textColor: [255, 255, 255], // Blanco (RGB)
      fontStyle: 'bold'
    },
    columnStyles: {
      0: { cellWidth: 'auto' },
      1: { halign: 'right', cellWidth: 40 } // Columna de precios alineada a la derecha
    },
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 4
    },
    // Dejamos lugar abajo para que la tabla tampoco se pise con el footer
    margin: { top: 20, bottom: 297 - LIMITE_INFERIOR }
  });

  // 5. Bloque de Totales al final de la tabla
  let finalY = doc.lastAutoTable.finalY + 10;
  if (finalY > LIMITE_INFERIOR) {
    doc.addPage();
    finalY = MARGEN_SUPERIOR;
  }
  const xTotalesLabel = 140;
  const xTotalesValor = 196;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(37, 99, 235); // Azul primario
  doc.text("Neto a Pagar:", xTotalesLabel, finalY);
  doc.text(`$${netoAPagar.toFixed(2)}`, xTotalesValor, finalY, { align: 'right' });

  // 6. BLOQUE DE OBSERVACIONES GENERALES
  if (datosGenerales.observacionesGenerales && datosGenerales.observacionesGenerales.trim() !== "") {
    finalY += 15;

    // Si no entra el título + un par de líneas, arrancamos en hoja nueva
    if (finalY + 20 > LIMITE_INFERIOR) {
      doc.addPage();
      finalY = MARGEN_SUPERIOR;
    }

    doc.setDrawColor(229, 231, 235);
    doc.setLineWidth(0.5);
    doc.line(14, finalY, 196, finalY);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(55, 65, 81);
    doc.text("Observaciones:", 14, finalY + 6);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(107, 114, 128);

    // Escribimos línea por línea y saltamos de hoja antes de llegar al footer
    const observacionesDivididas = doc.splitTextToSize(datosGenerales.observacionesGenerales, 182);
    const altoLinea = doc.getLineHeight() / doc.internal.scaleFactor;
    let y = finalY + 12;

    observacionesDivididas.forEach((linea) => {
      if (y > LIMITE_INFERIOR) {
        doc.addPage();
        y = MARGEN_SUPERIOR;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(107, 114, 128);
      }
      doc.text(linea, 14, y);
      y += altoLinea;
    });
  }

  // 7. --- NUEVO: PIE DE PÁGINA FIJO CON DATOS DE CONTACTO ---
  // Recorremos todas las hojas que tenga el PDF para estamparle el contacto abajo de todo
  const totalPaginas = doc.internal.getNumberOfPages();
  
  for (let i = 1; i <= totalPaginas; i++) {
    doc.setPage(i); // Nos paramos en la hoja actual
    
    const posicionFooterY = 285; // A4 mide 297mm de alto. Dejamos un margen de 12mm de abajo

    // Línea divisoria del footer
    doc.setDrawColor(229, 231, 235);
    doc.setLineWidth(0.4);
    doc.line(14, posicionFooterY - 4, 196, posicionFooterY - 4);

    // Texto izquierdo: Nombre del servicio
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(75, 85, 99);
    doc.text("Mattekudasai Servicio de Pintura", 14, posicionFooterY);

    // Texto derecho: Redes y WhatsApp alineados a la derecha
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(107, 114, 128);
    
    const textoContacto = "WhatsApp: +54 9 2995 47-6148  |  Instagram: mattekudasai.servicios";
doc.text(textoContacto, 196, posicionFooterY, { align: 'right' });
    
    // Opcional: Número de página en el extremo inferior central
    doc.setFontSize(8);
    doc.text(`Página ${i} de ${totalPaginas}`, 105, posicionFooterY + 5, { align: 'center' });
  }

  return doc;
}
