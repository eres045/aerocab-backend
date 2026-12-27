import http from 'http';
import { createApp } from './app';
import { env } from './config/env';
import { initSockets } from './sockets';

const app = createApp();
const server = http.createServer(app);
initSockets(server);

server.listen(env.PORT, () => {
  console.log(
    `[AeroCab Backend] listening on http://localhost:${env.PORT} (${env.NODE_ENV})`
  );
});
