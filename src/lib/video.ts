/**
 * Converts a Vimeo link, unlisted Vimeo share URL, player URL, or numeric ID
 * into a chromeless, looping Vimeo embed URL (no controls, no end screen).
 * Note: Vimeo fully hides controls on paid plans (Starter/Standard/Plus+);
 * on free plans, Vimeo may still display minimal native controls.
 */
export function getVimeoEmbedUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (/^\d{6,12}$/.test(trimmed)) {
    return buildPlayerUrl(trimmed);
  }

  try {
    const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    if (!host.endsWith('vimeo.com')) return null;

    const parts = url.pathname.split('/').filter(Boolean);
    const idIndex = parts.findIndex((p) => /^\d{6,12}$/.test(p));
    if (idIndex === -1) return null;

    const videoId = parts[idIndex];
    let hash = url.searchParams.get('h') ?? '';
    const nextSeg = parts[idIndex + 1];
    if (!hash && nextSeg && /^[a-zA-Z0-9]{6,16}$/.test(nextSeg)) {
      hash = nextSeg;
    }

    return buildPlayerUrl(videoId, hash || undefined);
  } catch {
    return null;
  }
}

function buildPlayerUrl(id: string, hash?: string): string {
  const params = new URLSearchParams({
    autoplay: '1',
    loop: '1',
    controls: '0',
    title: '0',
    byline: '0',
    portrait: '0',
    badge: '0',
    autopause: '0',
    pip: '0',
    playsinline: '1',
    dnt: '1',
    color: '9e1b1e',
  });
  if (hash) params.set('h', hash);
  return `https://player.vimeo.com/video/${id}?${params.toString()}`;
}

/**
 * Resolves public asset paths cleanly for both root custom domains (niveaaa.in)
 * and GitHub Pages project subpaths (niveaaa.github.io/niveaaa.in/).
 */
export function assetUrl(path: string): string {
  if (!path) return '';
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) {
    return path;
  }
  const clean = path.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${clean}`;
}
