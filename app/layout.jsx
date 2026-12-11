import "@fontsource-variable/fraunces";
import "@fontsource-variable/manrope";
import "./globals.css";

export const metadata = {
  title: "Âmago — Arquitetura inclusiva e neurodiversidade",
  description: "Uma exposição com sete ambientes ilustrados e uma cartilha de diretrizes projetuais para espaços públicos mais acolhedores.",
};

export default function Layout({ children }) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
