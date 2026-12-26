import { readdirSync, writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const paths = [
  "/",
  "/index.html",
  ...readdirSync("public")
    .filter((f) => /\.(svg|wav|mp3)$/.test(f) || f === "incidents.png")
    .map((f) => "/" + f),
  ...readdirSync("dist/assets").map((f) => "/assets/" + f),
];
const hash = createHash("sha256");
for (const path of paths)
  hash.update(readFileSync("dist" + (path === "/" ? "/index.html" : path)));
writeFileSync(
  "dist/sw.js",
  `const name="beacon-${hash.digest("hex").slice(0, 16)}",paths=${JSON.stringify(paths)};
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(paths))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('beacon-')&&k!==name).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(url.origin===location.origin&&e.request.method==='GET'&&paths.includes(url.pathname))
 e.respondWith(caches.open(name).then(c=>c.match(url.pathname)).then(r=>r||fetch(e.request)))
});`,
);
