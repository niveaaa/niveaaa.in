import React from 'react';

interface TornPaperDividerProps {
  topColor: string;
  bottomColor: string;
  flip?: boolean;
  accentStrip?: boolean;
}

/**
 * Deckled torn-paper editorial divider inspired by the crimson Vogue collage
 * in the inspo folder — separates obsidian darkroom and archival paper bands.
 */
export const TornPaperDivider: React.FC<TornPaperDividerProps> = ({
  topColor,
  bottomColor,
  flip = false,
  accentStrip = false,
}) => {
  const path =
    'M0,28 L26,22 L54,31 L82,20 L118,30 L149,17 L186,29 L224,18 L262,27 L295,14 L334,26 L371,19 L408,32 L446,16 L484,28 L522,19 L559,30 L596,15 L638,27 L674,18 L714,31 L754,17 L792,28 L830,19 L868,30 L908,15 L948,29 L988,18 L1026,28 L1068,16 L1106,29 L1144,19 L1182,31 L1220,17 L1260,26 L1302,16 L1342,29 L1384,18 L1420,27 L1440,21 L1440,56 L0,56 Z';

  return (
    <div
      className="torn-divider"
      style={{
        backgroundColor: topColor,
        transform: flip ? 'scaleY(-1)' : undefined,
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 56"
        preserveAspectRatio="none"
        className="torn-divider__svg"
      >
        {/* Subtle raw paper fiber edge */}
        <path
          d={path}
          fill={accentStrip ? '#9E1B1E' : bottomColor}
          transform="translate(0, -4)"
          opacity={accentStrip ? 0.85 : 0.22}
        />
        <path d={path} fill={bottomColor} />
      </svg>
    </div>
  );
};
