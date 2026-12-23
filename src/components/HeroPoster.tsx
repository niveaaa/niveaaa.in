import React, { useEffect, useState } from 'react';
import { EDITOR_PROFILE } from '../data/projects';
import { StarGlint } from './EditorialIcons';
import { assetUrl } from '../lib/video';

interface HeroPosterProps {
  imageSrc: string;
  onOpenInspector: () => void;
  onOpenShowreel: () => void;
  onNavigateCuts: () => void;
}

/**
 * Interactive hero poster inspired by POSTER #007 - YUQI.
 * Uses two mathematically identical full-bleed layers inside .yuqi-stage:
 *  1) Outer layer: soft-focus, cool cobalt editorial feather over blue backdrop
 *  2) Inner layer: razor-sharp full-color portrait clipped inside the yellow REC frame
 * Because both share identical bounds & object-position, alignment is exact at all sizes.
 */
export const HeroPoster: React.FC<HeroPosterProps> = ({
  imageSrc,
  onOpenInspector,
  onOpenShowreel,
  onNavigateCuts,
}) => {
  const [clock, setClock] = useState('19:09:29');
  const [showTip, setShowTip] = useState(false);

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      const p = (n: number) => String(n).padStart(2, '0');
      setClock(`${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const menuItems = [
    { label: 'Cut', action: onNavigateCuts },
    { label: 'Grade', action: onOpenShowreel },
    { label: 'Edit', action: onOpenInspector, active: true },
    { label: 'Sync', action: onNavigateCuts },
    { label: 'Reel', action: onOpenShowreel },
  ];

  const resolvedSrc = assetUrl(imageSrc);

  return (
    <figure className="yuqi-poster" aria-label="Editorial viewfinder portrait of Nauman">
      {/* Cobalt studio backdrop with subtle locker-like architectural seams */}
      <div className="yuqi-poster__bg" aria-hidden="true">
        <div className="yuqi-poster__seams" />
        <div className="yuqi-poster__glow" />
      </div>

      {/* Top poster metadata */}
      <div className="yuqi-poster__meta-top">
        <span>{EDITOR_PROFILE.locationShort}</span>
        <span>VIDEO EDITOR</span>
      </div>

      {/* Stepped white display letters slicing behind portrait (Y ... I homage) */}
      <div className="yuqi-poster__letters" aria-hidden="true">
        <span className="yuqi-letter yuqi-letter--l">N</span>
        <span className="yuqi-letter yuqi-letter--r">N</span>
      </div>

      {/* Floating side micro slogans */}
      <div className="yuqi-poster__side-copy yuqi-poster__side-copy--l" aria-hidden="true">
        FRAME BY FRAME
        <br />
        CUT TO FEEL
      </div>
      <div className="yuqi-poster__side-copy yuqi-poster__side-copy--r" aria-hidden="true">
        24 FPS RHYTHM
        <br />
        DELHI / NOIDA
      </div>

      {/* Pixel speech badge & star glint */}
      <div className="yuqi-poster__speech" aria-hidden="true">
        N.A.
      </div>
      <StarGlint size={22} className="yuqi-poster__glint" />

      {/* Dual-layer pixel-aligned portrait stage */}
      <div className="yuqi-stage">
        {/* Layer 1: soft desaturated feathered portrait */}
        <div className="yuqi-layer yuqi-layer--outer">
          <img
            src={resolvedSrc}
            alt="Video editor Nauman wearing clear glasses and black headphones"
          />
          <div className="yuqi-layer__wash" aria-hidden="true" />
        </div>

        {/* Layer 2: razor-sharp full-color slice clipped identically to REC box */}
        <div className="yuqi-layer yuqi-layer--sharp" aria-hidden="true">
          <img src={resolvedSrc} alt="" />
        </div>

        {/* Yellow REC viewfinder frame matching clip-path coordinates exactly */}
        <div className="yuqi-rec-box" aria-hidden="true">
          <div className="yuqi-rec-bar">
            <span className="yuqi-rec-label">
              <span className="yuqi-rec-dot" />
              REC
            </span>
            <span className="yuqi-rec-time">{clock}</span>
          </div>

          <span className="yuqi-af yuqi-af--tl" />
          <span className="yuqi-af yuqi-af--tr" />
          <span className="yuqi-af yuqi-af--bl" />
          <span className="yuqi-af yuqi-af--br" />

          {/* Center autofocus brackets over glasses */}
          <div className="yuqi-center-reticle">
            <span className="yuqi-cb yuqi-cb--tl" />
            <span className="yuqi-cb yuqi-cb--tr" />
            <span className="yuqi-cb yuqi-cb--bl" />
            <span className="yuqi-cb yuqi-cb--br" />
            <span className="yuqi-cross" />
          </div>

          <div className="yuqi-rec-credit">CUT BY NAUMAN</div>
        </div>
      </div>

      {/* Subtle periodic-table style suite chips */}
      <span className="yuqi-tile yuqi-tile--1" aria-hidden="true">
        Ae
      </span>
      <span className="yuqi-tile yuqi-tile--2" aria-hidden="true">
        Pr
      </span>
      <span className="yuqi-tile yuqi-tile--3" aria-hidden="true">
        Dr
      </span>

      {/* Mini retro Win95 thumbnail window */}
      <div className="yuqi-win">
        <div className="yuqi-win__bar">
          <span>nauman.JPEG</span>
          <button
            type="button"
            className="yuqi-win__x"
            onClick={() => setShowTip((s) => !s)}
            aria-label="Toggle save note"
          >
            ×
          </button>
        </div>
        <button
          type="button"
          className="yuqi-win__body"
          onClick={onOpenShowreel}
          aria-label="Open showreel screening room"
        >
          <img src={resolvedSrc} alt="" />
        </button>
        {showTip && (
          <div className="yuqi-win__tip" aria-live="polite">
            KEEP?
          </div>
        )}
      </div>

      {/* Interactive retro context dropdown menu ("Edit" opens suite inspector) */}
      <div className="yuqi-menu" role="menu" aria-label="Quick edit actions">
        {menuItems.map((item) => (
          <button
            key={item.label}
            type="button"
            role="menuitem"
            className={`yuqi-menu__item ${item.active ? 'is-active' : ''}`}
            onClick={item.action}
          >
            <span>{item.label}</span>
            {item.active && <span className="yuqi-menu__arrow">▸</span>}
          </button>
        ))}
        <svg
          className="yuqi-cursor"
          viewBox="0 0 18 22"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M1.5 1.5L1.5 17.5L5.8 13.4L9 20L11.6 18.8L8.4 12.2L14.8 12.2L1.5 1.5Z"
            fill="#FFFFFF"
            stroke="#111111"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Poetic bottom poster strip */}
      <figcaption className="yuqi-poster__caption">
        <span>» cut every frame like a memory «</span>
        <a
          href="https://www.instagram.com/__nauman.aspx/"
          target="_blank"
          rel="noreferrer"
          className="yuqi-poster__handle"
        >
          @__nauman.aspx
        </a>
      </figcaption>
    </figure>
  );
};
