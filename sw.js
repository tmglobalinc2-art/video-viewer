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
  if (m) e.respondWith(stream(m[1], e, +u.searchParams.get("size") || 0));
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

// Safari's player needs each piece labelled with "Content-Range: bytes start-end/size" and "Content-Length".
// Google sends them, but the browser hides them from this helper (they aren't shared across sites), so the
// helper labels the piece itself: it knows the range the player asked for and the file's size.
function labelled(r, range, size) {
  if (!size || r.status !== 206) return r;
  const m = /^bytes=(\d+)-(\d*)$/.exec(range || "");
  if (!m) return r;
  const start = +m[1], end = Math.min(m[2] ? +m[2] : size - 1, size - 1);
  return new Response(r.body, {status: 206, statusText: "Partial Content", headers: {
    "Content-Type": r.headers.get("Content-Type") || "video/mp4", "Accept-Ranges": "bytes",
    "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1)}});
}

async function stream(id, e, size) {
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
  const out = labelled(r, e.request.headers.get("Range"), size);
  seen.push({range: e.request.headers.get("Range") || "(none)", status: out.status,
             type: out.headers.get("Content-Type"), crange: out.headers.get("Content-Range"), redirected: r.redirected});
  if (seen.length > 20) seen.shift();
  return out;
}
