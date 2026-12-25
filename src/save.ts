import { direction } from "./conflict";
import { type Game, start } from "./game";
export const initial = () => ({
  version: 1,
  career: start("Career"),
  run: null as Game | null,
  best: 0,
  revision: crypto.randomUUID() as string,
  time: Date.now(),
  base: "",
  owner: "",
});
export type Save = ReturnType<typeof initial>;
const db = new Promise<IDBDatabase>((ok, no) => {
  const r = indexedDB.open("beacon", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("saves");
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});
export async function read(key = "active"): Promise<Save | undefined> {
  if (key === "active") {
    const pending = localStorage.getItem("beacon-pending");
    if (pending) return JSON.parse(pending);
  }
  const r = (await db).transaction("saves").objectStore("saves").get(key);
  return new Promise((ok, no) => {
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
}
export async function write(s: Save, key = "active") {
  const snapshot = JSON.stringify(s);
  // A reload can abort an IndexedDB transaction after the UI already shows the team.
  if (key === "active")
    try {
      localStorage.setItem("beacon-pending", snapshot);
    } catch {}
  const t = (await db).transaction("saves", "readwrite");
  t.objectStore("saves").put(JSON.parse(snapshot), key);
  return new Promise<void>((ok, no) => {
    t.oncomplete = () => {
      if (
        key === "active" &&
        localStorage.getItem("beacon-pending") === snapshot
      )
        localStorage.removeItem("beacon-pending");
      ok();
    };
    t.onabort = () => no(t.error);
  });
}
const url = import.meta.env.VITE_SUPABASE_URL,
  key = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const cloud =
  url && key
    ? import("@supabase/supabase-js").then(({ createClient }) =>
        createClient(url, key),
      )
    : null;
export async function sync(s: Save) {
  const client = await cloud;
  if (!client) return;
  const user = (await client.auth.getSession()).data.session?.user;
  if (!user) return;
  const uid = user.id;
  if (s.owner && s.owner !== uid)
    throw Error("This save is linked to another account.");
  const table = () => client.from("beacon_saves");
  const { data, error } = await table()
    .select("payload")
    .eq("id", uid)
    .maybeSingle();
  if (error) throw error;
  const remote = data?.payload as Save | undefined;
  if (remote && remote.version !== 1)
    throw Error("Update required for this save");
  const action = direction(s, remote);
  if (remote && (action === "download" || action === "compare")) {
    return { remote, conflict: action === "compare" };
  }
  const next = { ...s, owner: uid, base: s.revision };
  if (action === "upload") {
    const row = { id: uid, revision: s.revision, payload: next };
    const r = await (
      remote
        ? table().update(row).eq("id", uid).eq("revision", s.base)
        : table().insert(row)
    )
      .select("revision")
      .single();
    if (r.error) throw Error("Sync interrupted. Retry to compare versions.");
  }
  return { next };
}
