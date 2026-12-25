import { useState } from "react";
import { names } from "./game";
import { replies } from "./lines";
import type { BanterTurn } from "./banter";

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
  quiet = false;
const loops = new Map<
  Track,
  { gain: GainNode; source: AudioBufferSourceNode }
>();
const loading = new Set<Track>();
let voice: HTMLAudioElement | undefined, fx: HTMLAudioElement | undefined;
function mix() {
  if (!musicGain || !context) return;
  if (!level("music")) {
    musicGain.gain.cancelScheduledValues(context.currentTime);
    musicGain.gain.setValueAtTime(0, context.currentTime);
    return;
  }
  const duck = voice && !voice.paused ? 0.27 : 1;
  musicGain.gain.setTargetAtTime(
    level("music") * duck * (quiet ? 0.52 : 1),
    context.currentTime,
    0.11,
  );
}
async function score() {
  const ctx = context;
  if (!ctx || !musicGain) return;
  mix();
  const wanted = track;
  if (wanted && level("music") && !loops.has(wanted) && !loading.has(wanted)) {
    loading.add(wanted);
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
      loading.delete(wanted);
    }
  }
  // Recheck the current screen after decoding so a late load cannot replace a new track.
  for (const [name, { gain }] of loops)
    gain.gain.setTargetAtTime(name === track ? 1 : 0, ctx.currentTime, 0.22);
}
export function soundtrack(next: Track | undefined, soft: boolean) {
  track = next;
  quiet = soft;
  void score();
}
function activate() {
  if (!window.AudioContext) return;
  if (!context) {
    context = new AudioContext();
    musicGain = context.createGain();
    musicGain.gain.value = 0;
    musicGain.connect(context.destination);
    void score();
  }
  if (context.state === "suspended") void context.resume().catch(() => {});
}
window.addEventListener("keydown", activate);
window.addEventListener("pointerdown", (e) => {
  activate();
  if ((e.target as Element).closest("button")) effect("click");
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
export function heroLine(id: number) {
  const now = performance.now();
  clearTimeout(pending);
  if (now < priorityUntil || localStorage.chatter === "off") return;
  function answer() {
    const index = count[id]++ % replies[id].length;
    lastPick = performance.now();
    if (id === 9) effect("send");
    speak(
      names[id] + " · " + replies[id][index],
      id === 9 ? undefined : "hero" + id + "-" + index,
    );
  }
  // Give rapid picks a single pending slot instead of playing a backlog.
  if (now - lastPick < 1050)
    pending = window.setTimeout(answer, 1050 - (now - lastPick));
  else answer();
}
export function cancelPick() {
  clearTimeout(pending);
}
export function radio(i: number) {
  const now = performance.now();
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
      voice?.pause();
      fx?.pause();
    } else {
      if (voice) voice.volume = Number(localStorage.voice ?? 0.72);
      if (fx) fx.volume = Number(localStorage.fx ?? 0.23);
    }
    if (localStorage.chatter === "off") {
      cancelPick();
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
          radio(0);
        }}
      >
        Radio check
      </button>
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
  // Match existing radio takes to the speakers. Other crews use written banter.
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
    speak(names[a] + " · You saw that opening too?");
    chatter(() => speak(names[b] + " · I knew you’d get there."), 1650);
  });
}

let banterTimers: number[] = [];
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
  if (!banterTimers.length && !banterPlaying) return;
  banterTimers.forEach((id) => clearTimeout(id));
  banterTimers = [];
  banterPlaying = false;
  window.dispatchEvent(new CustomEvent("comms", { detail: null }));
}
export function playBanter(turns: BanterTurn[]) {
  if (!turns.length || localStorage.chatter === "off" || document.hidden)
    return;
  const now = performance.now();
  if (now < priorityUntil || now - lastPick < 2500) return;
  cancelBanter();
  banterPlaying = true;
  const stepMs = 2900;
  turns.forEach((turn, idx) => {
    const id = window.setTimeout(() => {
      if (localStorage.chatter === "off" || document.hidden) {
        cancelBanter();
        return;
      }
      chirp();
      window.dispatchEvent(
        new CustomEvent("comms", {
          detail: { ...turn, step: idx + 1, total: turns.length },
        }),
      );
    }, idx * stepMs);
    banterTimers.push(id);
  });
  const endId = window.setTimeout(
    () => cancelBanter(),
    (turns.length - 1) * stepMs + 3100,
  );
  banterTimers.push(endId);
}
