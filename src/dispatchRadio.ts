export const STATION_NAME = "Dispatch Radio";

export type RadioEntry = {
  title: string;
  artist: string;
  query: string;
  trackId: number;
};

export type RadioTrack = {
  id: number;
  title: string;
  artist: string;
  previewUrl: string;
  artwork?: string;
};

export type ItunesResult = {
  wrapperType?: string;
  kind?: string;
  trackId?: number;
  trackName?: string;
  artistName?: string;
  previewUrl?: string;
  artworkUrl60?: string;
};

// All 20 requested tracks resolved against the free iTunes Search/Lookup API.
export const PLAYLIST: RadioEntry[] = [
  {
    title: "Kissing Someone Else",
    artist: "Caroline Kingsbury",
    query: "Kissing Someone Else Caroline Kingsbury",
    trackId: 1533848809,
  },
  {
    title: "Homeless in Heathrow",
    artist: "Fartbarf",
    query: "Homeless in Heathrow Fartbarf",
    trackId: 805809486,
  },
  {
    title: "POUND CAKE",
    artist: "THOT SQUAD",
    query: "POUND CAKE THOT SQUAD",
    trackId: 1751359930,
  },
  {
    title: "HOES DEPRESSED",
    artist: "THOT SQUAD",
    query: "HOES DEPRESSED THOT SQUAD",
    trackId: 1751396430,
  },
  {
    title: "Seasons (Waiting on You), BADBADNOTGOOD Reinterpretation",
    artist: "Future Islands, BADBADNOTGOOD",
    query: "Seasons Waiting on You BADBADNOTGOOD Future Islands",
    trackId: 942648419,
  },
  {
    title: "Little Light",
    artist: "Deep Dreem",
    query: "Little Light Deep Dreem",
    trackId: 1633158307,
  },
  {
    title: "Feel the Way I Do",
    artist: "Primer",
    query: "Feel the Way I Do Primer",
    trackId: 1599218120,
  },
  {
    title: "Impossible Thoughts",
    artist: "Primer",
    query: "Impossible Thoughts Primer",
    trackId: 1599218113,
  },
  {
    title: "Capsize",
    artist: "Big Black Delta",
    query: "Capsize Big Black Delta",
    trackId: 1711668486,
  },
  {
    title: "Savage",
    artist: "Ben Khan",
    query: "Savage Ben Khan",
    trackId: 843286458,
  },
  {
    title: "THE CIRCLES",
    artist: "gen beamish",
    query: "THE CIRCLES gen beamish",
    trackId: 1812991975,
  },
  {
    title: "6am",
    artist: "Channel Tres",
    query: "6am Channel Tres",
    trackId: 1651461031,
  },
  {
    title: "Ugly but Kawaii (feat. Awkwafina)",
    artist: "Rekstizzy",
    query: "Ugly but Kawaii Rekstizzy",
    trackId: 1071959421,
  },
  {
    title: "Shoulder",
    artist: "Unicornicopia",
    query: "Shoulder Unicornicopia",
    trackId: 1793251655,
  },
  {
    title: "Radio",
    artist: "Bershy",
    query: "Radio Bershy",
    trackId: 1640300200,
  },
  {
    title: "4U",
    artist: "Bershy",
    query: "4U Bershy",
    trackId: 1736265436,
  },
  {
    title: "Sixty Seconds",
    artist: "Bershy",
    query: "Sixty Seconds Bershy",
    trackId: 1486680934,
  },
  {
    title: "Say Fire",
    artist: "Bershy",
    query: "Say Fire Bershy",
    trackId: 1460337186,
  },
  {
    title: "Provider",
    artist: "Bershy",
    query: "Provider Bershy",
    trackId: 1555749218,
  },
  {
    title: "Bitch (Flambae's Version)",
    artist: "Lance Cantstopolis",
    query: "Bitch Flambae's Version Lance Cantstopolis",
    trackId: 6778035320,
  },
];

const ALLOWED_IDS = new Set(PLAYLIST.map((p) => p.trackId));

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’'`]/g, "")
    .replace(/\(feat\.[^)]*\)/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function matchEntry(entry: RadioEntry, item: ItunesResult): boolean {
  if (!item.previewUrl || !item.trackId || !item.trackName || !item.artistName)
    return false;
  if (item.trackId === entry.trackId) return true;
  const entryTitle = normalize(entry.title.split(",")[0]);
  const entryArtist = normalize(entry.artist.split(",")[0]);
  const itemTitle = normalize(item.trackName);
  const itemArtist = normalize(item.artistName);
  return (
    (itemTitle === entryTitle || itemTitle.startsWith(entryTitle)) &&
    itemArtist.includes(entryArtist)
  );
}

export function shuffleOrder(
  count: number,
  lastIndex = -1,
  rand: () => number = Math.random,
): number[] {
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (order.length > 1 && order[0] === lastIndex) {
    const swap = 1 + Math.floor(rand() * (order.length - 1));
    [order[0], order[swap]] = [order[swap], order[0]];
  }
  return order;
}

export function targetVolume(
  musicLevel: number,
  opts: { muted: boolean; ducked: boolean; quiet: boolean; paused: boolean },
): number {
  if (opts.muted || opts.paused || musicLevel <= 0) return 0;
  const clamped = Math.min(1, Math.max(0, musicLevel));
  const duck = opts.ducked ? 0.24 : 1;
  const soften = opts.quiet ? 0.55 : 1;
  return clamped * duck * soften;
}

let cachedTracks: RadioTrack[] | null = null;
let inflight: Promise<RadioTrack[]> | null = null;

export function resetRadioCache() {
  cachedTracks = null;
  inflight = null;
}

export async function loadDispatchTracks(
  fetchImpl: typeof fetch = fetch,
): Promise<RadioTrack[]> {
  if (cachedTracks && cachedTracks.length) return cachedTracks;
  if (inflight) return inflight;

  const task = (async () => {
    const ids = PLAYLIST.map((p) => p.trackId).join(",");
    const lookupUrl = `https://itunes.apple.com/lookup?id=${ids}&country=US`;
    const byId = new Map<number, RadioTrack>();

    const r = await fetchImpl(lookupUrl);
    if (!r.ok) throw Error("iTunes lookup failed");
    const data = (await r.json()) as { results?: ItunesResult[] };
    const results = Array.isArray(data.results) ? data.results : [];

    for (const item of results) {
      if (!item.trackId || !item.previewUrl || !ALLOWED_IDS.has(item.trackId))
        continue;
      const entry = PLAYLIST.find((p) => p.trackId === item.trackId);
      if (!entry || !matchEntry(entry, item)) continue;
      byId.set(item.trackId, {
        id: item.trackId,
        title: entry.title,
        artist: entry.artist,
        previewUrl: item.previewUrl,
        artwork: item.artworkUrl60,
      });
    }

    // Fallback search only for any entry missing from the batch lookup.
    for (const entry of PLAYLIST) {
      if (byId.has(entry.trackId)) continue;
      try {
        const searchUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(entry.query)}&media=music&entity=song&limit=5&country=US`;
        const sr = await fetchImpl(searchUrl);
        if (!sr.ok) continue;
        const sd = (await sr.json()) as { results?: ItunesResult[] };
        const found = (sd.results ?? []).find((item) =>
          matchEntry(entry, item),
        );
        if (found?.trackId && found.previewUrl) {
          byId.set(entry.trackId, {
            id: found.trackId,
            title: entry.title,
            artist: entry.artist,
            previewUrl: found.previewUrl,
            artwork: found.artworkUrl60,
          });
        }
      } catch {
        /* Skip individual search misses cleanly. */
      }
    }

    const ordered = PLAYLIST.map((entry) => byId.get(entry.trackId)).filter(
      (t): t is RadioTrack => !!t,
    );
    if (!ordered.length) throw Error("No Dispatch Radio previews available");
    cachedTracks = ordered;
    return ordered;
  })();

  inflight = task;
  try {
    return await task;
  } finally {
    inflight = null;
  }
}
