import type { Save } from "./save";
import { direction } from "./conflict";

export const slot = "beacon-cloud-code";
export async function requestVault(method: string, code = "", save?: Save) {
  const response = await fetch("/api/saves", {
    method,
    cache: "no-store",
    headers: {
      ...(code ? { Authorization: "Bearer " + code } : {}),
      ...(save ? { "Content-Type": "application/json" } : {}),
    },
    body: save ? JSON.stringify(save) : undefined,
  });
  const value = await response.json();
  if (!response.ok) throw Error(value.error || "Storage unavailable");
  return value;
}
export async function syncVault(s: Save) {
  const code = localStorage.getItem(slot);
  if (!code) return;
  const remote: Save = await requestVault("GET", code);
  if (remote.version !== 1) throw Error("Update required for this save.");
  const action = direction(s, remote);
  if (action === "download" || action === "compare")
    return { remote, conflict: action === "compare" };
  if (action === "upload") await requestVault("PUT", code, s);
  return { next: { ...s, base: s.revision, owner: "" } };
}
