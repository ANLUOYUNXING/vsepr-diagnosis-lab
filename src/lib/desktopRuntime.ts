/**
 * True only inside the packaged Electron shell. The preload script exposes a
 * narrow, read-only bridge; normal browsers have no `goujianDesktop` global.
 */
export function isDesktopApp(): boolean {
  if (typeof window === 'undefined') return false;
  const bridge = (window as Window & { goujianDesktop?: { runtime?: string } }).goujianDesktop;
  return bridge?.runtime === 'electron';
}
