import http from 'http';
import { createApp } from './app';
import { env } from './config/env';
import { initSockets } from './sockets';
import { db } from './store/db';

async function bootstrap() {
  await db.init();
  const app = createApp();
  const server = http.createServer(app);
  initSockets(server);

  server.listen(env.PORT, () => {
    console.log(
      `[AeroCab Backend] listening on http://localhost:${env.PORT} (${env.NODE_ENV}, db=${db.mode})`
    );
  });
}

bootstrap().catch((err) => {
  console.error('[AeroCab Backend] Fatal startup error:', err);
  process.exit(1);
});
