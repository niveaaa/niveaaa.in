import React from 'react';
import { formatTimecode } from '../lib/timecode';

interface ViewfinderHUDProps {
  visible: boolean;
  scrollProgress: number;
  activeSection: string;
  fps?: number;
}

/**
 * Quiet editorial viewfinder overlay inspired by the camera REC frame
 * and tracking boxes in the inspo folder.
 */
export const ViewfinderHUD: React.FC<ViewfinderHUDProps> = ({
  visible,
  scrollProgress,
  activeSection,
  fps = 24,
}) => {
  if (!visible) return null;

  const tc = formatTimecode(scrollProgress * 214, fps);
  const frameIndex = String(Math.round(scrollProgress * 5136)).padStart(4, '0');

  return (
    <div className="vf-hud" aria-hidden="true">
      {/* Corner focus brackets */}
      <span className="vf-corner vf-corner--tl" />
      <span className="vf-corner vf-corner--tr" />
      <span className="vf-corner vf-corner--bl" />
      <span className="vf-corner vf-corner--br" />

      {/* Top left REC metadata */}
      <div className="vf-meta vf-meta--tl">
        <span className="vf-rec-dot" />
        <span>REC</span>
        <span className="vf-sep">/</span>
        <span>{fps} FPS</span>
        <span className="vf-sep">/</span>
        <span>2.39:1</span>
      </div>

      {/* Top right section & frame */}
      <div className="vf-meta vf-meta--tr">
        <span>CH.{activeSection.toUpperCase()}</span>
        <span className="vf-sep">·</span>
        <span>FR {frameIndex}</span>
      </div>

      {/* Bottom left scrolling timecode */}
      <div className="vf-meta vf-meta--bl">
        <span>TC {tc}</span>
      </div>

      {/* Bottom right optical progress */}
      <div className="vf-meta vf-meta--br">
        <span>{String(Math.round(scrollProgress * 100)).padStart(3, '0')}%</span>
        <div className="vf-rail">
          <div
            className="vf-rail__fill"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>
      </div>
    </div>
  );
};
