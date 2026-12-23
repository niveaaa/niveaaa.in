import content from '../../public/data/content.json';

export type CutCategory =
  | 'All'
  | 'Music Video'
  | 'Editorial'
  | 'Commercial'
  | 'Experimental';

export interface GradeLook {
  id: string;
  label: string;
  lutCode: string;
  filter: string;
  tint: string;
}

export interface CutProject {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  client: string;
  director: string;
  category: Exclude<CutCategory, 'All'>;
  year: string;
  runtime: string;
  durationSec: number;
  fps: number;
  aspect: string;
  format: string;
  role: string;
  suite: string[];
  accent: string;
  image: string;
  /** Optional Vimeo link (public, unlisted hash URL, player URL, or numeric ID) */
  videoUrl?: string;
  synopsis: string;
  notes: string;
  cutMarkers: number[];
  tags: string[];
  featuredSpan?: 'wide' | 'tall' | 'standard';
}

export interface ContactFrame {
  id: string;
  frameNo: string;
  label: string;
  note: string;
  image: string;
  projectId: string;
  tilt: number;
  accent: string;
  timestamp: string;
}

export interface CraftChapter {
  code: string;
  title: string;
  eyebrow: string;
  description: string;
  tools: string;
}

export const INSPO_PALETTE = [
  { name: 'Darkroom Obsidian', hex: '#0C0B0C', origin: 'Halftone & CRT Black' },
  { name: 'Archival Paper', hex: '#EDE8DF', origin: 'Morning Dew Print' },
  { name: 'Oxblood Crimson', hex: '#9E1B1E', origin: 'Vogue & Star Eye' },
  { name: 'Vintage Cobalt', hex: '#3458C5', origin: 'Viewfinder Poster' },
  { name: 'Periwinkle Glow', hex: '#9FB3FF', origin: 'Scanline Starlight' },
  { name: 'Focus Chartreuse', hex: '#D8E27A', origin: 'REC Bracket Mark' },
];

export const GRADE_LOOKS: GradeLook[] = [
  {
    id: 'print',
    label: 'Archival 2383',
    lutCode: 'LUT-2383-D65',
    filter: 'contrast(1.06) saturate(1.04)',
    tint: 'rgba(158, 27, 30, 0.06)',
  },
  {
    id: 'crimson',
    label: 'Oxblood Print',
    lutCode: 'LUT-OXB-09',
    filter: 'contrast(1.18) saturate(1.22) sepia(0.14) hue-rotate(-14deg)',
    tint: 'rgba(140, 18, 22, 0.24)',
  },
  {
    id: 'cobalt',
    label: 'Cobalt 3AM',
    lutCode: 'LUT-CBLT-04',
    filter: 'contrast(1.14) saturate(1.08) hue-rotate(12deg) brightness(0.96)',
    tint: 'rgba(46, 82, 196, 0.24)',
  },
  {
    id: 'silver',
    label: 'Tri-X Silver',
    lutCode: 'LUT-BW-400',
    filter: 'grayscale(1) contrast(1.28) brightness(0.98)',
    tint: 'rgba(237, 232, 223, 0.05)',
  },
];

export const EDITOR_PROFILE = content.profile;
export const PROJECTS = content.projects as CutProject[];
export const CONTACT_FRAMES = content.contactFrames as ContactFrame[];
export const CRAFT_CHAPTERS = content.craftChapters as CraftChapter[];
