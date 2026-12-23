import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GRADE_LOOKS } from '../data/projects';
import type { CutProject } from '../data/projects';
import { LiquidGlass } from './LiquidGlass';
import {
  ChevronIcon,
  CloseIcon,
  PauseIcon,
  PlayIcon,
  StarGlint,
} from './EditorialIcons';
import { formatTimecode } from '../lib/timecode';
import { assetUrl, getVimeoEmbedUrl } from '../lib/video';

interface ScreeningRoomModalProps {
  project: CutProject | null;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
}

const VIMEO_ORIGIN = 'https://player.vimeo.com';

/**
 * Unified Liquid Glass Screening Room:
 * - Streams chromeless, looping Vimeo video (controls=0&loop=1, no end screen)
 *   driven by our own Play/Pause, Mute, Scrubbable Waveform Timeline, Cut Markers,
 *   and Fullscreen controls via Vimeo's native postMessage API.
 * - Seamlessly falls back to an animated still preview when no Vimeo URL is set.
 */
export const ScreeningRoomModal: React.FC<ScreeningRoomModalProps> = ({
  project,
  onClose,
  onNavigate,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const monitorRef = useRef<HTMLDivElement>(null);

  const vimeoUrl = useMemo(
    () => getVimeoEmbedUrl(project?.videoUrl),
    [project?.videoUrl]
  );

  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [activeLookId, setActiveLookId] = useState(GRADE_LOOKS[0].id);

  const postVimeo = useCallback((method: string, value?: unknown) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    const msg = value === undefined ? { method } : { method, value };
    win.postMessage(JSON.stringify(msg), VIMEO_ORIGIN);
  }, []);

  // Reset state whenever project changes
  useEffect(() => {
    if (!project) return;
    setProgress(vimeoUrl ? 0 : 0.06);
    setPlaying(true);
    setMuted(false);
    setVideoDuration(project.durationSec || 0);
    setActiveLookId(GRADE_LOOKS[0].id);
  }, [project?.id, project?.durationSec, vimeoUrl]);

  // Listen to Vimeo native postMessage events (ready, timeupdate, play, pause)
  useEffect(() => {
    if (!project || !vimeoUrl) return;

    const subscribe = () => {
      postVimeo('addEventListener', 'timeupdate');
      postVimeo('addEventListener', 'play');
      postVimeo('addEventListener', 'pause');
      postVimeo('addEventListener', 'ended');
      postVimeo('getDuration');
    };

    const onMessage = (event: MessageEvent) => {
      if (!/^https?:\/\/([^/]+\.)?vimeo\.com$/.test(event.origin)) return;
      let payload: any;
      try {
        payload = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
      } catch {
        return;
      }
      if (!payload) return;

      if (payload.event === 'ready') {
        subscribe();
      } else if (payload.event === 'timeupdate' && payload.data) {
        if (typeof payload.data.duration === 'number' && payload.data.duration > 0) {
          setVideoDuration(payload.data.duration);
        }
        if (typeof payload.data.percent === 'number') {
          setProgress(payload.data.percent);
        }
      } else if (payload.method === 'getDuration' && typeof payload.value === 'number' && payload.value > 0) {
        setVideoDuration(payload.value);
      } else if (payload.event === 'play') {
        setPlaying(true);
      } else if (payload.event === 'pause') {
        setPlaying(false);
      }
    };

    window.addEventListener('message', onMessage);
    const iframe = iframeRef.current;
    iframe?.addEventListener('load', subscribe);

    return () => {
      window.removeEventListener('message', onMessage);
      iframe?.removeEventListener('load', subscribe);
    };
  }, [project, vimeoUrl, postVimeo]);

  // Simulated motion preview timer only when no Vimeo video is attached
  useEffect(() => {
    if (!project || vimeoUrl || !playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setProgress((prev) => {
        const next = prev + dt / Math.max(project.durationSec * 0.25, 24);
        return next >= 1 ? 0 : next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [project, vimeoUrl, playing]);

  const togglePlay = useCallback(() => {
    if (vimeoUrl) {
      postVimeo(playing ? 'pause' : 'play');
      setPlaying((p) => !p);
    } else {
      setPlaying((p) => !p);
    }
  }, [vimeoUrl, playing, postVimeo]);

  const toggleMute = useCallback(() => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (vimeoUrl) {
      postVimeo('setVolume', nextMuted ? 0 : 1);
    }
  }, [muted, vimeoUrl, postVimeo]);

  const toggleFullscreen = useCallback(() => {
    const el = monitorRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === ' ') {
        e.preventDefault();
        togglePlay();
      } else if (e.key.toLowerCase() === 'm' && vimeoUrl) {
        toggleMute();
      } else if (e.key === 'ArrowRight') onNavigate('next');
      else if (e.key === 'ArrowLeft') onNavigate('prev');
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [project, vimeoUrl, onClose, onNavigate, togglePlay, toggleMute]);

  const activeLook = useMemo(
    () => GRADE_LOOKS.find((l) => l.id === activeLookId) ?? GRADE_LOOKS[0],
    [activeLookId]
  );

  const waveformBars = useMemo(() => {
    if (!project) return [];
    const seedChar = project.index.charCodeAt(project.index.length - 1) || 7;
    return Array.from({ length: 72 }, (_, i) => {
      const seed = (i + 1) * (seedChar + 7);
      const wave = Math.abs(Math.sin(seed * 0.37) * Math.cos(i * 0.21));
      return 18 + Math.round(wave * 78);
    });
  }, [project]);

  if (!project) return null;

  const totalSec = videoDuration || project.durationSec || 1;
  const currentSec = progress * totalSec;
  const activeTimecode = formatTimecode(currentSec, project.fps);
  const totalTimecode = formatTimecode(totalSec, project.fps);
  const nearestCut = !vimeoUrl
    ? project.cutMarkers?.find((m) => Math.abs(m - progress) < 0.015)
    : undefined;

  const handleScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    setProgress(ratio);
    if (vimeoUrl) {
      postVimeo('setCurrentTime', ratio * totalSec);
    }
  };

  return (
    <div
      className="screening-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Screening room: ${project.title}`}
      onClick={onClose}
    >
      <LiquidGlass
        variant="modal"
        refraction={10}
        className="screening-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header bar */}
        <div className="screening-header">
          <div className="screening-header__left">
            <span className="screening-rec" />
            <span className="mono-xs">SCREENING ROOM · CUT {project.index}</span>
            <span className="screening-dot">·</span>
            <span className="mono-xs">{project.format}</span>
          </div>

          <div className="screening-header__actions">
            <button
              type="button"
              className="icon-btn"
              onClick={() => onNavigate('prev')}
              aria-label="Previous cut"
            >
              <ChevronIcon direction="left" size={16} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => onNavigate('next')}
              aria-label="Next cut"
            >
              <ChevronIcon direction="right" size={16} />
            </button>
            <button
              type="button"
              className="icon-btn icon-btn--close"
              onClick={onClose}
              aria-label="Close screening room"
            >
              <CloseIcon size={16} />
            </button>
          </div>
        </div>

        <div className="screening-grid">
          {/* Monitor Canvas */}
          <div className="screening-monitor-col">
            <div
              ref={monitorRef}
              className={`screening-monitor ${vimeoUrl ? 'screening-monitor--vimeo' : ''} ${playing ? 'is-playing' : ''}`}
            >
              {vimeoUrl ? (
                <>
                  <iframe
                    ref={iframeRef}
                    key={vimeoUrl}
                    src={vimeoUrl}
                    title={project.title}
                    className="screening-vimeo-iframe"
                    style={{ filter: activeLook.filter }}
                    allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                    allowFullScreen
                  />
                  {/* Transparent surface click toggles play/pause cleanly with zero Vimeo chrome */}
                  <button
                    type="button"
                    className="monitor-play-overlay monitor-play-overlay--vimeo"
                    onClick={togglePlay}
                    aria-label={playing ? 'Pause film' : 'Play film'}
                  >
                    <span className="monitor-play-badge">
                      {playing ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
                    </span>
                  </button>
                </>
              ) : (
                <>
                  <img
                    src={assetUrl(project.image)}
                    alt={project.title}
                    className="screening-monitor__img"
                    style={{
                      filter: activeLook.filter,
                      transform: `scale(${(1.04 + Math.sin(progress * Math.PI * 2) * 0.035).toFixed(3)}) translate3d(${(Math.cos(progress * Math.PI * 2) * 1.1).toFixed(2)}%, ${(Math.sin(progress * Math.PI * 4) * 0.5).toFixed(2)}%, 0)`,
                    }}
                  />
                  <div
                    className="screening-monitor__tint"
                    style={{ backgroundColor: activeLook.tint }}
                  />
                  <div className="screening-monitor__scan" />
                  <div className={`screening-monitor__flash ${nearestCut !== undefined ? 'is-hit' : ''}`} />
                  <div className="monitor-hud">
                    <div className="monitor-hud__top">
                      <span>{project.aspect}</span>
                      <span>{activeLook.lutCode}</span>
                    </div>
                    <div className="monitor-hud__bottom">
                      <span>TC {activeTimecode}</span>
                      <span>{project.fps}.00 FPS</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="monitor-play-overlay"
                    onClick={togglePlay}
                    aria-label={playing ? 'Pause preview' : 'Play preview'}
                  >
                    <span className="monitor-play-badge">
                      {playing ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
                    </span>
                  </button>
                </>
              )}
            </div>

            {/* Unified Custom Player Controls + Scrubbable Timeline */}
            <div className="timeline-box">
              <div className="timeline-controls">
                <button
                  type="button"
                  className="timeline-play-btn"
                  onClick={togglePlay}
                >
                  {playing ? <PauseIcon size={13} /> : <PlayIcon size={13} />}
                  <span>{playing ? 'Pause' : 'Play'}</span>
                </button>

                {vimeoUrl && (
                  <>
                    <button
                      type="button"
                      className="look-pill"
                      onClick={toggleMute}
                      aria-label={muted ? 'Unmute video' : 'Mute video'}
                    >
                      {muted ? 'Sound Off' : 'Sound On'}
                    </button>
                    <button
                      type="button"
                      className="look-pill"
                      onClick={toggleFullscreen}
                      aria-label="Toggle fullscreen"
                    >
                      Full
                    </button>
                  </>
                )}

                <span className="mono-xs timeline-tc">
                  {activeTimecode} <span className="muted">/ {totalTimecode}</span>
                </span>

                <div className="timeline-look-strip">
                  {GRADE_LOOKS.map((look) => (
                    <button
                      key={look.id}
                      type="button"
                      className={`look-pill ${activeLookId === look.id ? 'is-active' : ''}`}
                      onClick={() => setActiveLookId(look.id)}
                    >
                      {look.label}
                    </button>
                  ))}
                </div>
              </div>

              <div
                className="timeline-track"
                onClick={handleScrub}
                role="slider"
                aria-label="Video timeline scrubber"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress * 100)}
                tabIndex={0}
              >
                <div className="timeline-waveform" aria-hidden="true">
                  {waveformBars.map((h, i) => {
                    const ratio = i / waveformBars.length;
                    return (
                      <span
                        key={i}
                        className={ratio <= progress ? 'is-played' : ''}
                        style={{ height: `${h}%` }}
                      />
                    );
                  })}
                </div>

                {(project.cutMarkers ?? []).map((marker, idx) => (
                  <span
                    key={idx}
                    className="timeline-cut-marker"
                    style={{ left: `${marker * 100}%` }}
                    title={`Edit cut ${idx + 1}`}
                  />
                ))}

                <div
                  className="timeline-playhead"
                  style={{ left: `${progress * 100}%` }}
                />
              </div>

              <div className="timeline-foot mono-xs">
                <span>
                  {vimeoUrl
                    ? 'LOOPING PLAYBACK · NO END SCREEN · CLICK WAVEFORM TO SCRUB'
                    : 'PREVIEW STILL · ADD A VIMEO URL IN /ADMIN TO STREAM VIDEO'}
                </span>
                <span>SPACE PLAY/PAUSE{vimeoUrl ? ' · M MUTE' : ''} · ←/→ SWITCH</span>
              </div>
            </div>
          </div>

          {/* Credits & Editorial Notes */}
          <div className="screening-info-col">
            <p className="eyebrow">
              <StarGlint size={11} className="inline-star" />
              {project.category.toUpperCase()} · {project.year}
            </p>
            <h2 className="screening-title">{project.title}</h2>
            <p className="screening-subtitle">{project.subtitle}</p>
            <p className="screening-synopsis">{project.synopsis}</p>

            <blockquote className="screening-note">
              <span className="mono-xs">EDITOR&apos;S NOTE</span>
              <p>&ldquo;{project.notes}&rdquo;</p>
            </blockquote>

            <dl className="screening-specs">
              <div>
                <dt>Client</dt>
                <dd>{project.client}</dd>
              </div>
              <div>
                <dt>Director</dt>
                <dd>{project.director}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>{project.role}</dd>
              </div>
              <div>
                <dt>Runtime</dt>
                <dd>
                  {project.runtime} ({project.fps}fps)
                </dd>
              </div>
              <div>
                <dt>Format</dt>
                <dd>{project.format}</dd>
              </div>
              <div>
                <dt>Pipeline</dt>
                <dd>{(project.suite ?? []).join(' · ')}</dd>
              </div>
            </dl>

            <div className="screening-tags">
              {(project.tags ?? []).map((tag) => (
                <span key={tag} className="tag-chip">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </LiquidGlass>
    </div>
  );
};
