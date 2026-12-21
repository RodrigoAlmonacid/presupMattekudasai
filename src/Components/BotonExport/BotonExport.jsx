import { generarPdf } from "../../utils/generarPdf";
import logo from "./../../assets/favicon.png";

export default function BotonExport({ datosGenerales, items }) {

  const exportarAPdf = () => {
    const doc = generarPdf({ datosGenerales, items, logo });

    // 8. Descargar el archivo
    const nombreArchivo = `Presupuesto_${(datosGenerales.cliente || 'Cliente').replace(/\s+/g, '_')}.pdf`;
    doc.save(nombreArchivo);
  };

  return (
    <button
      onClick={exportarAPdf}
      disabled={items.length === 0}
      className={`w-full md:w-auto font-semibold px-6 py-3 rounded-lg shadow-md transition-all flex items-center justify-center gap-2 ${items.length === 0
          ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none'
          : 'bg-green-600 hover:bg-green-700 text-white cursor-pointer active:scale-95'
        }`}
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      Exportar Presupuesto (PDF)
    </button>
  );
}