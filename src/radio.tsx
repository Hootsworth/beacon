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
  quiet = false,
  intensity = false;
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
  for (const [name, { gain, source }] of loops) {
    gain.gain.setTargetAtTime(name === track ? 1 : 0, ctx.currentTime, 0.22);
    source.playbackRate.setTargetAtTime(
      name === "shift" && intensity && !quiet ? 1.065 : 1,
      ctx.currentTime,
      0.7,
    );
  }
}
export function soundtrack(
  next: Track | undefined,
  soft: boolean,
  urgent = false,
) {
  intensity = urgent;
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
