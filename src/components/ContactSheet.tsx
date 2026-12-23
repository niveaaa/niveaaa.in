import React, { useRef } from 'react';
import { CONTACT_FRAMES } from '../data/projects';
import { BarcodeMark, StarGlint } from './EditorialIcons';
import { assetUrl } from '../lib/video';

interface ContactSheetProps {
  scrollVelocity: number;
  onSelectProject: (projectId: string) => void;
}

/**
 * Analog 35mm contact sheet & Polaroid strip nodding to the cassette/film-strip
 * collage in the inspo folder. Responds subtly to scroll velocity.
 */
export const ContactSheet: React.FC<ContactSheetProps> = ({
  scrollVelocity,
  onSelectProject,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const clampedSkew = Math.max(-3.2, Math.min(3.2, scrollVelocity * 0.14));

  return (
    <section id="sheet" className="contact-sheet section-dark">
      <div className="container">
        <div className="section-head section-head--sheet">
          <div>
            <p className="eyebrow">
              <StarGlint size={12} className="inline-star" />
              ROLL 094 · 35MM SELECTS &amp; POLAROID STILLS
            </p>
            <h2 className="display-md">
              Contact <em>Sheet</em>
            </h2>
          </div>
          <div className="sheet-meta-right">
            <span className="mono-xs">STOCK: KODAK VISION3 500T</span>
            <BarcodeMark height={26} className="sheet-barcode" />
          </div>
        </div>
      </div>

      {/* Sprocket film strip band */}
      <div className="film-strip">
        <div className="film-strip__sprockets" aria-hidden="true" />
        <div
          ref={trackRef}
          className="film-strip__grid"
          style={{ transform: `skewX(${clampedSkew.toFixed(2)}deg)` }}
        >
          {CONTACT_FRAMES.map((frame) => (
            <button
              key={frame.id}
              type="button"
              className="contact-card"
              style={{ ['--card-tilt' as string]: `${frame.tilt}deg`, ['--card-accent' as string]: frame.accent }}
              onClick={() => onSelectProject(frame.projectId)}
            >
              <div className="contact-card__top">
                <span className="mono-xs">{frame.frameNo}</span>
                <span className="mono-xs">{frame.timestamp}</span>
              </div>
              <div className="contact-card__media">
                <img src={assetUrl(frame.image)} alt={frame.label} loading="lazy" />
                <div className="contact-card__bracket contact-card__bracket--tl" />
                <div className="contact-card__bracket contact-card__bracket--br" />
              </div>
              <div className="contact-card__caption">
                <span className="contact-card__label">{frame.label}</span>
                <span className="contact-card__note">{frame.note}</span>
              </div>
            </button>
          ))}
        </div>
        <div className="film-strip__sprockets" aria-hidden="true" />
      </div>
    </section>
  );
};
