import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * How the server (src/server.ts) delivers the pages.
 *
 * `Client` means that the browser draws every page. The server cannot do it, because it does not have
 * the login tokens: those are saved in the browser.
 *
 * A future public page without login could use RenderMode.Prerender or RenderMode.Server. Add it above
 * the `**` entry.
 */
export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    renderMode: RenderMode.Client,
  },
];
