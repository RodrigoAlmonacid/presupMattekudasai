// Las fechas se guardan como "AAAA-MM-DD" (lo que usa el <input type="date">).
// Presupuestos viejos pueden tener "DD-MM-AAAA": acá se normalizan.

export function hoyISO() {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function aISO(fecha) {
  if (!fecha) return hoyISO();
  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(fecha);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : fecha;
}

// Para mostrar en pantalla y en el PDF: "DD-MM-AAAA"
export function formatearFecha(fecha) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(aISO(fecha));
  return m ? `${m[3]}-${m[2]}-${m[1]}` : fecha;
}
