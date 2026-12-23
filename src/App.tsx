import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import {
  CRAFT_CHAPTERS,
  EDITOR_PROFILE,
  INSPO_PALETTE,
  PROJECTS,
} from './data/projects';
import type { CutCategory, CutProject } from './data/projects';
import { ShaderBackdrop } from './components/ShaderBackdrop';
import { FilmPrismScene } from './components/FilmPrismScene';
import { NavigationDock } from './components/NavigationDock';
import { SuiteInspector } from './components/SuiteInspector';
import { ViewfinderHUD } from './components/ViewfinderHUD';
import { TornPaperDivider } from './components/TornPaperDivider';
import { ContactSheet } from './components/ContactSheet';
import { ScreeningRoomModal } from './components/ScreeningRoomModal';
import { LiquidGlass } from './components/LiquidGlass';
import { HeroPoster } from './components/HeroPoster';
import { assetUrl, getVimeoEmbedUrl } from './lib/video';
import {
  ArrowUpRight,
  BarcodeMark,
  CopyIcon,
  PlayIcon,
  StarGlint,
} from './components/EditorialIcons';

const CATEGORIES: CutCategory[] = [
  'All',
  'Music Video',
  'Editorial',
  'Commercial',
  'Experimental',
];

export default function App() {
  const [theme, setTheme] = useState<'darkroom' | 'paper'>('darkroom');
  const [grain, setGrain] = useState(true);
  const [scanlines, setScanlines] = useState(false);
  const [hud, setHud] = useState(true);
  const [inspectorOpen, setInspectorOpen] = useState(false);

  const [category, setCategory] = useState<CutCategory>('All');
  const [activeProject, setActiveProject] = useState<CutProject | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrollVelocity, setScrollVelocity] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');

  const lenisRef = useRef<Lenis | null>(null);

  // Sync theme & optical classes on root element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Initialize Lenis smooth dynamic scrolling
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.08,
      duration: 1.15,
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const onScroll = ({
      progress,
      velocity,
    }: {
      progress: number;
      velocity: number;
    }) => {
      setScrollProgress(progress);
      setScrollVelocity(velocity);
    };
    lenis.on('scroll', onScroll);

    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.off('scroll', onScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause Lenis while modal is open
  useEffect(() => {
    if (activeProject) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [activeProject]);

  // Active section tracking & scroll reveals
  useEffect(() => {
    const sectionIds = ['hero', 'cuts', 'sheet', 'craft', 'contact'];
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) {
          setActiveSection(visible.target.id);
        }
      },
      { threshold: [0.2, 0.45, 0.7], rootMargin: '-12% 0px -18% 0px' }
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -6% 0px' }
    );
    document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

    return () => {
      sectionObserver.disconnect();
      revealObserver.disconnect();
    };
  }, [category]);

  const filteredProjects = useMemo(() => {
    if (category === 'All') return PROJECTS;
    return PROJECTS.filter((p) => p.category === category);
  }, [category]);

  const handleNavigate = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: id === 'hero' ? 0 : -16 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleSelectProjectById = useCallback((id: string) => {
    const found = PROJECTS.find((p) => p.id === id);
    if (found) setActiveProject(found);
  }, []);

  const handleOpenShowreel = useCallback(() => {
    const reelUrl = EDITOR_PROFILE.showreelUrl;
    if (getVimeoEmbedUrl(reelUrl)) {
      setActiveProject({
        id: 'master-showreel',
        index: '00',
        title: `${EDITOR_PROFILE.displayName} — Showreel`,
        subtitle: `${EDITOR_PROFILE.reelYear} Director's Cut`,
        client: 'Selected Works',
        director: EDITOR_PROFILE.displayName,
        category: 'Editorial',
        year: '2026',
        runtime: EDITOR_PROFILE.reelDuration,
        durationSec: 134,
        fps: 24,
        aspect: '16:9',
        format: '4K Master Reel',
        role: 'Editor & Colorist',
        suite: ['Premiere Pro', 'DaVinci Resolve', 'After Effects'],
        accent: '#9E1B1E',
        image: EDITOR_PROFILE.portrait || '/images/cut-crimson-velvet.jpg',
        videoUrl: reelUrl,
        synopsis: EDITOR_PROFILE.tagline,
        notes: 'Selected music videos, fashion films, and commercial cuts edited across Delhi & Noida.',
        cutMarkers: [0.1, 0.24, 0.39, 0.54, 0.71, 0.86],
        tags: ['Showreel', EDITOR_PROFILE.reelYear, EDITOR_PROFILE.location],
      });
      return;
    }
    setActiveProject(PROJECTS[0]);
  }, []);

  const handleModalNavigate = useCallback(
    (direction: 'prev' | 'next') => {
      if (!activeProject) return;
      const idx = PROJECTS.findIndex((p) => p.id === activeProject.id);
      if (idx === -1) {
        setActiveProject(PROJECTS[0]);
        return;
      }
      const nextIdx =
        direction === 'next'
          ? (idx + 1) % PROJECTS.length
          : (idx - 1 + PROJECTS.length) % PROJECTS.length;
      setActiveProject(PROJECTS[nextIdx]);
    },
    [activeProject]
  );

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(EDITOR_PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    }
  }, []);

  // Theme band colors for torn-paper transitions
  const heroBg = theme === 'darkroom' ? '#0C0B0C' : '#E7E1D6';
  const paperBg = theme === 'darkroom' ? '#EDE8DF' : '#F3EFE8';
  const darkBandBg = theme === 'darkroom' ? '#0E0D0F' : '#171416';

  const heroParallax = Math.min(scrollProgress * 280, 120);
  const wordmarkShift = Math.min(scrollProgress * 180, 90);

  return (
    <div
      className={`app-shell ${grain ? 'has-grain' : ''} ${
        scanlines ? 'has-scanlines' : ''
      }`}
    >
      {/* Ambient optical layers */}
      <div className="grain-overlay" aria-hidden="true" />
      <div className="scanline-overlay" aria-hidden="true" />

      {/* Quiet viewfinder HUD */}
      <ViewfinderHUD
        visible={hud}
        scrollProgress={scrollProgress}
        activeSection={activeSection}
      />

      {/* Floating Liquid Glass navigation dock */}
      <NavigationDock
        activeSection={activeSection}
        scrollProgress={scrollProgress}
        inspectorOpen={inspectorOpen}
        onToggleInspector={() => setInspectorOpen((o) => !o)}
        onNavigate={handleNavigate}
      />

      {/* Retro-luxury suite properties inspector */}
      <SuiteInspector
        open={inspectorOpen}
        onClose={() => setInspectorOpen(false)}
        theme={theme}
        onThemeChange={setTheme}
        grain={grain}
        onToggleGrain={() => setGrain((g) => !g)}
        scanlines={scanlines}
        onToggleScanlines={() => setScanlines((s) => !s)}
        hud={hud}
        onToggleHud={() => setHud((h) => !h)}
      />

      <main>
        {/* ======================== HERO ======================== */}
        <section id="hero" className="hero">
          <ShaderBackdrop theme={theme} variant="hero" />
          <FilmPrismScene theme={theme} scrollProgress={scrollProgress} />

          <div className="container hero__inner">
            <div className="hero__topbar">
              <div className="hero__status">
                <span className="status-dot" />
                <span className="mono-xs">{EDITOR_PROFILE.availability.toUpperCase()}</span>
              </div>
              <div className="hero__coords mono-xs">
                <span>{EDITOR_PROFILE.location.toUpperCase()}</span>
                <span className="muted">·</span>
                <span>EDITION {EDITOR_PROFILE.reelYear}</span>
              </div>
            </div>

            <div className="hero__stage">
              {/* Oversized serif wordmark slicing behind portrait (CONTRAST / VOGUE inspo) */}
              <div
                className="hero__wordmark-bg"
                style={{ transform: `translate3d(0, ${-wordmarkShift * 0.45}px, 0)` }}
                aria-hidden="true"
              >
                <span>{EDITOR_PROFILE.moniker}</span>
              </div>

              {/* Centerpiece YUQI-inspired Cobalt Viewfinder Poster with Nauman's portrait */}
              <div
                className="hero__portrait-wrap hero__portrait-wrap--poster"
                style={{ transform: `translate3d(0, ${heroParallax * 0.28}px, 0)` }}
              >
                <HeroPoster
                  imageSrc={EDITOR_PROFILE.portrait || '/images/nauman-portrait.jpg'}
                  onOpenInspector={() => setInspectorOpen(true)}
                  onOpenShowreel={handleOpenShowreel}
                  onNavigateCuts={() => handleNavigate('cuts')}
                />
              </div>

              {/* Left Editorial Copy */}
              <div className="hero__col-left">
                <p className="eyebrow">
                  <StarGlint size={12} className="inline-star" />
                  FILM, RHYTHM &amp; COLOR
                </p>
                <h1 className="hero__headline">
                  Cuts that <em>breathe,</em>
                  <br />
                  frames that <em>linger.</em>
                </h1>
                <p className="hero__lead">
                  Independent video editor shaping music videos, luxury fashion
                  films, and analog-textured visual stories for artists who care
                  how a cut <em>feels</em>.
                </p>
              </div>

              {/* Right Interactive Reel Card */}
              <div className="hero__col-right">
                <LiquidGlass variant="panel" refraction={12} className="hero-reel-card">
                  <div className="hero-reel-card__top mono-xs">
                    <span>DIRECTOR&apos;S REEL</span>
                    <span>{EDITOR_PROFILE.reelDuration}</span>
                  </div>
                  <p className="hero-reel-card__title">
                    2026–27 Showreel<br />
                    <em>Selected Works</em>
                  </p>
                  <div className="hero-reel-card__actions">
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={handleOpenShowreel}
                    >
                      <PlayIcon size={13} />
                      <span>Screen Reel</span>
                    </button>
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => handleNavigate('cuts')}
                    >
                      <span>Archive</span>
                      <ArrowUpRight size={14} />
                    </button>
                  </div>
                </LiquidGlass>

                <div className="hero__palette-dots" aria-label="Inspo color palette">
                  {INSPO_PALETTE.slice(0, 5).map((sw) => (
                    <span
                      key={sw.hex}
                      className="palette-dot"
                      style={{ backgroundColor: sw.hex }}
                      title={`${sw.name} (${sw.hex})`}
                    />
                  ))}
                  <span className="mono-xs muted">PALETTE 01</span>
                </div>
              </div>
            </div>

            <div className="hero__scroll-hint mono-xs">
              <span>SCROLL TO SCRUB TIMELINE</span>
              <span className="scroll-line" />
            </div>
          </div>
        </section>

        {/* ======================== MARQUEE ======================== */}
        <div className="marquee-band" aria-label="Selected clients and collaborators">
          <div className="marquee-track">
            {[...EDITOR_PROFILE.credits, ...EDITOR_PROFILE.credits].map(
              (client, i) => (
                <span key={`${client}-${i}`} className="marquee-item">
                  <span>{client}</span>
                  <StarGlint size={12} className="marquee-star" />
                </span>
              )
            )}
          </div>
        </div>

        {/* Torn-paper divider into Archival Paper editorial band */}
        <TornPaperDivider topColor={heroBg} bottomColor={paperBg} accentStrip />

        {/* ======================== SELECTED CUTS (ARCHIVAL PAPER) ======================== */}
        <section id="cuts" className="section-paper cuts-section">
          <div className="container">
            {/* Editorial Manifesto Row */}
            <div className="manifesto reveal">
              <div className="manifesto__left">
                <p className="eyebrow eyebrow--dark">
                  <StarGlint size={12} className="inline-star inline-star--crimson" />
                  MANIFESTO · ISSUE 07
                </p>
                <h2 className="display-lg text-ink">
                  Editing is <em>invisible</em> choreography.
                </h2>
              </div>
              <div className="manifesto__right">
                <p className="manifesto__copy">
                  Inspired by printed magazines, 35mm contact sheets, late-night
                  cobalt trains, and early desktop editing suites—my timeline
                  balances high-fashion restraint with tactile imperfection.
                </p>
                <div className="manifesto__stats">
                  <div>
                    <span className="stat-num">48+</span>
                    <span className="stat-label mono-xs">FILMS &amp; REELS</span>
                  </div>
                  <div>
                    <span className="stat-num">07</span>
                    <span className="stat-label mono-xs">YRS IN SUITE</span>
                  </div>
                  <div>
                    <span className="stat-num">24</span>
                    <span className="stat-label mono-xs">FRAMES / SEC</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Hairline rule & Filter Header */}
            <div className="cuts-toolbar reveal">
              <div>
                <h3 className="cuts-heading">
                  Selected <em>Cuts</em>
                  <span className="cuts-count mono-xs">
                    ({String(filteredProjects.length).padStart(2, '0')})
                  </span>
                </h3>
              </div>
              <div className="filter-bar" role="tablist" aria-label="Filter projects by category">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={category === cat}
                    className={`filter-pill ${category === cat ? 'is-active' : ''}`}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Asymmetric Editorial Grid */}
            <div className="cuts-grid">
              {filteredProjects.map((project, idx) => {
                const isWide =
                  category === 'All' && project.featuredSpan === 'wide';
                return (
                  <article
                    key={project.id}
                    className={`cut-card reveal ${isWide ? 'cut-card--wide' : ''}`}
                    style={{ transitionDelay: `${(idx % 3) * 65}ms` }}
                  >
                    <button
                      type="button"
                      className="cut-card__btn"
                      onClick={() => setActiveProject(project)}
                      aria-label={`Open screening room for ${project.title}`}
                    >
                      <div className="cut-card__media">
                        <img
                          src={assetUrl(project.image)}
                          alt={`${project.title} — ${project.subtitle}`}
                          loading="lazy"
                        />
                        <div className="cut-card__scrim" />
                        <span
                          className="cut-card__accent-bar"
                          style={{ backgroundColor: project.accent }}
                        />
                        {/* Hover viewfinder corners */}
                        <span className="vf-mini vf-mini--tl" />
                        <span className="vf-mini vf-mini--tr" />
                        <span className="vf-mini vf-mini--bl" />
                        <span className="vf-mini vf-mini--br" />

                        <span className="cut-card__play">
                          <PlayIcon size={14} />
                          <span className="mono-xs">SCREEN</span>
                        </span>

                        <div className="cut-card__specs mono-xs">
                          <span>{project.aspect}</span>
                          <span>{project.runtime}</span>
                        </div>
                      </div>

                      <div className="cut-card__meta">
                        <div className="cut-card__meta-top">
                          <span className="mono-xs cut-card__index">
                            CUT {project.index} · {project.category.toUpperCase()}
                          </span>
                          <span className="mono-xs cut-card__year">
                            {project.year}
                          </span>
                        </div>
                        <div className="cut-card__title-row">
                          <h4 className="cut-card__title">{project.title}</h4>
                          <ArrowUpRight size={18} className="cut-card__arrow" />
                        </div>
                        <p className="cut-card__client">
                          {project.client} — <em>Dir. {project.director}</em>
                        </p>
                      </div>
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Torn-paper divider back into Darkroom Obsidian */}
        <TornPaperDivider topColor={paperBg} bottomColor={darkBandBg} flip />

        {/* ======================== ANALOG CONTACT SHEET ======================== */}
        <ContactSheet
          scrollVelocity={scrollVelocity}
          onSelectProject={handleSelectProjectById}
        />

        {/* ======================== EDITORIAL CRAFT ======================== */}
        <section id="craft" className="craft-section section-dark">
          <div className="container">
            <div className="section-head reveal">
              <div>
                <p className="eyebrow">
                  <StarGlint size={12} className="inline-star" />
                  POST-PRODUCTION SUITE &amp; PROCESS
                </p>
                <h2 className="display-md">
                  How the cut <em>comes together</em>
                </h2>
              </div>
              <p className="section-head__note">
                From rough assembly to theatrical master grade—every frame is
                treated like a print edition.
              </p>
            </div>

            <div className="craft-list">
              {CRAFT_CHAPTERS.map((chapter, idx) => (
                <article
                  key={chapter.code}
                  className="craft-row reveal"
                  style={{ transitionDelay: `${idx * 60}ms` }}
                >
                  <span className="craft-row__code mono-xs">{chapter.code}</span>
                  <div className="craft-row__main">
                    <span className="craft-row__eyebrow mono-xs">
                      {chapter.eyebrow}
                    </span>
                    <h3 className="craft-row__title">{chapter.title}</h3>
                    <p className="craft-row__desc">{chapter.description}</p>
                  </div>
                  <span className="craft-row__tools mono-xs">{chapter.tools}</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ======================== BOOKING / FILM SLATE FOOTER ======================== */}
        <footer id="contact" className="slate-footer">
          <ShaderBackdrop theme={theme} variant="footer" />

          <div className="container slate-footer__inner">
            <LiquidGlass variant="panel" refraction={12} className="slate-card reveal">
              <div className="slate-card__header mono-xs">
                <span>SLATE NO. 027 · BOOKINGS &amp; REPRESENTATION</span>
                <span className="slate-availability">
                  <span className="status-dot" />
                  {EDITOR_PROFILE.availability.toUpperCase()}
                </span>
              </div>

              <div className="slate-card__body">
                <h2 className="slate-headline">
                  Let&apos;s cut something
                  <br />
                  <em>unforgettable.</em>
                </h2>

                <div className="slate-actions">
                  <button
                    type="button"
                    className="btn-primary btn-primary--lg"
                    onClick={handleCopyEmail}
                  >
                    <CopyIcon size={15} />
                    <span>
                      {copiedEmail
                        ? 'Copied to clipboard'
                        : EDITOR_PROFILE.email}
                    </span>
                  </button>
                  <a
                    href={`mailto:${EDITOR_PROFILE.email}`}
                    className="btn-ghost btn-ghost--lg"
                  >
                    <span>Send Brief</span>
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>

              <div className="slate-card__grid mono-xs">
                <div>
                  <span className="slate-k">LOCATION</span>
                  <span className="slate-v">{EDITOR_PROFILE.location}</span>
                </div>
                <div>
                  <span className="slate-k">PIPELINE</span>
                  <span className="slate-v">Premiere · Resolve · AE</span>
                </div>
                <div>
                  <span className="slate-k">DELIVERY</span>
                  <span className="slate-v">ProRes 4444 · 4K · 16mm Scan</span>
                </div>
                <div className="slate-barcode-wrap">
                  <BarcodeMark height={28} />
                </div>
              </div>
            </LiquidGlass>

            <div className="footer-bottom">
              <div className="footer-socials">
                {EDITOR_PROFILE.socials.map((soc) => {
                  const isExternal = soc.href.startsWith('http');
                  return (
                    <a
                      key={soc.label}
                      href={soc.href}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noreferrer' : undefined}
                      className="footer-social-link mono-xs"
                    >
                      <span>{soc.label}</span>
                      <ArrowUpRight size={12} />
                    </a>
                  );
                })}
              </div>
              <p className="footer-colophon mono-xs">
                © {new Date().getFullYear()} {EDITOR_PROFILE.moniker} ·{' '}
                <a
                  href={assetUrl('admin/')}
                  style={{ color: 'inherit', textDecoration: 'none', opacity: 0.72 }}
                >
                  ADMIN
                </a>
              </p>
            </div>
          </div>
        </footer>
      </main>

      {/* Interactive Screening Room Modal */}
      <ScreeningRoomModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
        onNavigate={handleModalNavigate}
      />
    </div>
  );
}
