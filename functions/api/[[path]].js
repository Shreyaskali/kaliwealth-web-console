// Pages Function: same-origin /api/* proxy -> kaliwealth-web-api worker.
// Keeps the httpOnly session cookie first-party (no CORS).
export async function onRequest(ctx) {
  const origin = (ctx.env.API_ORIGIN ?? "https://kaliwealth-web-api.kaliwealth-in.workers.dev").replace(/\/$/, "");
  const url = new URL(ctx.request.url);
  const target = `${origin}${url.pathname}${url.search}`;
  const headers = new Headers(ctx.request.headers);
  headers.set("x-forwarded-host", url.hostname);
  const init = {
    method: ctx.request.method,
    headers,
    redirect: "manual",
  };
  if (!["GET", "HEAD"].includes(ctx.request.method) && ctx.request.body) {
    init.body = ctx.request.body;
  }
  const res = await fetch(target, init);
  const responseHeaders = new Headers(res.headers);
  responseHeaders.set("Cache-Control", "no-store");
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: responseHeaders });
}
