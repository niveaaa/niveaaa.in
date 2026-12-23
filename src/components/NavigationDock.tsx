import React from 'react';
import { LiquidGlass } from './LiquidGlass';
import { SlidersIcon, StarGlint } from './EditorialIcons';
import { formatTimecode } from '../lib/timecode';

interface NavigationDockProps {
  activeSection: string;
  scrollProgress: number;
  inspectorOpen: boolean;
  onToggleInspector: () => void;
  onNavigate: (id: string) => void;
}

const NAV_ITEMS = [
  { id: 'hero', label: 'Reel' },
  { id: 'cuts', label: 'Cuts' },
  { id: 'sheet', label: 'Sheet' },
  { id: 'craft', label: 'Craft' },
  { id: 'contact', label: 'Contact' },
];

export const NavigationDock: React.FC<NavigationDockProps> = ({
  activeSection,
  scrollProgress,
  inspectorOpen,
  onToggleInspector,
  onNavigate,
}) => {
  const tc = formatTimecode(scrollProgress * 214, 24);

  return (
    <header className="nav-dock-wrap" aria-label="Primary navigation">
      <LiquidGlass variant="pill" refraction={12} className="nav-dock">
        <button
          type="button"
          className="nav-dock__brand"
          onClick={() => onNavigate('hero')}
          aria-label="Scroll to top"
        >
          <span className="nav-dock__rec" />
          <span className="nav-dock__wordmark">NAUMAN</span>
          <StarGlint size={11} className="nav-dock__star" />
        </button>

        <nav className="nav-dock__links" aria-label="Sections">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-dock__link ${isActive ? 'is-active' : ''}`}
                onClick={() => onNavigate(item.id)}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="nav-dock__right">
          <span className="nav-dock__tc">{tc}</span>
          <button
            type="button"
            className={`nav-dock__suite-btn ${inspectorOpen ? 'is-open' : ''}`}
            onClick={onToggleInspector}
            aria-expanded={inspectorOpen}
            aria-label="Toggle editing suite inspector"
          >
            <SlidersIcon size={13} />
            <span>Edit</span>
          </button>
        </div>
      </LiquidGlass>
    </header>
  );
};
