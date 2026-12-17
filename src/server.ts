import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

app.disable('x-powered-by');

/** Fișierele statice din /browser (JS, CSS, fonturi), cu cache lung: au hash în nume. */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/** Restul cererilor le randează Angular (SSR). */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

/**
 * Pornește serverul când fișierul e rulat direct (node server.mjs), sub pm2,
 * sau sub iisnode (care dă în PORT un named pipe).
 */
if (isMainModule(import.meta.url) || process.env['pm_id'] || process.env['IISNODE_VERSION']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }
    console.log(`Autenticul SSR pornit pe ${port}`);
  });
}

/** Handler-ul folosit de Angular CLI (ng serve) și de platforme serverless. */
export const reqHandler = createNodeRequestHandler(app);
