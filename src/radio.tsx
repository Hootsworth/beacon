import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  ListMusic,
  ListPlus,
  Pause,
  Play,
  Radio,
  RotateCcw,
  SkipForward,
  TriangleAlert,
  VolumeX,
  X,
} from "lucide-react";
import { names } from "./game";
import { replies } from "./lines";
import type { BanterTurn } from "./banter";
import {
  NIGHT_SHIFT_IDS,
  PLAYLIST,
  STATION_NAME,
  edgeEnvelope,
  eligibleIndices,
  loadDispatchTracks,
  shuffleOrder,
  targetVolume,
  type MusicSource,
  type RadioPreset,
  type RadioTrack,
} from "./dispatchRadio";

const lines = [
  "Beacon online. All units standing by.",
  "Incoming call. Check the map.",
  "Copy. Team en route.",
  "Priority alert. Backup needed.",
  "Scene secure. Return to base.",
];
const defaults = { voice: 0.72, fx: 0.25, music: 0.24 };
type Bus = keyof typeof defaults;
const level = (bus: Bus) =>
  localStorage.mute === "yes" ? 0 : Number(localStorage[bus] ?? defaults[bus]);
type Track = "bay" | "shift";
let context: AudioContext | undefined,
  musicGain: GainNode | undefined,
  track: Track | undefined,
  quiet = false,
  intensity = false;
const loops = new Map<
  Track,
  { gain: GainNode; source: AudioBufferSourceNode }
>();
const loadingScore = new Set<Track>();
let voice: HTMLAudioElement | undefined, fx: HTMLAudioElement | undefined;

// Optional music sources: "dispatch" (curated iTunes previews), "score" (original loops), or "off".
let station: HTMLAudioElement | undefined,
  tracks: RadioTrack[] = [],
  queue: number[] = [],
  queuePos = -1,
  lastTrackIdx = -1,
  upNextId: number | null = null,
  stationLoading = false,
  stationPaused = false,
  stationError = "",
  skipErrors = 0,
  rampFrame = 0,
  envelopeTimer = 0,
  skipTimer = 0,
  advancing = false,
  userActivated = false;

export function radioPreset(): RadioPreset {
  return localStorage.radioPreset === "nightshift" ? "nightshift" : "dispatch";
}

export function disabledTrackIds(): number[] {
  try {
    const raw = JSON.parse(localStorage.dispatchDisabled ?? "[]");
    return Array.isArray(raw) ? raw.filter((v) => typeof v === "number") : [];
  } catch {
    return [];
  }
}

function saveDisabled(ids: number[]) {
  localStorage.dispatchDisabled = JSON.stringify(ids);
}

function rebuildQueue(keepCurrent = true) {
  const disabled = new Set(disabledTrackIds());
  const pool = eligibleIndices(tracks, radioPreset(), disabled);
  if (!pool.length) {
    queue = [];
    queuePos = -1;
    upNextId = null;
    return false;
  }
  const currentIdx = keepCurrent ? queue[queuePos] : undefined;
  const order = shuffleOrder(pool.length, -1).map((pos) => pool[pos]);
  if (currentIdx !== undefined && pool.includes(currentIdx)) {
    const rest = order.filter((i) => i !== currentIdx);
    queue = [currentIdx, ...rest];
    queuePos = 0;
  } else {
    queue = order;
    if (lastTrackIdx >= 0 && queue.length > 1 && queue[0] === lastTrackIdx) {
      const swap = 1 + Math.floor(Math.random() * (queue.length - 1));
      [queue[0], queue[swap]] = [queue[swap], queue[0]];
    }
    queuePos = 0;
  }
  if (upNextId !== null) {
    const nextIdx = tracks.findIndex((t) => t.id === upNextId);
    if (nextIdx >= 0 && pool.includes(nextIdx) && nextIdx !== queue[queuePos]) {
      queue = queue.filter((i, k) => k === queuePos || i !== nextIdx);
      queue.splice(queuePos + 1, 0, nextIdx);
    } else if (!pool.includes(nextIdx)) {
      upNextId = null;
    }
  }
  return true;
}

export function setRadioPreset(preset: RadioPreset) {
  localStorage.radioPreset = preset;
  upNextId = null;
  if (!tracks.length) {
    emitRadio();
    return;
  }
  const hasAny = rebuildQueue(false);
  if (!hasAny) {
    stationError = "All tracks disabled in this preset";
    stopStation();
    emitRadio();
    return;
  }
  stationError = "";
  if (musicSource() === "dispatch") startCurrentTrack();
  else emitRadio();
}

export function toggleTrackEnabled(trackId: number) {
  const current = new Set(disabledTrackIds());
  if (current.has(trackId)) current.delete(trackId);
  else current.add(trackId);
  saveDisabled([...current]);
  if (upNextId === trackId && current.has(trackId)) upNextId = null;
  if (tracks.length) {
    const cur = currentTrack();
    const hasAny = rebuildQueue(true);
    if (!hasAny) {
      stationError = "All tracks disabled — toggle one on";
      stopStation();
      emitRadio();
      return;
    }
    stationError = "";
    if (cur && current.has(cur.id) && musicSource() === "dispatch") {
      startCurrentTrack();
      return;
    }
  }
  emitRadio();
}

export function enableAllTracks() {
  saveDisabled([]);
  stationError = "";
  if (tracks.length) rebuildQueue(true);
  emitRadio();
}

export function queueTrackNext(trackId: number) {
  const cur = disabledTrackIds();
  if (cur.includes(trackId)) saveDisabled(cur.filter((id) => id !== trackId));
  upNextId = trackId;
  if (tracks.length) {
    const idx = tracks.findIndex((t) => t.id === trackId);
    if (idx >= 0) {
      if (queuePos < 0 || !queue.length) rebuildQueue(false);
      queue = queue.filter((v, k) => k <= queuePos || v !== idx);
      queue.splice(Math.max(0, queuePos + 1), 0, idx);
    }
  }
  emitRadio();
}

export function playTrackNow(trackId: number) {
  userActivated = true;
  const cur = disabledTrackIds();
  if (cur.includes(trackId)) saveDisabled(cur.filter((id) => id !== trackId));
  if (radioPreset() === "nightshift" && !NIGHT_SHIFT_IDS.includes(trackId)) {
    localStorage.radioPreset = "dispatch";
  }
  if (musicSource() !== "dispatch") {
    localStorage.musicSource = "dispatch";
    silenceScore();
  }
  stationPaused = false;
  stationError = "";
  if (!tracks.length) {
    upNextId = trackId;
    void score();
    return;
  }
  const idx = tracks.findIndex((t) => t.id === trackId);
  if (idx < 0) return;
  if (upNextId === trackId) upNextId = null;
  if (!queue.length) rebuildQueue(false);
  queue = [idx, ...queue.filter((v) => v !== idx)];
  queuePos = 0;
  startCurrentTrack();
}

export function musicSource(): MusicSource {
  const v = localStorage.musicSource;
  return v === "score" || v === "off" ? v : "dispatch";
}

export function setMusicSource(source: MusicSource) {
  localStorage.musicSource = source;
  clearTimeout(skipTimer);
  advancing = false;
  stationError = "";
  if (source === "off") {
    stopStation();
    silenceScore();
    emitRadio();
    return;
  }
  if (source === "score") {
    stopStation();
    stationPaused = false;
    void score();
    return;
  }
  silenceScore();
  stationPaused = false;
  void score();
}

export type RadioSnapshot = {
  source: MusicSource;
  preset: RadioPreset;
  station: string;
  track: RadioTrack | null;
  tracks: RadioTrack[];
  disabled: number[];
  upNext: RadioTrack | null;
  playing: boolean;
  paused: boolean;
  loading: boolean;
  ducked: boolean;
  error: string;
  count: number;
};

const listeners = new Set<() => void>();
let easDuck = false;
const isDucked = () =>
  easDuck || !!(voice && !voice.paused && !voice.ended) || banterPlaying;

export function setEasDuck(active: boolean) {
  if (easDuck === active) return;
  easDuck = active;
  if (active) pulse("eas");
  mix();
}

let newsTimer = 0;
function clearNews() {
  if (!newsTimer) return;
  clearTimeout(newsTimer);
  newsTimer = 0;
  window.dispatchEvent(new CustomEvent("comms", { detail: null }));
}
export function broadcastNews(tag: string, text: string) {
  if (banterActive() || (voice && !voice.paused && !voice.ended)) return;
  window.dispatchEvent(
    new CustomEvent("comms", {
      detail: { speaker: -1, tag, text, step: 1, total: 1 },
    }),
  );
  clearTimeout(newsTimer);
  newsTimer = window.setTimeout(clearNews, 5200);
}

function currentTrack(): RadioTrack | null {
  const idx = queue[queuePos];
  return idx !== undefined ? (tracks[idx] ?? null) : null;
}

export function radioState(): RadioSnapshot {
  const source = musicSource();
  const preset = radioPreset();
  const disabled = disabledTrackIds();
  const playing =
    source === "dispatch"
      ? !!station && !station.paused && !station.ended && !!track
      : source === "score"
        ? !stationPaused && !!track && level("music") > 0
        : false;
  const upNext =
    upNextId !== null
      ? (tracks.find((t) => t.id === upNextId) ?? null)
      : null;
  return {
    source,
    preset,
    station: preset === "nightshift" ? "Night Shift" : STATION_NAME,
    track: currentTrack(),
    tracks,
    disabled,
    upNext,
    playing,
    paused: stationPaused,
    loading: source === "dispatch" ? stationLoading : false,
    ducked: isDucked(),
    error: source === "dispatch" ? stationError : "",
    count: tracks.length,
  };
}

function emitRadio() {
  listeners.forEach((fn) => fn());
}

export function subscribeRadio(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function stopEnvelope() {
  if (envelopeTimer) {
    clearInterval(envelopeTimer);
    envelopeTimer = 0;
  }
}

function startEnvelope() {
  if (envelopeTimer) return;
  envelopeTimer = window.setInterval(() => {
    if (!station || station.paused || musicSource() !== "dispatch") {
      stopEnvelope();
      return;
    }
    if (advancing) return;
    const dur = station.duration;
    if (Number.isFinite(dur) && dur > 4 && dur - station.currentTime <= 0.14) {
      advancing = true;
      station.volume = 0;
      nextTrack(true, true);
      return;
    }
    const base = targetVolume(level("music"), {
      muted: localStorage.mute === "yes",
      ducked: isDucked(),
      quiet,
      paused: stationPaused || !track || document.hidden,
      nightShift: radioPreset() === "nightshift",
    });
    const env = edgeEnvelope(station.currentTime, dur);
    station.volume = Math.min(1, Math.max(0, base * env));
  }, 75);
}

function rampVolume(el: HTMLAudioElement, to: number, instant = false) {
  cancelAnimationFrame(rampFrame);
  const goal = Math.min(1, Math.max(0, to));
  if (instant || Math.abs(el.volume - goal) < 0.004) {
    el.volume = goal;
    return;
  }
  const from = el.volume,
    start = performance.now(),
    duration = goal < from ? 130 : 280;
  function step(now: number) {
    const t = Math.min(1, (now - start) / duration);
    const env =
      el === station ? edgeEnvelope(el.currentTime, el.duration) : 1;
    el.volume = Math.min(1, Math.max(0, (from + (goal - from) * t) * env));
    if (t < 1 && station === el) rampFrame = requestAnimationFrame(step);
  }
  rampFrame = requestAnimationFrame(step);
}

function stopStation() {
  stopEnvelope();
  cancelAnimationFrame(rampFrame);
  if (station) {
    station.volume = 0;
    if (!station.paused) station.pause();
  }
}

function silenceScore() {
  if (!musicGain || !context) return;
  musicGain.gain.cancelScheduledValues(context.currentTime);
  musicGain.gain.setTargetAtTime(0, context.currentTime, 0.08);
}

function mixScore() {
  if (!musicGain || !context) return;
  if (musicSource() !== "score" || stationPaused || !track || document.hidden || !level("music")) {
    silenceScore();
    return;
  }
  musicGain.gain.setTargetAtTime(
    targetVolume(level("music"), {
      muted: localStorage.mute === "yes",
      ducked: isDucked(),
      quiet,
      paused: false,
    }),
    context.currentTime,
    0.14,
  );
}

function mix() {
  mixWeather();
  const source = musicSource();
  if (source !== "dispatch") {
    stopStation();
    mixScore();
    emitRadio();
    return;
  }
  silenceScore();
  if (!station) {
    emitRadio();
    return;
  }
  const wanted = targetVolume(level("music"), {
    muted: localStorage.mute === "yes",
    ducked: isDucked(),
    quiet,
    paused: stationPaused || !track || document.hidden,
    nightShift: radioPreset() === "nightshift",
  });
  if (wanted <= 0) {
    stopEnvelope();
    rampVolume(station, 0, true);
    if (!station.paused) station.pause();
  } else {
    if (station.paused && station.src && userActivated) {
      station.play().catch(() => {});
    }
    const env = edgeEnvelope(station.currentTime, station.duration);
    rampVolume(station, wanted * env);
    startEnvelope();
  }
  emitRadio();
}

function ensureQueue() {
  if (!tracks.length) return false;
  if (queuePos < 0 || queuePos >= queue.length) {
    return rebuildQueue(false);
  }
  return true;
}

function startCurrentTrack() {
  if (!ensureQueue()) return;
  advancing = false;
  const idx = queue[queuePos];
  const item = tracks[idx];
  if (!item) return;
  if (upNextId === item.id) upNextId = null;
  lastTrackIdx = idx;
  stationError = "";
  if (!station) {
    station = new Audio();
    station.preload = "auto";
    station.onplaying = () => {
      skipErrors = 0;
      stationError = "";
      startEnvelope();
      emitRadio();
    };
    station.onpause = () => {
      stopEnvelope();
      emitRadio();
    };
    station.onended = () => {
      if (!advancing) nextTrack(true, true);
    };
    station.onerror = () => {
      if (!tracks.length) return;
      skipErrors++;
      if (skipErrors >= tracks.length) {
        stationError = "Offline — reconnect for Dispatch Radio";
        stopEnvelope();
        emitRadio();
        return;
      }
      nextTrack(true, true);
    };
  }
  if (station.src !== item.previewUrl) {
    station.src = item.previewUrl;
  } else {
    station.currentTime = 0;
  }
  // Start silent so the fade-in envelope eases each preview in smoothly.
  station.volume = 0;
  const wanted = targetVolume(level("music"), {
    muted: localStorage.mute === "yes",
    ducked: isDucked(),
    quiet,
    paused: stationPaused || !track || document.hidden,
    nightShift: radioPreset() === "nightshift",
  });
  if (wanted > 0 && userActivated && musicSource() === "dispatch") {
    station.play().catch(() => {
      /* Autoplay gate will retry on the next user gesture. */
    });
    startEnvelope();
  }
  window.dispatchEvent(new CustomEvent("radiotrack", { detail: item }));
  emitRadio();
}

export function nextTrack(auto = false, immediate = false) {
  if (musicSource() !== "dispatch") return;
  if (!tracks.length) {
    void score();
    return;
  }
  if (!auto) skipErrors = 0;
  const advance = () => {
    clearTimeout(skipTimer);
    queuePos++;
    if (queuePos >= queue.length) {
      if (!rebuildQueue(false)) {
        stationError = "All tracks disabled — toggle one on";
        stopStation();
        emitRadio();
        return;
      }
    }
    startCurrentTrack();
  };
  if (immediate || !station || station.paused || station.volume < 0.01) {
    advance();
    return;
  }
  advancing = true;
  stopEnvelope();
  rampVolume(station, 0);
  clearTimeout(skipTimer);
  skipTimer = window.setTimeout(advance, 190);
}

export function toggleRadio() {
  userActivated = true;
  if (musicSource() === "off") {
    setMusicSource("dispatch");
    return;
  }
  stationPaused = !stationPaused;
  if (!stationPaused && musicSource() === "dispatch" && !tracks.length) {
    void score();
    return;
  }
  if (!stationPaused && musicSource() === "dispatch" && !station?.src) {
    startCurrentTrack();
    return;
  }
  mix();
  if (!stationPaused && musicSource() === "score") void score();
}

async function scoreLoop() {
  const ctx = context;
  if (!ctx || !musicGain) return;
  mixScore();
  const wanted = track;
  if (
    wanted &&
    level("music") &&
    !stationPaused &&
    !loops.has(wanted) &&
    !loadingScore.has(wanted)
  ) {
    loadingScore.add(wanted);
    try {
      const response = await fetch("/" + wanted + ".mp3");
      if (!response.ok) throw Error("Music unavailable");
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
      const gain = ctx.createGain(),
        source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(gain);
      gain.connect(musicGain);
      gain.gain.value = 0;
      source.start();
      loops.set(wanted, { gain, source });
    } catch {
      /* Leave the game playable if sound is unavailable. */
    } finally {
      loadingScore.delete(wanted);
    }
  }
  for (const [name, { gain, source }] of loops) {
    gain.gain.setTargetAtTime(
      musicSource() === "score" && name === track ? 1 : 0,
      ctx.currentTime,
      0.22,
    );
    source.playbackRate.setTargetAtTime(
      name === "shift" && !quiet ? 1 + pressure*.036 + (intensity?.055:0) : 1,
      ctx.currentTime,
      0.7,
    );
  }
}

async function score() {
  const source = musicSource();
  if (source === "off") {
    stopStation();
    silenceScore();
    emitRadio();
    return;
  }
  if (source === "score") {
    stopStation();
    await scoreLoop();
    emitRadio();
    return;
  }
  silenceScore();
  mix();
  if (!track || stationPaused || document.hidden || !level("music")) return;
  if (tracks.length) {
    if (!station?.src) startCurrentTrack();
    else mix();
    return;
  }
  if (stationLoading) return;
  stationLoading = true;
  stationError = "";
  emitRadio();
  try {
    tracks = await loadDispatchTracks();
    stationLoading = false;
    if (
      musicSource() === "dispatch" &&
      track &&
      !stationPaused &&
      !document.hidden
    )
      startCurrentTrack();
    else emitRadio();
  } catch {
    stationLoading = false;
    stationError = "Offline — Dispatch Radio unavailable";
    emitRadio();
  }
}

export function soundtrack(
  next: Track | undefined,
  soft: boolean,
  urgent = false,
  sky = -1,
  load = 0,
) {
  weather=sky;
  pressure=Math.min(1, Math.max(0,(load-2)/3));
  intensity = urgent;
  track = next;
  quiet = soft;
  mixWeather();
  void score();
}

function activate() {
  userActivated = true;
  if (window.AudioContext) {
    if (!context) {
      context = new AudioContext();
      musicGain = context.createGain();
      musicGain.gain.value = 0;
      musicGain.connect(context.destination);
    }
    if (context.state === "suspended") void context.resume().catch(() => {});
  }
  mixWeather();
  void score();
}
window.addEventListener("keydown", activate);
window.addEventListener("pointerdown", (e) => {
  activate();
  if (
    !(e.target as Element).closest(".relayBoard") &&
    (e.target as Element).closest("button")
  )
    effect("click");
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    void context?.suspend().catch(() => {});
    voice?.pause();
    fx?.pause();
    mix();
    clearTimeout(pending);
    cancelBanter();
  } else if (context) activate();
});
function play(file: string, bus: Bus) {
  if (!level(bus) || document.hidden) return;
  const a = new Audio("/" + file + ".wav");
  a.volume = level(bus);
  a.play().catch(() => {
    if (voice === a) {
      voice = undefined;
      mix();
    }
  });
  return a;
}
export function effect(name: "win" | "miss" | "click" | "send" | "alert") {
  fx?.pause();
  fx = play(name, "fx");
}
let priorityUntil = 0,
  lastRadio = -1,
  lastAt = -Infinity,
  lastPick = -Infinity,
  pending = 0;
const count = replies.map(() => 0);
function speak(text: string, file?: string) {
  cancelBanter();
  voice?.pause();
  voice = file ? play(file, "voice") : undefined;
  if (voice) {
    voice.onplaying = mix;
    voice.onended = mix;
    voice.onerror = mix;
  }
  mix();
  window.dispatchEvent(new CustomEvent("caption", { detail: text }));
}
let pickAudio: HTMLAudioElement | undefined;
export function stopSelection() {
  cancelPick();
  if (pickAudio && voice === pickAudio) {
    pickAudio.pause();
    voice = undefined;
    mix();
    window.dispatchEvent(new CustomEvent("caption", { detail: "" }));
  }
  pickAudio = undefined;
}
export function heroLine(id: number, morale=0) {
  stopSelection();
  if (
    performance.now() < priorityUntil ||
    localStorage.chatter === "off" ||
    document.hidden
  )
    return;
  const index = count[id]++ % replies[id].length;
  lastPick = performance.now();
  if (id === 9) effect("send");
  speak(
    names[id] + " · " + replies[id][index],
    id === 9 ? undefined : "hero" + id + "-" + index,
  );
  if(voice) {
    voice.preservesPitch=true;
    voice.playbackRate=1+Math.max(-2,Math.min(2,morale))*.027;
  }
  connection(id);
  pickAudio = voice;
}
export function cancelPick() {
  clearTimeout(pending);
}
export function radio(i: number) {
  const now = performance.now();
  if (i !== 3 && banterActive()) return;
  if (i === 2) effect("send");
  if (i === lastRadio && now - lastAt < 6500) return;
  if (
    i !== 3 &&
    (now < priorityUntil || now - lastPick < 1750 || now - lastAt < 2800)
  )
    return;
  if (i === 3) {
    cancelPick();
    cancelBanter();
    effect("alert");
    priorityUntil = now + 3000;
  }
  lastRadio = i;
  lastAt = now;
  speak(lines[i], "cue" + i);
}
export function SettingsPanel({
  light,
  refresh,
  morale,
}: {
  light: number;
  refresh: () => void;
  morale?: { checked: boolean; disabled: boolean; onChange: () => void };
}) {
  const [, paint] = useState(0);
  function change(k: string, v: string) {
    localStorage[k] = v;
    if (localStorage.mute === "yes") {
      cancelBanter();
      voice?.pause();
      fx?.pause();
    } else {
      if (voice) voice.volume = Number(localStorage.voice ?? 0.72);
      if (fx) fx.volume = Number(localStorage.fx ?? 0.23);
    }
    if (localStorage.chatter === "off") {
      stopSelection();
      cancelBanter();
    }
    mixWeather();
    void score();
    paint((x) => x + 1);
    refresh();
  }
  const muted = localStorage.mute === "yes";
  const reduced = document.body.classList.contains("reduced");
  return (
    <div className="settingsView">
      <section className="settingsBay" aria-label="Audio and radio">
        <div className="settingsBayHead">
          <h3>Audio &amp; radio</h3>
          <button
            type="button"
            className="radioCheckBtn"
            onClick={() => {
              priorityUntil = 0;
              lastAt = lastPick = -Infinity;
              cancelPick();
              cancelBanter();
              radio(0);
            }}
          >
            <Radio size={13} aria-hidden /> Radio check
          </button>
        </div>
        <DispatchRadio variant="panel" />
        <div className="mixerGrid">
          {(["music", "voice", "fx"] as Bus[]).map((k) => {
            const label =
              k === "music" ? "Music" : k === "voice" ? "Voice" : "Effects";
            const raw = Number(localStorage[k] ?? defaults[k]);
            const pct = muted ? 0 : Math.round(raw * 100);
            return (
              <label key={k} className="mixerRow">
                <span>{label}</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step=".01"
                  disabled={muted}
                  value={raw}
                  onChange={(e) => change(k, e.target.value)}
                />
                <b>{pct}%</b>
              </label>
            );
          })}
        </div>
      </section>
      <section className="prefSheet" aria-label="Preferences">
        <div className="prefBar">
          <span>Preferences</span>
          <b>Local profile</b>
        </div>
        <div className="toggleGrid">
          {(
            [
              ["mute", "Mute", "Silence music, voice and effects"],
              ["captions", "Subtitles", "Show radio callouts on screen"],
              ["lock", "Lock palette", "Keep the current sky lighting"],
            ] as const
          ).map(([k, title, desc]) => (
            <label key={k} className="toggleRow">
              <input
                type="checkbox"
                checked={localStorage[k] === "yes"}
                onChange={(e) => {
                  if (k === "lock") localStorage.light = light;
                  change(k, e.target.checked ? "yes" : "no");
                }}
              />
              <span className="toggleMeta">
                <strong>{title}</strong>
                <small>{desc}</small>
              </span>
            </label>
          ))}
          <label className="toggleRow">
            <input
              type="checkbox"
              checked={localStorage.chatter !== "off"}
              onChange={(e) =>
                change("chatter", e.target.checked ? "on" : "off")
              }
            />
            <span className="toggleMeta">
              <strong>Hero dialogue</strong>
              <small>Selection lines and squad banter</small>
            </span>
          </label>
          <label className="toggleRow">
            <input
              type="checkbox"
              checked={reduced}
              onChange={(e) => {
                document.body.classList.toggle("reduced", e.target.checked);
                localStorage.setItem("reduced", String(e.target.checked));
                paint((x) => x + 1);
                refresh();
              }}
            />
            <span className="toggleMeta">
              <strong>Reduced motion</strong>
              <small>Simplify cube, map and card animations</small>
            </span>
          </label>
          {morale && (
            <label
              className={"toggleRow" + (morale.disabled ? " isDisabled" : "")}
            >
              <input
                type="checkbox"
                checked={morale.checked}
                disabled={morale.disabled}
                onChange={morale.onChange}
              />
              <span className="toggleMeta">
                <strong>Fatigue &amp; morale</strong>
                <small>Career only · change between shifts</small>
              </span>
            </label>
          )}
        </div>
      </section>
    </div>
  );
}

const sourceOrder: MusicSource[] = ["dispatch", "score", "off"];
const sourceLabels: Record<MusicSource, string> = {
  dispatch: "Dispatch Radio",
  score: "Game music",
  off: "Music off",
};

function StationDrawer({
  snap,
  close,
}: {
  snap: RadioSnapshot;
  close: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [close]);

  const byId = new Map(snap.tracks.map((t) => [t.id, t]));
  const disabledSet = new Set(snap.disabled);
  const nightSet = new Set(NIGHT_SHIFT_IDS);
  const visible = PLAYLIST.filter(
    (entry) => snap.preset === "dispatch" || nightSet.has(entry.trackId),
  );
  const activeCount = visible.filter((e) => !disabledSet.has(e.trackId)).length;

  return createPortal(
    <div
      className="stationScrim"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <aside
        className="stationDrawer"
        role="dialog"
        aria-modal="true"
        aria-label="Dispatch Radio station deck"
      >
        <div className="stationHead">
          <div className="stationBrand">
            <span className="fmStamp">FM 94.7</span>
            <div>
              <span className="stationKicker">
                {snap.preset === "nightshift" ? "NIGHT SHIFT" : "DISPATCH RADIO"}
              </span>
              <small>Mistral Bay Broadcast</small>
            </div>
          </div>
          <button
            type="button"
            className="stationClose"
            aria-label="Close station drawer"
            onClick={close}
          >
            <X size={16} aria-hidden />
          </button>
        </div>

        <div className="stationPresets" role="group" aria-label="Station preset">
          <button
            type="button"
            aria-pressed={snap.preset === "dispatch"}
            onClick={() => setRadioPreset("dispatch")}
          >
            <span>
              <em>CH 01</em> Dispatch Radio
            </span>
            <b>20</b>
          </button>
          <button
            type="button"
            aria-pressed={snap.preset === "nightshift"}
            onClick={() => setRadioPreset("nightshift")}
          >
            <span>
              <em>CH 02</em> Night Shift
            </span>
            <b>{NIGHT_SHIFT_IDS.length}</b>
          </button>
        </div>

        <div className="stationNow">
          {snap.track?.artwork ? (
            <img src={snap.track.artwork} alt="" aria-hidden />
          ) : (
            <span className="radioGlyph">
              <Radio size={20} aria-hidden />
            </span>
          )}
          <div className="radioMeta">
            <small className="onAirTag">
              <Radio size={11} aria-hidden />
              {snap.paused ? "Standby" : "On Air"}
            </small>
            <strong>{snap.track?.title ?? (snap.error || "Standby")}</strong>
            <span>{snap.track?.artist ?? "iTunes preview stream"}</span>
            {snap.upNext && (
              <em className="upNextTag">Cue next · {snap.upNext.title}</em>
            )}
          </div>
          <div className="radioControls">
            <button
              type="button"
              className="goldTransport"
              aria-label={snap.paused ? "Play music" : "Pause music"}
              onClick={toggleRadio}
            >
              {snap.paused ? (
                <Play size={15} fill="currentColor" />
              ) : (
                <Pause size={15} />
              )}
            </button>
            <button
              type="button"
              aria-label="Next track"
              disabled={!snap.count && !snap.loading}
              onClick={() => nextTrack()}
            >
              <SkipForward size={15} />
            </button>
          </div>
        </div>

        <div className="cueSheet">
          <div className="cueBar">
            <span>Rotation cue sheet</span>
            <b>
              {activeCount} / {visible.length} in rotation
            </b>
          </div>
          <div className="stationList">
            {visible.map((entry, idx) => {
              const loaded = byId.get(entry.trackId);
              const enabled = !disabledSet.has(entry.trackId);
              const isCurrent = snap.track?.id === entry.trackId;
              const isNext = snap.upNext?.id === entry.trackId;
              return (
                <div
                  key={entry.trackId}
                  className={
                    "stationRow" +
                    (isCurrent ? " current" : "") +
                    (!enabled ? " disabled" : "")
                  }
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={enabled}
                    aria-label={"Toggle " + entry.title}
                    className={"slotStamp" + (enabled ? " active" : "")}
                    title={enabled ? "Skip in rotation" : "Include in rotation"}
                    onClick={() => toggleTrackEnabled(entry.trackId)}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </button>
                  <button
                    type="button"
                    className="stationPlay"
                    onClick={() => playTrackNow(entry.trackId)}
                    title={"Play " + entry.title}
                  >
                    {loaded?.artwork ? (
                      <img src={loaded.artwork} alt="" aria-hidden />
                    ) : (
                      <span className="thumbStub">
                        <Radio size={12} aria-hidden />
                      </span>
                    )}
                    <span className="stationTrackText">
                      <strong>{entry.title}</strong>
                      <small>{entry.artist}</small>
                    </span>
                    {isCurrent && <em className="liveStamp">On Air</em>}
                  </button>
                  <button
                    type="button"
                    className={"queueBtn" + (isNext ? " queued" : "")}
                    title={isNext ? "Queued next" : "Cue next"}
                    aria-label={"Queue " + entry.title + " next"}
                    onClick={() => queueTrackNext(entry.trackId)}
                  >
                    {isNext ? (
                      <span>Next</span>
                    ) : (
                      <>
                        <ListPlus size={13} aria-hidden />
                        <span>Cue</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="stationFoot">
          <span>
            {snap.disabled.length
              ? snap.disabled.length + " skipped"
              : "Full rotation"}
          </span>
          <button
            type="button"
            disabled={!snap.disabled.length}
            onClick={enableAllTracks}
          >
            <RotateCcw size={13} aria-hidden /> Restore all
          </button>
        </div>
      </aside>
    </div>,
    document.body,
  );
}

export function DispatchRadio({
  variant = "header",
  eas = false,
}: {
  variant?: "header" | "hub" | "panel";
  eas?: boolean;
}) {
  const [snap, setSnap] = useState<RadioSnapshot>(() => radioState());
  const [open, setOpen] = useState(false);
  useEffect(() => subscribeRadio(() => setSnap(radioState())), []);

  const cycleSource = () => {
    const next =
      sourceOrder[(sourceOrder.indexOf(snap.source) + 1) % sourceOrder.length];
    setMusicSource(next);
  };

  const title =
    snap.source === "off"
      ? "Off"
      : snap.source === "score"
        ? track === "bay"
          ? "Mistral Bay"
          : "Night Shift"
        : snap.error
          ? "Offline"
          : snap.loading && !snap.track
            ? "Tuning…"
            : snap.track
              ? snap.track.title
              : "Standby";

  const artist =
    snap.source === "dispatch" && snap.track && !snap.error
      ? snap.track.artist
      : "";

  const label =
    snap.source === "dispatch" && snap.preset === "nightshift"
      ? "Night Shift"
      : sourceLabels[snap.source];

  if (variant === "panel") {
    return (
      <>
        <div className="radioPanel" aria-label="Music source">
          <div className="radioSwitch" role="group" aria-label="Music station">
            {sourceOrder.map((src) => (
              <button
                key={src}
                type="button"
                aria-pressed={snap.source === src}
                onClick={() => setMusicSource(src)}
              >
                {sourceLabels[src]}
              </button>
            ))}
          </div>
          {snap.source === "dispatch" && (
            <div className="radioNow">
              {snap.track?.artwork ? (
                <img src={snap.track.artwork} alt="" aria-hidden />
              ) : (
                <span className="radioGlyph">
                  <Radio size={16} />
                </span>
              )}
              <div className="radioMeta">
                <strong>{snap.error || title}</strong>
                {artist && <span>{artist}</span>}
              </div>
              <div className="radioControls">
                <button
                  type="button"
                  aria-label="Open station drawer"
                  title="Station deck"
                  onClick={() => setOpen(true)}
                >
                  <ListMusic size={14} aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label={
                    snap.paused ? "Play Dispatch Radio" : "Pause Dispatch Radio"
                  }
                  onClick={toggleRadio}
                >
                  {snap.paused ? (
                    <Play size={14} fill="currentColor" />
                  ) : (
                    <Pause size={14} />
                  )}
                </button>
                <button
                  type="button"
                  aria-label="Next track"
                  disabled={!snap.count && !snap.loading}
                  onClick={() => nextTrack()}
                >
                  <SkipForward size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
        {open && <StationDrawer snap={snap} close={() => setOpen(false)} />}
      </>
    );
  }

  return (
    <>
      <div
        className={
          "radioBar radio-" +
          variant +
          (snap.playing ? " onAir" : "") +
          (snap.source === "off" ? " isOff" : "") +
          (eas && variant === "header" ? " eas" : "")
        }
        aria-label={STATION_NAME}
      >
        {snap.source === "dispatch" &&
          (snap.track?.artwork ? (
            <img
              className="radioArt"
              src={snap.track.artwork}
              alt=""
              aria-hidden
            />
          ) : (
            <span className="radioArtStub" aria-hidden>
              <Radio size={12} />
            </span>
          ))}
        <button
          type="button"
          className="radioMeta"
          title="Click to switch: Dispatch Radio · Game music · Off"
          onClick={cycleSource}
        >
          <small>
            {eas && variant === "header" ? (
              <>
                <TriangleAlert size={11} aria-hidden /> EAS Override
              </>
            ) : (
              label
            )}
          </small>
          <span className="radioLine">
            <strong>{title}</strong>
            {artist && <em> · {artist}</em>}
          </span>
        </button>
        <div className="radioControls">
          <button
            type="button"
            aria-label={
              snap.source === "off"
                ? "Enable music"
                : snap.paused
                  ? "Play music"
                  : "Pause music"
            }
            title={
              snap.source === "off"
                ? "Enable music"
                : snap.paused
                  ? "Play"
                  : "Pause"
            }
            onClick={toggleRadio}
          >
            {snap.source === "off" ? (
              <VolumeX size={14} />
            ) : snap.paused ? (
              <Play size={13} fill="currentColor" />
            ) : (
              <Pause size={13} />
            )}
          </button>
          {snap.source === "dispatch" && (
            <>
              <button
                type="button"
                aria-label="Next track"
                title="Next track"
                disabled={!snap.count && !snap.loading}
                onClick={() => nextTrack()}
              >
                <SkipForward size={13} />
              </button>
              <button
                type="button"
                aria-label="Open station drawer"
                title="Station deck"
                onClick={() => setOpen(true)}
              >
                <ListMusic size={13} />
              </button>
            </>
          )}
        </div>
      </div>
      {open && <StationDrawer snap={snap} close={() => setOpen(false)} />}
    </>
  );
}

// Keep field chatter on one channel. Priority calls interrupt and cancel replies.
function chatter(run: () => void, delay = 0) {
  cancelPick();
  if (localStorage.chatter === "off" || document.hidden) return;
  const wait = Math.max(delay, priorityUntil - performance.now());
  if (wait > 0) {
    pending = window.setTimeout(() => chatter(run), wait);
    return;
  }
  run();
}
export function cheer() {
  cancelBanter();
  chatter(() => {
    lastPick = performance.now();
    speak("Squad · [cheering and applause]", "cheer");
  });
}
export function backupLine(i: number) {
  effect("send");
  chatter(() => {
    const k = replies[i].length - 1;
    lastPick = performance.now();
    speak(
      names[i] + " · " + replies[i][k],
      i === 9 ? undefined : "hero" + i + "-" + k,
    );
  }, 300);
}
export function injuryLine(i: number, medicOnDuty: boolean) {
  cancelBanter();
  chatter(() => {
    effect("alert");
    speak("Beacon · " + names[i] + " injured. Medic requested.");
    if (medicOnDuty && i !== 4)
      chatter(() => speak("Pulse · Stay with me.", "hero4-1"), 1600);
  });
}
export function clutchLine(a: number, b: number) {
  // Use only recorded replies from the two heroes on scene.
  const exchange = [
    [4, 1, 5, 1],
    [12, 0, 14, 0],
    [7, 0, 11, 0],
    [3, 1, 6, 0],
    [0, 1, 15, 0],
    [4, 1, 8, 0],
  ].find(([i, , j]) => (a === i && b === j) || (b === i && a === j));
  if (exchange) {
    const [i, k, j, l] = exchange;
    chatter(() => {
      lastPick = performance.now();
      speak(names[i] + " · " + replies[i][k], "hero" + i + "-" + k);
      chatter(() => {
        lastPick = performance.now();
        speak(names[j] + " · " + replies[j][l], "hero" + j + "-" + l);
      }, 1650);
    });
    return;
  }
  chatter(() => {
    const reply = (id: number) => {
      if (id === 9) chirp();
      else speak(names[id] + " · " + replies[id][0], "hero" + id + "-0");
    };
    reply(a);
    chatter(() => reply(b), 1650);
  });
}

let waitReply = 0,
  dialogue: HTMLAudioElement | undefined;
let banterPlaying = false;
function chirp() {
  const fxLevel = level("fx");
  if (!context || context.state !== "running" || !fxLevel || document.hidden)
    return;
  const now = context.currentTime;
  const g = context.createGain();
  const o = context.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(640, now);
  o.frequency.setValueAtTime(880, now + 0.045);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(0.03 * fxLevel, now + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
  o.connect(g);
  g.connect(context.destination);
  o.start(now);
  o.stop(now + 0.12);
}
export const banterActive = () => banterPlaying;
export function cancelBanter() {
  clearNews();
  clearTimeout(waitReply);
  if (dialogue) {
    dialogue.onended = dialogue.onerror = null;
    dialogue.pause();
    if (voice === dialogue) voice = undefined;
    dialogue = undefined;
    mix();
  }
  if (!banterPlaying) return;
  banterPlaying = false;
  mix();
  window.dispatchEvent(new CustomEvent("comms", { detail: null }));
}
export function replayComms(turns: BanterTurn[]) {
  stopSelection();
  voice?.pause();
  playBanter(turns, true);
}
export function playBanter(turns: BanterTurn[], replay = false) {
  if (
    !turns.length ||
    (localStorage.captions !== "yes" &&
      !turns.some((t) => t.clip && level("voice"))) ||
    (!replay && (performance.now() < priorityUntil ||
    performance.now() - lastPick < 2500)) ||
    (voice && !voice.paused && !voice.ended)
  )
    return;
  cancelBanter();
  banterPlaying = true;
  mix();
  function turn(i: number) {
    if (i >= turns.length || document.hidden || (!replay && localStorage.chatter === "off"))
      return cancelBanter();
    const line = turns[i];
    window.dispatchEvent(
      new CustomEvent("comms", {
        detail: { ...line, step: i + 1, total: turns.length },
      }),
    );
    const advance = () => turn(i + 1);
    if (!line.clip || !level("voice")) {
      if (line.speaker === 9) chirp();
      waitReply = window.setTimeout(advance, line.speaker === 9 ? 1100 : 3200);
      return;
    }
    const a = (dialogue = voice = new Audio("/" + line.clip));
    a.volume = level("voice");
    a.onplaying = mix;
    a.onended = () => {
      if (dialogue !== a) return;
      mix();
      waitReply = window.setTimeout(advance, 190);
    };
    a.onerror = () => {
      if (dialogue === a) cancelBanter();
    };
    a.play().catch(() => {
      if (dialogue === a) cancelBanter();
    });
  }
  turn(0);
}

export function pulse(
  kind: "key" | "move" | "collect" | "success" | "error" | "stamp" | "eas",
  step = 0,
) {
  const ctx = context,
    volume = level("fx");
  if (!ctx || !volume || document.hidden) return;
  if (kind === "stamp") {
    const t = ctx.currentTime;
    const thud = ctx.createOscillator(),
      gain = ctx.createGain();
    thud.type = "triangle";
    thud.frequency.setValueAtTime(165, t);
    thud.frequency.exponentialRampToValueAtTime(48, t + 0.09);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(Math.min(0.6, volume * 0.9), t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    thud.connect(gain).connect(ctx.destination);
    thud.start(t);
    thud.stop(t + 0.15);
    return;
  }
  const freq = {
    move: [350, 510],
    key: [570 + step * 110],
    collect: [690, 1060],
    success: [520, 790, 1120, 1580],
    error: [195, 118],
    eas: [853, 960],
  }[kind];
  freq.forEach((hz, i) => {
    const t = ctx.currentTime + i * (kind === "move" ? 0.035 : 0.08),
      duration = kind === "move" ? 0.055 : 0.17;
    const tone = ctx.createOscillator(),
      gain = ctx.createGain();
    tone.type = kind === "error" ? "sawtooth" : "triangle";
    tone.frequency.setValueAtTime(hz, t);
    tone.frequency.exponentialRampToValueAtTime(
      hz * (kind === "error" ? 0.55 : 1.05),
      t + duration,
    );
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume * 0.24, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    tone.connect(gain).connect(ctx.destination);
    tone.start(t);
    tone.stop(t + duration);
  });
}

// A two-pulse radio ident per transmitter, routed through the effects bus.
function connection(id:number){
  const ctx=context
  if(!ctx||!level("fx")||!level("voice"))return
  for(let i=0;i<2;i++){
    const osc=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime+i*.052
    osc.frequency.value=i?990+110*Math.floor(id/4):440+95*(id%4)
    amp.gain.setValueAtTime(0,t)
    amp.gain.linearRampToValueAtTime(.038*level("fx"),t+.005)
    amp.gain.exponentialRampToValueAtTime(.0001,t+.043)
    osc.connect(amp).connect(ctx.destination)
    osc.start(t);osc.stop(t+.047)
  }
}
let pressure=0, weather=-1
let air: {filter:BiquadFilterNode, gain:GainNode}|undefined
function mixWeather(){
  const ctx=context
  if(!ctx)return
  const gainValue=track==="shift"&&weather>=0&&!document.hidden?
    [0.012,0.046,0.025,0.009][weather]*level("fx")*(quiet||isDucked()?.24:1):0
  if(!air&&gainValue){
    const source=ctx.createBufferSource(), noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
    const samples=noise.getChannelData(0)
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
    source.buffer=noise;source.loop=true
    const filter=ctx.createBiquadFilter(),gain=ctx.createGain()
    gain.gain.value=0;filter.type="lowpass"
    source.connect(filter).connect(gain).connect(ctx.destination)
    source.start();air={filter,gain}
  }
  if(!air)return
  air.filter.frequency.setTargetAtTime([370,3900,180,1250][weather]??370,ctx.currentTime,.4)
  air.gain.gain.setTargetAtTime(gainValue,ctx.currentTime,gainValue?.35:.04)
}
