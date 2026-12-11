import Companion from "./companion";
import Experience from "./experience";

export default function Page() {
  const navigationLinks = (
    <>
      <a className="header-link" href="/pesquisa" target="_blank" rel="noopener noreferrer">Pesquisa</a>
      <a className="header-link" href="#cartilha">Cartilha</a>
    </>
  );

  return (
    <Experience navigationLinks={navigationLinks}>
      <Companion />
    </Experience>
  );
}
