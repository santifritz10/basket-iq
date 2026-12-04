import Report from "@/components/shooting-lab/Report";

export const metadata = {
  title: "Informe de Shooting Lab · Basket Lab"
};

/**
 * Informes imprimibles (jugador, grupo, rutina). Sin barra lateral para que la hoja salga limpia en el
 * PDF; los datos se leen con las mismas APIs y permisos que el resto de Shooting Lab.
 */
export default function ShootingReportPage() {
  return <Report />;
}
