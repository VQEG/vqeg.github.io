import dashboard from './dashboard.html';
import { authenticate } from './auth.mjs';
import { handle } from './service.mjs';

export default {
  async fetch(request, env) {
    try {
      const management = new URL(request.url).pathname.startsWith('/manage');
      const user = management ? await authenticate(request, env) : null;
      if (user instanceof Response) return user;
      return await handle(request, env, user, dashboard);
    } catch {
      return new Response('Archive unavailable.', { status: 503, headers: { 'Cache-Control': 'no-store' } });
    }
  },
};
