import { Server } from '@hapi/hapi';
import { register, login } from './auth.controller';

export function registerAuthRoutes(server: Server) {
  server.route({
    method: 'POST',
    path: '/auth/register',
    options: {
      auth: false,
    },
    handler: register,
  });

  server.route({
    method: 'POST',
    path: '/auth/login',
    options: {
      auth: false,
    },
    handler: login,
  });
}
