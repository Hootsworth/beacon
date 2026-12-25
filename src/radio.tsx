import { useEffect, useState } from "react";
import { Pause, Play, Radio, SkipForward } from "lucide-react";
import { names } from "./game";
import { replies } from "./lines";
import type { BanterTurn } from "./banter";
import {
  STATION_NAME,
  loadDispatchTracks,
  shuffleOrder,
  targetVolume,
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
  track: Track | undefined,
  quiet = false;
let voice: HTMLAudioElement | undefined, fx: HTMLAudioElement | undefined;

// Dispatch Radio streams iTunes preview clips exclusively for the curated playlist.
let station: HTMLAudioElement | undefined,
  tracks: RadioTrack[] = [],
  queue: number[] = [],
  queuePos = -1,
  lastTrackIdx = -1,
  stationLoading = false,
  stationPaused = false,
  stationError = "",
  skipErrors = 0,
  rampFrame = 0,
  userActivated = false;

export type RadioSnapshot = {
  station: string;
  track: RadioTrack | null;
  playing: boolean;
  paused: boolean;
  loading: boolean;
  ducked: boolean;
  error: string;
  count: number;
};

const listeners = new Set<() => void>();
const isDucked = () =>
  !!(voice && !voice.paused && !voice.ended) || banterPlaying;

function currentTrack(): RadioTrack | null {
  const idx = queue[queuePos];
  return idx !== undefined ? (tracks[idx] ?? null) : null;
}

export function radioState(): RadioSnapshot {
  return {
    station: STATION_NAME,
    track: currentTrack(),
    playing: !!station && !station.paused && !station.ended && !!track,
    paused: stationPaused,
    loading: stationLoading,
    ducked: isDucked(),
    error: stationError,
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

function rampVolume(el: HTMLAudioElement, to: number, instant = false) {
  cancelAnimationFrame(rampFrame);
  const goal = Math.min(1, Math.max(0, to));
  if (instant || Math.abs(el.volume - goal) < 0.004) {
    el.volume = goal;
    return;
  }
  const from = el.volume,
    start = performance.now(),
    duration = goal < from ? 120 : 240;
  function step(now: number) {
    const t = Math.min(1, (now - start) / duration);
    el.volume = from + (goal - from) * t;
    if (t < 1 && station === el) rampFrame = requestAnimationFrame(step);
  }
  rampFrame = requestAnimationFrame(step);
}

function mix() {
  if (!station) {
    emitRadio();
    return;
  }
  const wanted = targetVolume(level("music"), {
    muted: localStorage.mute === "yes",
    ducked: isDucked(),
    quiet,
    paused: stationPaused || !track || document.hidden,
  });
  if (wanted <= 0) {
    rampVolume(station, 0, true);
    if (!station.paused) station.pause();
  } else {
    if (station.paused && station.src && userActivated) {
      station.play().catch(() => {});
    }
    rampVolume(station, wanted);
  }
  emitRadio();
}

function ensureQueue() {
  if (!tracks.length) return false;
  if (queuePos < 0 || queuePos >= queue.length) {
    queue = shuffleOrder(tracks.length, lastTrackIdx);
    queuePos = 0;
  }
  return true;
}

function startCurrentTrack() {
  if (!ensureQueue()) return;
  const idx = queue[queuePos];
  const item = tracks[idx];
  if (!item) return;
  lastTrackIdx = idx;
  stationError = "";
  if (!station) {
    station = new Audio();
    station.preload = "auto";
    station.onplaying = () => {
      skipErrors = 0;
      stationError = "";
      emitRadio();
    };
    station.onpause = () => emitRadio();
    station.onended = () => nextTrack(true);
    station.onerror = () => {
      if (!tracks.length) return;
      skipErrors++;
      if (skipErrors >= tracks.length) {
        stationError = "Offline — reconnect for Dispatch Radio";
        emitRadio();
        return;
      }
      nextTrack(true);
    };
  }
  if (station.src !== item.previewUrl) {
    station.src = item.previewUrl;
  }
  const wanted = targetVolume(level("music"), {
    muted: localStorage.mute === "yes",
    ducked: isDucked(),
    quiet,
    paused: stationPaused || !track || document.hidden,
  });
  station.volume = wanted;
  if (wanted > 0 && userActivated) {
    station.play().catch(() => {
      /* Autoplay gate will retry on the next user gesture. */
    });
  }
  emitRadio();
}

export function nextTrack(auto = false) {
  if (!tracks.length) {
    void score();
    return;
  }
  if (!auto) skipErrors = 0;
  queuePos++;
  if (queuePos >= queue.length) {
    queue = shuffleOrder(tracks.length, lastTrackIdx);
    queuePos = 0;
  }
  startCurrentTrack();
}

export function toggleRadio() {
  userActivated = true;
  stationPaused = !stationPaused;
  if (!stationPaused && !tracks.length) {
    void score();
    return;
  }
  if (!stationPaused && !station?.src) {
    startCurrentTrack();
    return;
  }
  mix();
}

async function score() {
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
    if (track && !stationPaused && !document.hidden) startCurrentTrack();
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
  _urgent = false,
) {
  track = next;
  quiet = soft;
  void score();
}

function activate() {
  userActivated = true;
  if (window.AudioContext) {
    if (!context) context = new AudioContext();
    if (context.state === "suspended") void context.resume().catch(() => {});
  }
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
export function heroLine(id: number) {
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
}: {
  light: number;
  refresh: () => void;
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
    void score();
    paint((x) => x + 1);
    refresh();
  }
  return (
    <div className="mix">
      {["mute", "captions", "lock"].map((k, i) => (
        <label key={k}>
          <input
            type="checkbox"
            checked={localStorage[k] === "yes"}
            onChange={(e) => {
              if (k === "lock") localStorage.light = light;
              change(k, e.target.checked ? "yes" : "no");
            }}
          />
          {["Mute", "Subtitles", "Lock palette"][i]}
        </label>
      ))}
      <label>
        <input
          type="checkbox"
          checked={localStorage.chatter !== "off"}
          onChange={(e) => change("chatter", e.target.checked ? "on" : "off")}
        />
        Hero dialogue
      </label>
      {(["voice", "fx", "music"] as Bus[]).map((k, i) => (
        <label key={k}>
          {["Voice", "Effects", "Music"][i]}
          <input
            type="range"
            min="0"
            max="1"
            step=".01"
            value={localStorage[k] ?? defaults[k]}
            onChange={(e) => change(k, e.target.value)}
          />
        </label>
      ))}
      <button
        onClick={() => {
          priorityUntil = 0;
          lastAt = lastPick = -Infinity;
          cancelPick();
          cancelBanter();
          radio(0);
        }}
      >
        Radio check
      </button>
      <DispatchRadio />
    </div>
  );
}

export function DispatchRadio({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) {
  const [snap, setSnap] = useState<RadioSnapshot>(() => radioState());
  useEffect(() => subscribeRadio(() => setSnap(radioState())), []);
  const label = snap.error
    ? snap.error
    : snap.loading && !snap.track
      ? "Tuning Dispatch Radio..."
      : snap.track
        ? snap.track.title
        : "Standby";
  const artist = snap.track && !snap.error ? snap.track.artist : "";
  return (
    <div
      className={
        "dispatchRadio" +
        (compact ? " compact" : "") +
        (snap.playing ? " onAir" : "") +
        (snap.ducked ? " ducked" : "") +
        (className ? " " + className : "")
      }
      aria-label={STATION_NAME}
    >
      <span className="stationBadge">
        <Radio size={14} />
        {snap.playing && (
          <span className="eq" aria-hidden>
            <i />
            <i />
            <i />
          </span>
        )}
      </span>
      <div className="trackMeta" title={artist ? label + " — " + artist : label}>
        <small>{STATION_NAME}</small>
        <strong>{label}</strong>
        {artist && <span>{artist}</span>}
      </div>
      <div className="radioBtns">
        <button
          type="button"
          aria-label={snap.paused ? "Play Dispatch Radio" : "Pause Dispatch Radio"}
          title={snap.paused ? "Play Dispatch Radio" : "Pause Dispatch Radio"}
          onClick={toggleRadio}
        >
          {snap.paused ? <Play size={14} fill="currentColor" /> : <Pause size={14} />}
        </button>
        <button
          type="button"
          aria-label="Next track"
          title="Next track"
          disabled={!snap.count && !snap.loading}
          onClick={() => nextTrack()}
        >
          <SkipForward size={14} />
        </button>
      </div>
    </div>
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
export function playBanter(turns: BanterTurn[]) {
  if (
    !turns.length ||
    performance.now() < priorityUntil ||
    performance.now() - lastPick < 2500 ||
    (voice && !voice.paused && !voice.ended)
  )
    return;
  cancelBanter();
  banterPlaying = true;
  mix();
  function turn(i: number) {
    if (i >= turns.length || document.hidden || localStorage.chatter === "off")
      return cancelBanter();
    const line = turns[i];
    window.dispatchEvent(
      new CustomEvent("comms", {
        detail: { ...line, step: i + 1, total: turns.length },
      }),
    );
    const advance = () => turn(i + 1);
    if (!line.clip || !level("voice")) {
      if (!line.clip) chirp();
      waitReply = window.setTimeout(advance, line.clip ? 3200 : 1100);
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
  kind: "key" | "move" | "collect" | "success" | "error",
  step = 0,
) {
  const ctx = context,
    volume = level("fx");
  if (!ctx || !volume || document.hidden) return;
  const freq = {
    move: [350, 510],
    key: [570 + step * 110],
    collect: [690, 1060],
    success: [520, 790, 1120, 1580],
    error: [195, 118],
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
