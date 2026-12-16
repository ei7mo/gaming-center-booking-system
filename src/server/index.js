import path from 'node:path';
import { createApp } from './app.js';
import { openDatabase, closeDatabase } from './db.js';

const port = Number(process.env.PORT || 3001);
const db = openDatabase();
const app = createApp({ db, serveStatic: path.resolve(process.cwd(), 'dist') });

const server = app.listen(port, () => {
  console.log(`Gaming Center Booking API listening on http://localhost:${port}`);
});

function shutdown() {
  server.close(() => {
    closeDatabase(db);
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
