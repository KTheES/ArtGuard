import {runtimeConfigScript} from '../frontend/runtime-config.mjs';

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    const headers = {'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'};
    if (path === '/health') {
      return Response.json({status: 'ok', service: 'artguard-edge', backend: 'not-configured'}, {headers});
    }
    if (path === '/runtime-config.js') {
      return new Response(runtimeConfigScript(env), {
        headers: {...headers, 'Content-Type': 'application/javascript; charset=utf-8'},
      });
    }
    if (path.startsWith('/api/')) {
      return Response.json({success: false, error: {
        code: 'BACKEND_NOT_CONFIGURED',
        message: 'This deployment hosts the frontend and feature configuration. The application backend is not deployed.',
      }}, {status: 503, headers});
    }
    return env.ASSETS.fetch(request);
  },
};
