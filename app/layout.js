import "./globals.css";
import "../css/styles.css";
import "../css/tactical-board.css";
import "../css/academy.css";
import "../css/fundamentos.css";
import "../css/tactical-lab.css";
import "../css/training-lab.css";
import "../css/season-lab.css";
import "../css/physical.css";
// Siempre al final: estructura de la app y sistema de desplazamiento.
import "../css/app-shell.css";

export const metadata = {
  title: "Basket Lab",
  description: "Basket Lab",
  icons: {
    icon: "/assets/images/logo-basketlab.svg",
    shortcut: "/assets/images/logo-basketlab.svg",
    apple: "/assets/images/logo-basketlab.svg"
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className="app-body">{children}</body>
    </html>
  );
}
