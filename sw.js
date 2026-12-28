// Video Viewer's helper that runs in the background of the page (a "service worker").
// The page's video player asks for /drive-video/<file id>. A video player can't log in to Google Drive by itself,
// so this helper passes each request on to Google Drive with the person's sign-in attached, piece by piece
// (the player asks for parts of the file as you watch or jump ahead). Nothing is stored here.
let token = null, api = "https://www.googleapis.com";
const seen = [];  // the last few video requests, for the page's ?test details

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("message", e => {
  if (e.data && e.data.type === "token") { token = e.data.token; api = e.data.api || api; }
  if (e.data && e.data.type === "seen" && e.ports[0]) e.ports[0].postMessage(seen.slice(-4));
});

self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  const m = u.origin === location.origin && u.pathname.match(/\/drive-video\/([\w-]+)$/);
  if (m) e.respondWith(stream(m[1], e));
});

// The browser may stop this helper when idle and forget the sign-in: then ask the page for it again
async function askPage(e, fresh) {
  const c = (e.clientId && await self.clients.get(e.clientId)) ||
            (await self.clients.matchAll({type: "window"}))[0];
  if (!c) return;
  const d = await new Promise(res => {
    const ch = new MessageChannel();
    ch.port1.onmessage = ev => res(ev.data);
    c.postMessage({type: "need-token", fresh}, [ch.port2]);
    setTimeout(() => res(null), 8000);
  });
  if (d && d.token) { token = d.token; api = d.api || api; }
}

async function stream(id, e) {
  if (!token) await askPage(e, false);
  const go = () => {
    const headers = {Authorization: "Bearer " + token};
    const range = e.request.headers.get("Range");
    if (range) headers.Range = range;
    return fetch(`${api}/drive/v3/files/${id}?alt=media&supportsAllDrives=true`, {headers});
  };
  let r;
  try {
    r = await go();
    if (r.status === 401) { await askPage(e, true); r = await go(); }  // the sign-in ran out (after an hour)
  } catch (err) {
    seen.push({range: e.request.headers.get("Range") || "(none)", error: String(err)});
    throw err;
  }
  seen.push({range: e.request.headers.get("Range") || "(none)", status: r.status,
             type: r.headers.get("Content-Type"), crange: r.headers.get("Content-Range"), redirected: r.redirected});
  if (seen.length > 20) seen.shift();
  return r;
}
