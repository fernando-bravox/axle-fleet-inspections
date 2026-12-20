import React, { useContext, useEffect, useState } from "react";
const Locale = React.createContext(null);
export function LanguageProvider({ children }) {
  const [lang, set] = useState("en");
  function choose(value) {
    document.documentElement.lang = value;
    set(value);
    try {
      localStorage.setItem("bravo.lang", value);
    } catch {}
  }
  useEffect(() => {
    function restore() {
      try {
        set(localStorage.getItem("bravo.lang") === "es" ? "es" : "en");
      } catch {}
    }
    restore();
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  function t(value) {
    if (lang === "en" || typeof value !== "string") return value;
    return value
      .split(" · ")
      .map((item) => (Object.hasOwn(es, item) ? es[item] : item))
      .join(" · ");
  }
  return (
    <Locale.Provider
      value={{
        lang,
        choose,
        t: (value) =>
          lang === "es" && Object.hasOwn(es, value) ? es[value] : t(value),
      }}
    >
      {children}
    </Locale.Provider>
  );
}
export const useLocale = () => useContext(Locale);
export function Languages() {
  const { lang, choose } = useLocale();
  return (
    <div
      role="group"
      className="langs"
      aria-label={lang === "es" ? "Idioma" : "Language"}
    >
      {["en", "es"].map((code) => (
        <button
          type="button"
          lang={code}
          aria-label={code === "en" ? "English" : "Español"}
          title={code === "en" ? "English" : "Español"}
          key={code}
          aria-pressed={lang === code}
          onClick={() => choose(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

const es = {
  "Invalid record.": "Registro no disponible.",
  "Invalid refund.": "Devolución no válida.",
  Refund: "Devolver",
  Refunded: "Devuelto",
  "Return this payment to the wallet?": "¿Devolver este pago a la billetera?",
  "Invalid invoice.": "Factura no válida.",
  Void: "Anular",
  Voided: "Anulada",
  "Void this invoice?": "¿Anular esta factura?",
  "Invalid ledger.":
    "Verifica las facturas. Cada número debe ser único y el monto positivo.",
  "Compare the two lists to refresh the report.":
    "Compara ambas listas para actualizar el informe.",
  "Paid invoices": "Facturas pagadas",
  "Assign team": "Asignar equipo",
  Assigned: "Asignado",
  Support: "Soporte",
  Engineering: "Ingeniería",
  Operations: "Operaciones",
  "Invalid team.": "Equipo no válido.",
  Reopen: "Reabrir",
  Reopened: "Reabierto",
  "Invalid or duplicate vehicle.": "Vehículo inválido o duplicado.",
  "Vehicle ID": "ID del vehículo",
  Register: "Registrar",
  "Export CSV": "Exportar CSV",
  Yes: "Sí",
  Cents: "Centavos",
  Status: "Estado",
  Invoice: "Factura",
  Expected: "Esperado",
  Team: "Equipo",
  History: "Historial",
  Vehicle: "Vehículo",
  "All projects": "Proyectos",
  "Demo school": "Institución de prueba",
  Refresh: "Actualizar",
  "Syncing…": "Sincronizando…",
  "Saved successfully": "Cambios guardados",
  "Sandbox · fictional data": "Demo · datos ficticios",
  "Offline demo · browser storage": "Demo local · datos en el navegador",
  "API demo · PostgreSQL": "Demo con API · PostgreSQL",
  "Offline edition · stored in this browser":
    "Versión local · datos en este navegador",
  "Full-stack edition · demo environment":
    "Versión con servidor · entorno de prueba",
  "School wallet": "Billetera escolar",
  "Tuition billing": "Facturación escolar",
  "Settlement review": "Conciliación de pagos",
  "Incident response": "Gestión de incidentes",
  "Fleet inspections": "Inspección de flota",
  "Fund a student account and trace each debit back to its balance.":
    "Recarga una cuenta estudiantil y revisa el saldo tras cada pago.",
  "Issue invoices and settle outstanding fees with wallet credit.":
    "Emite facturas y paga las cuotas pendientes con la billetera.",
  "Compare a gateway export with paid invoices and flag exceptions.":
    "Compara el reporte de la pasarela con las facturas pagadas y detecta diferencias.",
  "Prioritize service failures and record the path to recovery.":
    "Prioriza las fallas y registra los pasos para resolverlas.",
  "Review safety checks and track which vehicles are ready.":
    "Revisa las inspecciones e identifica los vehículos disponibles.",
  "AVAILABLE CREDIT": "SALDO DISPONIBLE",
  "Student account  •  0084": "Cuenta estudiantil  •  0084",
  "New transaction": "Nuevo movimiento",
  "Transaction type": "Tipo de movimiento",
  Spend: "Pagar",
  "Add credit": "Recargar",
  Memo: "Concepto",
  Lunch: "Almuerzo",
  "Amount in USD": "Monto en USD",
  "Post transaction": "Registrar movimiento",
  "Account activity": "Movimientos",
  Balance: "Saldo",
  "Opening credit": "Saldo inicial",
  "Art supplies": "Materiales de arte",
  "Bus pass": "Transporte escolar",
  "Swim club": "Club de natación",
  Tuition: "Colegiatura",
  "Science lab": "Laboratorio de ciencias",
  OUTSTANDING: "SALDO PENDIENTE",
  "Create invoice": "Nueva factura",
  "Fee description": "Descripción del cobro",
  "Music class": "Clase de música",
  "Issue invoice": "Emitir factura",
  Invoices: "Facturas",
  "Available in Pico": "Disponible en Pico",
  "Available credit": "Saldo disponible",
  Paid: "Pagada",
  Pay: "Pagar",
  "LAST COMPARISON": "ÚLTIMA COMPARACIÓN",
  "Gateway export": "Reporte de la pasarela",
  "Invoice ID, cents · one per line":
    "N.º de factura, centavos · una por línea",
  "Compare records": "Comparar registros",
  "Settlement report": "Informe de conciliación",
  "Run again after a payment to update this snapshot.":
    "Vuelve a comparar después de cada pago para actualizar el informe.",
  "Compare the gateway feed with three paid invoices.":
    "Compara el reporte de la pasarela con tres facturas pagadas.",
  Feed: "Pasarela",
  Matched: "Coincide",
  Mismatch: "Diferencia",
  Unlinked: "Sin vínculo",
  Missing: "Faltante",
  Duplicate: "Duplicado",
  Priority: "Prioridad",
  Incident: "Incidente",
  "Describe the failure": "Describe la falla",
  "Log incident": "Registrar incidente",
  Reported: "Reportado",
  Investigating: "En investigación",
  Resolved: "Resuelto",
  "Incident note": "Nota del incidente",
  "Resolution note": "Nota de resolución",
  "First finding": "Primer hallazgo",
  Resolve: "Resolver",
  Investigate: "Investigar",
  "No incidents": "Sin incidentes",
  "Billing export delayed": "Retraso al exportar facturas",
  "Repeated callback · INV-4102": "Notificación duplicada · INV-4102",
  "Checkout timeout · HTTP 504": "Tiempo de pago agotado · HTTP 504",
  "Tracing request IDs": "Revisión de identificadores de solicitudes",
  "CLEARED FOR DISPATCH": "VEHÍCULOS HABILITADOS",
  "Fleet readiness": "Disponibilidad de la flota",
  Brakes: "Frenos",
  Lights: "Luces",
  Tires: "Neumáticos",
  Ready: "Disponible",
  Hold: "Retenido",
  Pending: "Pendiente",
  "Truck 07": "Camión 07",
  "Truck 21": "Camión 21",
  "Van 12": "Furgoneta 12",
  "Bus 03": "Bus 03",
  Inspection: "Inspección",
  "Save inspection": "Guardar inspección",
  "Inspection history": "Historial de inspecciones",
  "All checks passed": "Todos los puntos aprobados",
  "No inspections yet": "Sin inspecciones",
  "Check each passing item. Any unchecked item places the vehicle on hold.":
    "Marca cada punto aprobado. Si uno queda sin marcar, el vehículo quedará retenido.",
  "Workspace changed. Refresh and try again.":
    "Hubo cambios. Actualiza y vuelve a intentarlo.",
  "Enter a short description.": "Escribe una descripción breve.",
  "Unknown operation.": "Operación desconocida.",
  "Enter $0.01 to $10,000.": "Ingresa entre $0,01 y $10.000.",
  "Insufficient funds. Add credit first.":
    "Saldo insuficiente. Recarga la cuenta.",
  "Complete the checklist.": "Completa la lista de verificación.",
  "Unknown priority.": "Prioridad desconocida.",
  "Refresh the incident queue.": "Actualiza los incidentes.",
  "Invalid invoice amount.": "Monto de factura inválido.",
  "Invoice unavailable or already paid.": "Factura no disponible o ya pagada.",
  "Use a smaller batch.": "Usa un lote más pequeño.",
  "Expected invoice number,amount in cents per line.":
    "Ingresa una factura por línea con el número y los centavos separados por una coma.",
  "Cannot process request.": "No se pudo procesar la solicitud.",
  "Failed to fetch": "No se pudo conectar con el servidor.",
};
