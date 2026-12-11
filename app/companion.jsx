import ImageComparison from "./image-comparison";
import ChapterImage from "./chapter-image";
import neurodiversidade from "./cartilha/neurodiversidade.json";
import visao from "./cartilha/visao.json";
import tato from "./cartilha/tato.json";
import olfato from "./cartilha/olfato.json";
import audicao from "./cartilha/audicao.json";
import orientacao from "./cartilha/orientacao.json";
import "./companion.css";

const references = [
  "AMERICAN PSYCHIATRIC ASSOCIATION. Manual diagnóstico e estatístico de transtornos mentais: DSM-5. 5. ed. Porto Alegre: Artmed, 2014.",
  "ARMSTRONG, Thomas. The power of neurodiversity: unleashing the advantages of your differently wired brain. Cambridge: Da Capo Press, 2010.",
  "BRASIL. Lei nº 13.146, de 6 de julho de 2015. Institui a Lei Brasileira de Inclusão da Pessoa com Deficiência (Estatuto da Pessoa com Deficiência). Brasília, DF: Presidência da República, 2015.",
  "MOSTAFA, Magda. Architecture for autism: autism ASPECTSS™ in school design. Archnet-IJAR: International Journal of Architectural Research, v. 8, n. 1, p. 143–158, 2014.",
  "PALLASMAA, Juhani. Os olhos da pele: a arquitetura e os sentidos. Porto Alegre: Bookman, 2011.",
  "SINGER, Judy. Why can't you be normal for once in your life? In: CORKER, Mairian; FRENCH, Sally (org.). Disability discourse. Buckingham: Open University Press, 1999.",
  "STEINFELD, Edward; MAISEL, Jordana L. Universal design: creating inclusive environments. Hoboken: John Wiley & Sons, 2012.",
  "TUAN, Yi-Fu. Espaço e lugar: a perspectiva da experiência. São Paulo: Difel, 1983.",
];

const chapters = [
  { ...neurodiversidade, anchors:[] },
  { ...visao, lead:"Iluminação equilibrada e organização visual ajudam a compreender o espaço.", anchors:["leitura-luz"] },
  { ...tato, anchors:["leitura-patio-aspero", "leitura-patio", "comparar"] },
  { ...olfato, anchors:["leitura-ar"] },
  { ...audicao, anchors:["leitura-som"] },
  { ...orientacao, anchors:["leitura-hall", "leitura-centro"] },
];

const chapterNumber = index => String(index + 1).padStart(2, "0");

function StandaloneImages({ images }) {
  if (!images.length) return null;
  return (
    <div className="cart-chapter-media">
      {images.map(({ image, caption }) => (
        <figure className="cart-standalone" key={image.src}>
          <ChapterImage image={image} />
          {caption && <figcaption>{caption}</figcaption>}
        </figure>
      ))}
    </div>
  );
}

function Guidelines({ chapter }) {
  if (!chapter.guidelines.length) return null;
  return (
    <details className="cart-guidelines">
      <summary>{chapter.guidelines.length} diretrizes projetuais de {chapter.title.toLocaleLowerCase("pt-BR")}</summary>
      <ol className="cart-guideline-list">
        {chapter.guidelines.map((guideline, index) => (
          <li className="cart-guideline" key={guideline.title}>
            <h4><span>{index + 1}. </span>{guideline.title}</h4>
            <div className="cart-guideline-body">
              {guideline.description && <p>{guideline.description}</p>}
              {guideline.items?.length > 0 && (
                <ol>
                  {guideline.items.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}
                </ol>
              )}
              {guideline.image && <figure><ChapterImage image={guideline.image} /></figure>}
            </div>
          </li>
        ))}
      </ol>
    </details>
  );
}

function Chapter({ chapter, index }) {
  const comparisons = chapter.media.filter(item => item.type === "comparison");
  const images = chapter.media.filter(item => item.type === "image");
  const lead = chapter.lead ?? chapter.intro[0];
  const remainingIntro = chapter.lead ? chapter.intro : chapter.intro.slice(1);

  return (
    <section className="cart-chapter" id={chapter.id} data-chapter={chapter.id} aria-labelledby={'titulo-' + chapter.id}>
      {chapter.anchors.map(id => <span key={id} className="cart-anchor" id={id} aria-hidden="true" />)}
      <div className="cart-wrap">
        <header className="cart-chapter-header">
          <div className="cart-title-band">
            <p className="cart-imprint">Âmago / Cartilha</p>
            <h3 id={'titulo-' + chapter.id}><span>{chapterNumber(index)}.</span> {chapter.title}</h3>
          </div>
          <div className="cart-chapter-intro">
            <h4>{chapter.heading}</h4>
            <p>{lead}</p>
            {remainingIntro.length > 0 && (
              <details className="cart-intro-more">
                <summary>Ler a introdução completa</summary>
                {remainingIntro.map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}
              </details>
            )}
          </div>
        </header>

        {comparisons.length > 0 && (
          <div className="cart-chapter-media">
            {comparisons.map(({ before, after, title }) => (
              <ImageComparison key={before.src} before={before} after={after} title={(title || "Comparativo de espaços") + ' · ' + chapter.title} />
            ))}
          </div>
        )}
        <Guidelines chapter={chapter} />
        <StandaloneImages images={images} />
        {chapter.notes?.length > 0 && (
          <div className="cart-notes">
            {chapter.notes.map(({ title, text }) => (
              <div key={title}>
                <h4>{title}</h4>
                {text.map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ClosingNotes() {
  return (
    <section className="cart-closing cart-wrap" aria-labelledby="cart-closing-title">
      <p className="cart-imprint">Consideração final</p>
      <h3 id="cart-closing-title">Projetar considerando diferentes experiências</h3>
      <p>Projetar espaços inclusivos exige reconhecer que as pessoas possuem diferentes formas de perceber, compreender e utilizar os ambientes. Não existe uma solução única capaz de atender igualmente a todos, mas existem estratégias que podem ampliar as possibilidades de conforto, autonomia, segurança e participação.</p>
      <p>As diretrizes apresentadas nesta cartilha buscam auxiliar profissionais e estudantes na identificação de aspectos do ambiente construído que podem interferir na experiência dos usuários. Sua aplicação deve considerar as características de cada projeto, as atividades desenvolvidas e, sempre que possível, a participação das próprias pessoas que utilizarão os espaços.</p>
      <p>A arquitetura inclusiva não consiste em criar ambientes exclusivos para determinados grupos, mas em ampliar as possibilidades de uso e permanência para diferentes pessoas. Projetar para a diversidade é reconhecer que os espaços devem acolher diferentes maneiras de existir e vivenciar o mundo.</p>
      <a className="cart-research-link" href="/pesquisa" target="_blank" rel="noopener noreferrer">Ler a pesquisa do TCC</a>
      <details className="cart-guidelines">
        <summary>Referências bibliográficas</summary>
        <ul>{references.map(reference => <li key={reference}>{reference}</li>)}</ul>
      </details>
    </section>
  );
}

export default function Companion() {
  return (
    <section className="cart-companion" id="cartilha" aria-labelledby="cart-title">
      <header className="cart-mast cart-wrap">
        <h2 id="cart-title">Diretrizes projetuais</h2>
        <nav aria-label="Sumário da cartilha">
          <ol className="cart-index">
            {chapters.map((chapter, index) => (
              <li data-chapter={chapter.id} key={chapter.id}>
                <a href={'#' + chapter.id}><span className="cart-index-number">{chapterNumber(index)}.</span> {chapter.title}</a>
              </li>
            ))}
          </ol>
        </nav>
        <a className="cart-research-link" href="/pesquisa" target="_blank" rel="noopener noreferrer">Pesquisa do TCC</a>
      </header>
      {chapters.map((chapter, index) => <Chapter key={chapter.id} chapter={chapter} index={index} />)}
      <ClosingNotes />

      <footer className="cart-colophon">
        <div className="cart-wrap">
          <div>
            <h3>Âmago</h3>
            <p>Cartilha de Roberta dos Santos Alves · Orientação de Denise Telles</p>
          </div>
          <nav aria-label="Links do Âmago" className="cart-colophon-links">
            <a href="/pesquisa" target="_blank" rel="noopener noreferrer">Pesquisa do TCC</a>
            <a href="#inicio">Voltar ao início</a>
          </nav>
        </div>
      </footer>
      <noscript><style>{`
        .cart-compare-frame {display:grid;grid-template-columns:1fr 1fr;overflow:visible;aspect-ratio:auto}
        .cart-compare-layer {position:relative;inset:auto;clip-path:none;min-width:0}
        .cart-compare-layer:first-child {order:1}
        .cart-compare-line,.cart-compare-handle,.cart-compare-input {display:none}
      `}</style></noscript>
    </section>
  );
}
