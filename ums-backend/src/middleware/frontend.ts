import path from 'node:path';
import express, { Router } from 'express';

/** Serves the built app, and index.html for every page the client-side router handles. */
export const serveFrontend = (folder: string): Router => {
  const router = Router();
  const root = path.resolve(folder);

  // File names in assets/ contain a hash of the content, so they never change.
  router.use('/assets', express.static(path.join(root, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
  router.use(express.static(root));
  router.get('/{*path}', (_req, res) => {
    res.sendFile('index.html', { root });
  });
  return router;
};
