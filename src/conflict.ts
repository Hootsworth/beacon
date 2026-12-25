type Revision = { revision: string; base: string };
export function direction(local: Revision, remote?: Revision) {
  if (!remote) return "upload";
  if (local.revision === remote.revision) return "current";
  if (remote.revision === local.base) return "upload";
  if (local.base === local.revision) return "download";
  return "compare";
}
