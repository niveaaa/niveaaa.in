import React from 'react';
import { LiquidGlass } from './LiquidGlass';
import { CloseIcon } from './EditorialIcons';
import { INSPO_PALETTE } from '../data/projects';

interface SuiteInspectorProps {
  open: boolean;
  onClose: () => void;
  theme: 'darkroom' | 'paper';
  onThemeChange: (t: 'darkroom' | 'paper') => void;
  grain: boolean;
  onToggleGrain: () => void;
  scanlines: boolean;
  onToggleScanlines: () => void;
  hud: boolean;
  onToggleHud: () => void;
}

/**
 * Classy tribute to the vintage editing-suite / Win95 "Edit" window motif
 * found in the inspo folder, rendered as a crisp optical liquid-glass drawer.
 */
export const SuiteInspector: React.FC<SuiteInspectorProps> = ({
  open,
  onClose,
  theme,
  onThemeChange,
  grain,
  onToggleGrain,
  scanlines,
  onToggleScanlines,
  hud,
  onToggleHud,
}) => {
  if (!open) return null;

  return (
    <aside className="suite-inspector-wrap" aria-label="Suite preferences">
      <LiquidGlass variant="panel" refraction={16} className="suite-inspector">
        <div className="suite-inspector__titlebar">
          <div className="suite-inspector__title">
            <span className="suite-inspector__pixel-dot" />
            <span>SUITE_PROPERTIES.CFG</span>
          </div>
          <button
            type="button"
            className="suite-inspector__close"
            onClick={onClose}
            aria-label="Close inspector"
          >
            <CloseIcon size={13} />
          </button>
        </div>

        <div className="suite-inspector__body">
          <div className="suite-group">
            <span className="suite-label">VIEWING ROOM</span>
            <div className="suite-segmented">
              <button
                type="button"
                className={theme === 'darkroom' ? 'is-active' : ''}
                onClick={() => onThemeChange('darkroom')}
              >
                Darkroom
              </button>
              <button
                type="button"
                className={theme === 'paper' ? 'is-active' : ''}
                onClick={() => onThemeChange('paper')}
              >
                Archival Paper
              </button>
            </div>
          </div>

          <div className="suite-group">
            <span className="suite-label">OPTICAL LAYERS</span>
            <label className="suite-toggle">
              <span>35mm Film Grain</span>
              <button
                type="button"
                role="switch"
                aria-checked={grain}
                className={`suite-switch ${grain ? 'is-on' : ''}`}
                onClick={onToggleGrain}
              >
                <span className="suite-switch__thumb" />
              </button>
            </label>
            <label className="suite-toggle">
              <span>CRT Scanline Sheen</span>
              <button
                type="button"
                role="switch"
                aria-checked={scanlines}
                className={`suite-switch ${scanlines ? 'is-on' : ''}`}
                onClick={onToggleScanlines}
              >
                <span className="suite-switch__thumb" />
              </button>
            </label>
            <label className="suite-toggle">
              <span>Viewfinder HUD</span>
              <button
                type="button"
                role="switch"
                aria-checked={hud}
                className={`suite-switch ${hud ? 'is-on' : ''}`}
                onClick={onToggleHud}
              >
                <span className="suite-switch__thumb" />
              </button>
            </label>
          </div>

          <div className="suite-group">
            <span className="suite-label">INSPO PALETTE</span>
            <div className="suite-swatches">
              {INSPO_PALETTE.map((swatch) => (
                <div key={swatch.hex} className="suite-swatch" title={`${swatch.name} — ${swatch.origin}`}>
                  <span
                    className="suite-swatch__chip"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <span className="suite-swatch__code">{swatch.hex}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </LiquidGlass>
    </aside>
  );
};
