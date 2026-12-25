import { memo, useEffect, useRef } from "react";
import * as T from "three";
import { sites, type Game, type Point } from "./game";
export const project = ([x, y]: Point): Point => [
  800 + x * 126 - y * 76,
  350 + 34 * x + 72 * y,
];
export const place = (p: Point) => ({
  left: p[0] / 16 + "%",
  top: p[1] / 7 + "%",
});
export function position(route: Point[], progress: number): Point {
  const pts = route.map(project),
    lens = pts
      .slice(1)
      .map(([x, y], i) => Math.hypot(x - pts[i][0], y - pts[i][1]));
  let d = Math.max(0, progress) * lens.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] && lens[i])
      return pts[i].map(
        (p, k) => p + ((pts[i + 1][k] - p) * d) / lens[i],
      ) as Point;
    d -= lens[i];
  }
  return pts[pts.length - 1];
}
export function draw(el: HTMLCanvasElement, g: Game) {
  const ctx = el.getContext("2d")!;
  el.width = 3200;
  el.height = 1400;
  ctx.scale(2, 2);
  let seed = 457;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function polygon(pts: Point[], fill: string, line = "", size = 0.7) {
    ctx.beginPath();
    pts.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (line) {
      ctx.strokeStyle = line;
      ctx.lineWidth = size;
      ctx.stroke();
    }
  }
  function quad(x: number, y: number, w: number, d: number, h = 0): Point[] {
    return [
      [x, y],
      [x + w, y],
      [x + w, y + d],
      [x, y + d],
    ].map(([i, j]) => {
      let [a, b] = project([i, j]);
      return [a, b - h] as Point;
    });
  }
  let hot = false;
  function block(x: number, y: number, w: number, d: number, h: number) {
    const a = quad(x, y, w, d),
      b = quad(x, y, w, d, h),
      line = hot ? "#ffe392" : "#60d5c1ad";
    for (let k = 1; k <= 2; k++) {
      polygon(
        [a[k], a[k + 1], b[k + 1], b[k]],
        hot
          ? k === 1
            ? "#995224"
            : "#bd7829"
          : k === 1
            ? "#075356"
            : "#0e6967",
        line,
      );
      for (let m = 4; m < h; m += 5) {
        const p = quad(x, y, w, d, m);
        polygon([p[k], p[k + 1]], "", hot ? "#ffd366" : "#3bb6a687", 0.65);
      }
    }
    polygon(b, hot ? "#f9ac38" : h > 30 ? "#28988b" : "#197e76", line, 1);
    polygon(
      quad(x + 0.013, y + 0.013, w - 0.026, d - 0.026, h + 1),
      "",
      line,
      0.55,
    );
    if (w > 0.16 && d > 0.12)
      polygon(
        quad(x + 0.04, y + 0.035, w * 0.33, d * 0.38, h + 1),
        hot ? "#e08427" : "#0e6865",
        line,
      );
  }
  ctx.fillStyle = "#042d39";
  ctx.fillRect(0, 0, 1600, 700);
  for (let j = 0; j < 1800; j++) {
    ctx.fillStyle = "#39b6b41d";
    ctx.fillRect(rnd() * 1600, rnd() * 700, 3 + rnd() * 26, 0.85);
  }
  const tiles: Point[] = [];
  for (let i = -10; i < 11; i++)
    for (let j = -10; j < 11; j++) {
      const [x, y] = project([i, j]);
      if (x < -145 || x > 1745 || y < -120 || y > 890) continue;
      if (
        (i < -4 && j >= -3) ||
        (i <= -4 && j > 0) ||
        (j === 4 && i >= -1) ||
        (j === 5 && i < -2) ||
        (i > 4 && j >= 0)
      ) {
        if (j === 4 && [0, 3].includes(i))
          polygon(quad(i - 0.08, j - 0.62, 0.16, 1.24), "#126260", "#45aca8");
        if (i === -5 && j < 1)
          for (let z = 0; z < 3; z++)
            polygon(
              quad(i - 0.3, j - 0.36 + z * 0.3, 0.85, 0.11),
              "#166b67",
              "#61b4ab",
            );
        continue;
      }
      tiles.push([i, j]);
      polygon(quad(i - 0.502, j - 0.502, 1.004, 1.004), "#084545");
      polygon(
        quad(i - 0.431, j - 0.424, 0.862, 0.848),
        "#0c5956",
        "#42a897",
        1.4,
      );
      polygon(quad(i - 0.403, j - 0.397, 0.806, 0.794), "#0e514f", "#257a70");
      for (let z = -4; z <= 4; z++) {
        polygon(quad(i + z * 0.1, j + 0.49, 0.043, 0.008), "#47938a");
        polygon(quad(i + 0.49, j + z * 0.1, 0.007, 0.048), "#47938a");
      }
    }
  tiles.sort((a, b) => project(a)[1] - project(b)[1]);
  for (const [i, j] of tiles) {
    const [x, y] = project([i, j]);
    const site = sites.findIndex((p) => p[0] === i && p[1] === j);
    hot = g.calls.some((c) => c.site === site && c.phase !== "Returning");
    if (i === -1 && j === -2) {
      for (let k = 0; k < 17; k++) {
        ctx.beginPath();
        ctx.ellipse(x, y - k, 64 - k * 0.85, 32 - k * 0.5, 0.09, 0, 7);
        ctx.fillStyle = k === 16 ? "#06463e" : "#137970";
        ctx.fill();
        ctx.strokeStyle = "#63e1c799";
        ctx.stroke();
      }
      polygon(quad(i - 0.22, j - 0.21, 0.44, 0.42, 17), "", "#66d2bd");
      continue;
    }
    if (site < 0 && (i * 7 + j * 3) % 9 === 2) {
      for (let k = 0; k < 60; k++) {
        const [a, b] = project([
          i + rnd() * 0.74 - 0.37,
          j + rnd() * 0.7 - 0.35,
        ]);
        ctx.fillStyle = k % 2 ? "#1e9680" : "#13806c";
        ctx.beginPath();
        ctx.arc(a, b, 2 + rnd() * 4, 0, 7);
        ctx.fill();
      }
      continue;
    }
    if (hot) {
      const r = ctx.createRadialGradient(x, y, 0, x, y, 90);
      r.addColorStop(0, "#ffac21ce");
      r.addColorStop(1, "#ff9d1100");
      ctx.fillStyle = r;
      ctx.fillRect(x - 90, y - 90, 180, 180);
    }
    if (i === 0 && j === 0) {
      block(-0.34, -0.32, 0.68, 0.64, 12);
      block(-0.21, -0.18, 0.42, 0.36, 39);
      continue;
    }
    if (i > 0 && i < 4 && j <= 0 && j >= -2 && site < 0) {
      block(i - 0.31, j - 0.31, 0.62, 0.62, 24);
      block(i - 0.2, j - 0.2, 0.4, 0.4, 72 + i * 9);
      block(i - 0.09, j - 0.09, 0.18, 0.18, 83 + i * 9);
      block(i - 0.01, j - 0.01, 0.02, 0.02, 112 + i * 7);
      continue;
    }
    const m = 2 + Math.floor(rnd() * 3),
      n = 2 + Math.floor(rnd() * 2);
    for (let b = 0; b < n; b++)
      for (let a = 0; a < m; a++) {
        const w = 0.8 / m,
          d = 0.8 / n,
          h = 5 + rnd() ** 3 * (i > 0 && j < 1 ? 64 : 28);
        block(
          i - 0.39 + w * a,
          j - 0.39 + d * b,
          w * (0.55 + 0.38 * rnd()),
          d * (0.4 + 0.5 * rnd()),
          h,
        );
      }
  }
  const shade = ctx.createRadialGradient(800, 350, 180, 800, 350, 850);
  shade.addColorStop(0, "#29e4b509");
  shade.addColorStop(1, "#00141d80");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 1600, 700);
}
const Traffic = memo(function Traffic() {
  return (
    <svg className="traffic" viewBox="0 0 1600 700" preserveAspectRatio="none">
      {Array.from({ length: 26 }, (_, i) => {
        const x = (i % 7) - 3.5,
          y = (i % 5) - 2.5;
        const route: Point[] =
          i % 2
            ? [
                [x, -3.5],
                [x, 3.5],
              ]
            : [
                [-4.5, y],
                [4.5, y],
              ];
        if (i % 3) route.reverse();
        if (i % 3 === 1)
          route.splice(
            1,
            0,
            [route[0][0], 0.5],
            [route[0][0] + 1, 0.5],
            [route[0][0] + 1, route[1][1]],
          );
        const path = route.map(project);
        return (
          <path
            key={i}
            d={"M" + path.join("L")}
            fill="none"
            stroke={i % 4 ? "#a0f8d8" : "#ffce7e"}
            strokeWidth="2.5"
            strokeLinecap="round"
            pathLength="1000"
            strokeDasharray="6 994"
            style={{
              animationDuration: 10 + (i % 8) + "s",
              animationDelay: -i * 2.161 + "s",
            }}
          />
        );
      })}
    </svg>
  );
});
export function City({ g, light }: { g: Game; light: number }) {
  const ref = useRef<HTMLDivElement>(null),
    repaint = useRef<() => void>(() => {});
  const key = g.calls
    .filter((c) => c.phase !== "Returning")
    .map((c) => c.site)
    .join(",");
  useEffect(() => {
    const root = ref.current!,
      tex = document.createElement("canvas"),
      canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2", { alpha: false });
    if (!gl) {
      root.append(tex);
      repaint.current = () => draw(tex, g);
      return () => tex.remove();
    }
    const renderer = new T.WebGLRenderer({ canvas, context: gl });
    renderer.setSize(2560, 1120, false);
    root.append(canvas);
    const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
    camera.position.z = 1;
    const scene = new T.Scene(),
      texture = new T.CanvasTexture(tex);
    texture.colorSpace = T.SRGBColorSpace;
    const mat = new T.MeshBasicMaterial({ map: texture }),
      geo = new T.PlaneGeometry(2, 2);
    scene.add(new T.Mesh(geo, mat));
    repaint.current = () => {
      draw(tex, g);
      texture.needsUpdate = true;
      renderer.render(scene, camera);
    };
    return () => {
      texture.dispose();
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [g]);
  useEffect(() => repaint.current(), [key, g]);
  return (
    <>
      <div ref={ref} className="city" />
      <div
        className="lighting"
        style={{
          background: "linear-gradient(150deg,#ffac61,transparent 70%)",
          opacity: Math.abs(light - 0.35) * 0.45,
        }}
      />
      <div
        className="lighting"
        style={{
          background: "#081335",
          opacity: Math.max(0, light - 0.59) * 1.3,
        }}
      />
      <Traffic />
      <Transit
        night={Math.max(0, Math.round((light - 0.55) * 22) / 10)}
        rain={g.weather === 1}
      />
      <svg
        className="ambient"
        viewBox="0 0 1600 700"
        preserveAspectRatio="none"
      >
        {g.calls
          .filter((c) => c.phase !== "Returning")
          .map((c) => {
            const [x, y] = project(sites[c.site]);
            return (
              <circle
                key={c.id}
                cx={x}
                cy={y}
                r={32}
                className="spark"
                fill="none"
                stroke={c.complication ? "#ff6143" : "#ffc059"}
                strokeWidth="2"
              />
            );
          })}
      </svg>
    </>
  );
}
const Transit = memo(function Transit({
  night,
  rain,
}: {
  night: number;
  rain: boolean;
}) {
  const rail = "M 58 12 L 1510 404";
  return (
    <svg className="ambient" viewBox="0 0 1600 700" preserveAspectRatio="none">
      <path d={rail} stroke="#092c32" strokeWidth="7" />
      <path d={rail} stroke="#83b1a5" strokeWidth="4" strokeDasharray="1 4" />
      <g className="moving">
        <g>
          <animateMotion
            path={rail}
            dur="25s"
            rotate="auto"
            repeatCount="indefinite"
            calcMode="linear"
            keyPoints="0;.34;.34;.72;.72;1"
            keyTimes="0;.28;.38;.68;.78;1"
          />
          {[0, 1, 2].map((k) => (
            <rect
              key={k}
              x={-k * 25}
              y="-4"
              width="23"
              height="8"
              rx="2"
              fill="#8ebbb0"
              stroke="#133c47"
            />
          ))}
        </g>
        <g>
          <animateMotion
            path="M-30 315 Q145 465 300 720"
            rotate="auto"
            dur="41s"
            repeatCount="indefinite"
          />
          <path d="M-45 -9 L0 -4 L0 4 L-45 9" fill="#86e7e839" />
          <path
            d="M-10 -5 H13 L21 0 L13 5 H-10Z"
            fill="#76c8bd"
            stroke="#225664"
          />
          <rect x="-4" y="-3" width="12" height="6" fill="#d2e8da" />
        </g>
      </g>
      <g fill="#ffda82" opacity={night}>
        {Array.from({ length: 84 }, (_, i) => {
          const [x, y] = project([(i % 10) - 4.5, Math.floor(i / 10) - 3.5]);
          return (
            <g key={i}>
              <circle cx={x} cy={y} r="2" />
              <path
                d={"M" + (x + 30) + " " + (y - 3) + "l13 4"}
                stroke="#ffe195"
                strokeDasharray="2 2"
                strokeWidth="2"
              />
            </g>
          );
        })}
      </g>
      {Array.from({ length: 35 }, (_, k) => (
        <g key={k}>
          <path
            d={
              "M" +
              ((k * 53) % 138) +
              " " +
              (365 + 9 * k) +
              "h" +
              (6 + (k % 25))
            }
            stroke="#ffca75"
            opacity={0.14 + night * 0.45}
          />
          {rain && (
            <ellipse
              className="spark"
              cx={(k * 41) % 155}
              cy={345 + k * 10}
              rx="7"
              ry="2"
              fill="none"
              stroke="#87c7cd"
              style={{ animationDelay: -k * 0.36 + "s" }}
            />
          )}
        </g>
      ))}
    </svg>
  );
});
