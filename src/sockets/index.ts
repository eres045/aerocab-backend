import { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { env } from '../config/env';

let io: SocketIOServer | null = null;

export function initSockets(server: HttpServer): SocketIOServer {
  io = new SocketIOServer(server, {
    cors: {
      origin: env.NODE_ENV === 'production' ? env.CORS_ORIGINS : '*',
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    socket.on('ride:join', (rideId: string) => {
      if (rideId) socket.join(`ride:${rideId}`);
    });

    socket.on('admin:join', () => {
      socket.join('admins');
    });

    socket.on(
      'driver:location',
      (payload: { driverId: string; lat: number; lng: number; rideId?: string }) => {
        if (!payload?.driverId) return;
        io?.to('admins').emit('driver:location', payload);
        if (payload.rideId) {
          io?.to(`ride:${payload.rideId}`).emit('driver:location', payload);
        }
      }
    );
  });

  return io;
}

export function getIO(): SocketIOServer | null {
  return io;
}
