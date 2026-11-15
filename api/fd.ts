import { forwardFd } from '../server/fd.js';

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const fromPath = url.pathname.replace(/^\/api\/fd\/?/, '');
  const path = (url.searchParams.get('path') || fromPath).replace(/^\/|\/$/g, '');
  const r = await forwardFd(path, url.searchParams, process.env.FOOTBALL_DATA_KEY);
  return new Response(r.body, {
    status: r.status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': r.cache },
  });
}
