"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { stops } from "./stops";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ENTRANCE = -.5;
const LAST_STOP = stops.length - 1;
const stopNumber = index => String(index + 1).padStart(2, "0");

function PlateImage({ stop, ...props }) {
  return <img src={'/ambientes/' + stop.image + '.webp'} alt={stop.alt} width={stop.width} height={stop.height} {...props} />;
}

export default function Experience({ children }) {
  const route = useRef(null);
  const stage = useRef(null);
  const worldHost = useRef(null);
  const progressLine = useRef(null);
  const copy = useRef(null);
  const dialog = useRef(null);
  const world = useRef(null);
  const trigger = useRef(null);
  const [systemReduced, setSystemReduced] = useState(null);
  const [reading, setReading] = useState(false);
  const [worldStatus, setWorldStatus] = useState("loading");
  const [view, setView] = useState(-1);
  const [plate, setPlate] = useState(stops[0]);
  const want3D = systemReduced === false && !reading && worldStatus !== "failed";
  const live = want3D && worldStatus === "ready";
  const cover = !live || view === -1;
  const displayedIndex = Math.max(view, 0);
  const stop = stops[displayedIndex];

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setSystemReduced(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!want3D) return;
    let disposed = false;
    let handle;
    const host = worldHost.current;
    const failToReading = () => {
      if (!disposed) setWorldStatus("failed");
    };
    setWorldStatus("loading");
    import("./gallery-world")
      .then(({ createGalleryWorld }) => {
        if (!disposed) return createGalleryWorld(host, { onContextLost: failToReading });
      })
      .then(instance => {
        if (!instance) return;
        if (disposed) { instance.dispose(); return; }
        handle = instance;
        world.current = instance;
        instance.draw(ENTRANCE);
        setWorldStatus("ready");
      })
      .catch(failToReading);

    return () => {
      disposed = true;
      world.current = null;
      handle?.dispose();
    };
  }, [want3D]);

  useGSAP(() => {
    if (!live) return;
    const playhead = { position: ENTRANCE };
    let lastView;
    const render = () => {
      const line = progressLine.current;
      if (!line) return;
      const position = playhead.position;
      world.current?.draw(position);
      line.style.transform = 'scaleX(' + ((position - ENTRANCE) / (LAST_STOP - ENTRANCE)) + ')';
      const nextView = position < -.16 ? -1 : Math.min(LAST_STOP, Math.round(position));
      if (nextView !== lastView) {
        lastView = nextView;
        setView(nextView);
      }
    };
    const tween = gsap.to(playhead, {
      position: LAST_STOP,
      ease: "none",
      onUpdate: render,
      scrollTrigger: {
        trigger: route.current,
        start: "top top",
        end: "bottom bottom",
        scrub: .55,
        invalidateOnRefresh: true,
      },
    });
    trigger.current = tween.scrollTrigger;
    render();
    ScrollTrigger.refresh();
    return () => { trigger.current = null; };
  }, { scope: route, dependencies: [live], revertOnUpdate: true });

  useGSAP(() => {
    if (!live || cover) return;
    gsap.fromTo(copy.current, { autoAlpha:.64, y:6 }, {
      autoAlpha:1, y:0, duration:.25, ease:"power2.out", clearProps:"opacity,visibility,transform",
    });
  }, { scope: stage, dependencies: [live, cover, view], revertOnUpdate: true });

  function goTo(position) {
    const range = trigger.current;
    if (!range) return;
    const fraction = (position - ENTRANCE) / (LAST_STOP - ENTRANCE);
    // Round up at the last stop so pixel quantization cannot strand it before the end.
    const top = Math.ceil(range.start + (range.end - range.start) * fraction);
    window.scrollTo({ top, behavior:"smooth" });
  }

  function toggleReading() {
    if (want3D) {
      window.scrollTo({ top:route.current.offsetTop, behavior:"instant" });
      setView(-1);
      setReading(true);
    } else {
      setWorldStatus("loading");
      setReading(false);
    }
  }

  function openPlate() {
    setPlate(stop);
    dialog.current.showModal();
  }

  function moveBetweenStops(event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
    const current = buttons.indexOf(document.activeElement);
    const delta = event.key === "ArrowRight" ? 1 : -1;
    const next = Math.min(LAST_STOP, Math.max(0, current + delta));
    buttons[next]?.focus();
    goTo(next);
  }

  return (
    <>
      <a className="skip" href="#cartilha">Ir para a cartilha</a>
      <main>
        <section id="inicio" className="tour-route" data-live={live} aria-label="Exposição Âmago" ref={route}>
          <div className="tour-stage" ref={stage}>
            <div className="poster" aria-hidden="true" hidden={live}><PlateImage stop={stops[0]} alt="" fetchPriority="high" /></div>
            <div className="tour-world" ref={worldHost} data-ready={live} aria-hidden="true" />

            <header className="tour-header">
              <a className="tour-brand" href="#inicio" onClick={event => { if (live) { event.preventDefault(); goTo(ENTRANCE); } }}>
                <span className="brand-mark" aria-hidden="true" /> Âmago
              </a>
              <nav aria-label="Navegação principal">
                <a className="header-link" href="#cartilha">Cartilha</a>
                {systemReduced === false && worldStatus !== "failed" &&
                  <button className="reading-toggle" type="button" onClick={toggleReading}>{want3D ? "Modo leitura" : "Voltar ao 3D"}</button>}
              </nav>
            </header>

            <div className="tour-copy-area">
              <div className="tour-copy" ref={copy}>
                <div hidden={!cover}>
                  <p className="tour-kicker">Exposição digital · TCC</p>
                  <h1 className="tour-heading">Âmago</h1>
                  <p className="tour-project">Arquitetura inclusiva e neurodiversidade</p>
                  <p className="tour-deck">Diretrizes projetuais em forma de cartilha.</p>
                  <div className="tour-actions">
                    <a className="tour-cta" href="#cartilha" onClick={event => { if (live) { event.preventDefault(); goTo(0); } }}>
                      {live ? "Entrar na exposição" : "Explorar a cartilha"}
                    </a>
                    {live && <span className="tour-note">Role para caminhar</span>}
                  </div>
                </div>
                {!cover && (
                  <div>
                    <p className="tour-kicker">{stopNumber(displayedIndex)} / {stop.kicker}</p>
                    <h2 className="tour-chapter">{stop.title}</h2>
                    <p className="tour-deck">{stop.short}</p>
                    <div className="tour-actions">
                      <button className="plate-open" type="button" onClick={openPlate}>Ler diretriz</button>
                      {displayedIndex === LAST_STOP && <a className="header-link" href="#cartilha">Abrir cartilha</a>}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {live ? (
              <div className="route-console">
                <div className="console-inner">
                  <p className="console-label">Percurso · {cover ? "Entrada" : stopNumber(displayedIndex) + ' de 07'}</p>
                  <nav className="route-map" aria-label="Mapa das sete paradas" onKeyDown={moveBetweenStops}>
                    <i className="route-progress" ref={progressLine} aria-hidden="true" />
                    {stops.map((item,index) => (
                      <button key={item.id} className="route-stop" type="button" aria-label={stopNumber(index) + ' · ' + item.name} aria-current={!cover && index === displayedIndex ? "step" : undefined} onClick={() => goTo(index)}>
                        <span>{stopNumber(index)}</span><span>{item.name}</span>
                      </button>
                    ))}
                  </nav>
                  <div className="route-arrows" aria-label="Navegar pelas paradas">
                    <button type="button" aria-label="Parada anterior" disabled={cover} onClick={() => goTo(view <= 0 ? ENTRANCE : view - 1)}>‹</button>
                    <button type="button" aria-label="Próxima parada" disabled={view === LAST_STOP} onClick={() => goTo(view + 1)}>›</button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="route-console"><p className="console-label">Sete ambientes ilustrados{worldStatus === "failed" ? " · visita em modo leitura" : ""}</p></div>
            )}
          </div>
        </section>

        {children}
      </main>
      <dialog ref={dialog} className="plate-dialog" aria-labelledby="diretriz-titulo">
        <div className="plate-layout">
          <figure className="plate-image"><PlateImage stop={plate} loading="lazy" /></figure>
          <div className="plate-content">
            <form method="dialog"><button className="plate-close" type="submit" autoFocus>Fechar prancha</button></form>
            <p className="tour-kicker">{plate.kicker}</p>
            <h2 id="diretriz-titulo">{plate.title}</h2>
            <p>{plate.text}</p>
            <a href={'#leitura-' + plate.id} onClick={() => dialog.current.close()}>Ver na cartilha</a>
          </div>
        </div>
      </dialog>
    </>
  );
}
