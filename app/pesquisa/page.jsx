export const metadata = {
  title: "Pesquisa — Âmago",
};

export default function ResearchPage() {
  return (
    <object
      aria-label="Pesquisa Âmago"
      data="/pesquisa-amago.pdf"
      type="application/pdf"
      style={{ display: "block", width: "100%", height: "100dvh" }}
    >
      <a href="/pesquisa-amago.pdf">Abrir o PDF da pesquisa</a>
    </object>
  );
}
