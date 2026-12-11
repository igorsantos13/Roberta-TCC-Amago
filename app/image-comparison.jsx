"use client";

import { useId, useState } from "react";
import ChapterImage from "./chapter-image";

export default function ImageComparison({ before, after, title }) {
  const helpId = useId();
  const [split, setSplit] = useState(50);
  const beforeCaption = before.caption || before.description;
  const afterCaption = after.caption || after.description;

  return (
    <figure className="cart-comparator">
      <div className="cart-compare-frame" style={{ "--chapter-split": split + "%" }}>
        <div className="cart-compare-layer cart-compare-after">
          <ChapterImage image={after} />
          <span className="cart-compare-label" aria-hidden="true">{after.label}</span>
        </div>
        <div className="cart-compare-layer cart-compare-before">
          <ChapterImage image={before} />
          <span className="cart-compare-label" aria-hidden="true">{before.label}</span>
        </div>
        <span className="cart-compare-line" aria-hidden="true" />
        <span className="cart-compare-handle" aria-hidden="true" />
        <input
          className="cart-compare-input"
          type="range"
          min={0}
          max={100}
          value={split}
          aria-label={title}
          aria-describedby={helpId}
          aria-valuetext={split + '% ' + before.label + ', ' + (100 - split) + '% ' + after.label}
          onChange={event => setSplit(Number(event.target.value))}
        />
        <p className="cart-clip" id={helpId}>Arraste o divisor na imagem ou use as setas do teclado.</p>
      </div>
      {(beforeCaption || afterCaption) && (
        <figcaption className="cart-compare-caption">
          {beforeCaption && <p><strong>{before.label}</strong>{beforeCaption}</p>}
          {afterCaption && <p><strong>{after.label}</strong>{afterCaption}</p>}
        </figcaption>
      )}
    </figure>
  );
}
