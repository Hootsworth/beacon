import { test, expect } from "vitest";
import {
  STATION_NAME,
  PLAYLIST,
  matchEntry,
  shuffleOrder,
  targetVolume,
  loadDispatchTracks,
  resetRadioCache,
} from "./dispatchRadio";

test("playlist contains all 20 requested Dispatch Radio tracks", () => {
  expect(STATION_NAME).toBe("Dispatch Radio");
  expect(PLAYLIST).toHaveLength(20);
  expect(new Set(PLAYLIST.map((p) => p.trackId)).size).toBe(20);
  expect(PLAYLIST.some((p) => p.title === "Radio" && p.artist === "Bershy")).toBe(
    true,
  );
  expect(
    PLAYLIST.some(
      (p) =>
        p.title === "Bitch (Flambae's Version)" &&
        p.artist === "Lance Cantstopolis",
    ),
  ).toBe(true);
});

test("matchEntry strictly accepts matching tracks with previews", () => {
  const entry = PLAYLIST.find((p) => p.title === "Radio")!;
  expect(
    matchEntry(entry, {
      trackId: entry.trackId,
      trackName: "Radio",
      artistName: "Bershy",
      previewUrl: "https://audio-ssl.itunes.apple.com/radio.m4a",
    }),
  ).toBe(true);
  expect(
    matchEntry(entry, {
      trackId: entry.trackId,
      trackName: "Radio",
      artistName: "Bershy",
      previewUrl: undefined,
    }),
  ).toBe(false);
  expect(
    matchEntry(entry, {
      trackId: 999999,
      trackName: "Dispatch (Bershy - Radio)",
      artistName: "KyotoJam",
      previewUrl: "https://audio-ssl.itunes.apple.com/other.m4a",
    }),
  ).toBe(false);
});

test("shuffleOrder covers every index and avoids repeating last track first", () => {
  for (let last = 0; last < 10; last++) {
    const order = shuffleOrder(10, last);
    expect(order).toHaveLength(10);
    expect(new Set(order).size).toBe(10);
    expect(order[0]).not.toBe(last);
  }
});

test("targetVolume ducks for dialogue, softens when quiet, and zeroes when muted/paused", () => {
  expect(
    targetVolume(0.5, { muted: false, ducked: false, quiet: false, paused: false }),
  ).toBeCloseTo(0.5);
  expect(
    targetVolume(0.5, { muted: false, ducked: true, quiet: false, paused: false }),
  ).toBeCloseTo(0.12);
  expect(
    targetVolume(0.5, { muted: false, ducked: false, quiet: true, paused: false }),
  ).toBeCloseTo(0.275);
  expect(
    targetVolume(0.5, { muted: false, ducked: true, quiet: true, paused: false }),
  ).toBeCloseTo(0.066);
  expect(
    targetVolume(0.5, { muted: true, ducked: false, quiet: false, paused: false }),
  ).toBe(0);
  expect(
    targetVolume(0.5, { muted: false, ducked: false, quiet: false, paused: true }),
  ).toBe(0);
});

test("loadDispatchTracks fetches from iTunes lookup and filters to playlist only", async () => {
  resetRadioCache();
  const calls: string[] = [];
  const mockFetch = (async (url: string) => {
    calls.push(url);
    if (url.includes("/search")) {
      return { ok: true, json: async () => ({ results: [] }) };
    }
    return {
      ok: true,
      json: async () => ({
        results: [
          {
            trackId: PLAYLIST[0].trackId,
            trackName: PLAYLIST[0].title,
            artistName: PLAYLIST[0].artist,
            previewUrl: "https://audio-ssl.itunes.apple.com/first.m4a",
          },
          {
            trackId: 123456789,
            trackName: "Unrelated Song",
            artistName: "Random Artist",
            previewUrl: "https://audio-ssl.itunes.apple.com/nope.m4a",
          },
        ],
      }),
    };
  }) as unknown as typeof fetch;

  const tracks = await loadDispatchTracks(mockFetch);
  expect(calls[0]).toContain("https://itunes.apple.com/lookup?id=");
  expect(tracks).toHaveLength(1);
  expect(tracks[0].title).toBe(PLAYLIST[0].title);
  expect(tracks[0].previewUrl).toBe("https://audio-ssl.itunes.apple.com/first.m4a");
  resetRadioCache();
});
