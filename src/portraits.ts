import type { CSSProperties } from "react";

// Beacon print series. Each plate is drawn on a 200-unit square.
const ink = "#10232d",
  paper = "#fff1cf",
  brass = "#ffbb45",
  ice = "#94eeeb",
  red = "#f0543e";
const path = (d: string, c = ink) => `<path fill="${c}" d="${d}"/>`;
const dot = (x: number, y: number, r: number, c = ink) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const ring = (x: number, y: number, r: number, c: string, w = 3) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const star = (x: number, y: number, r: number, c = paper) =>
  path(
    `M${x} ${y - r}l${r * 0.2} ${r * 0.8} ${r * 0.65} ${r * 0.2} -${r * 0.65} ${r * 0.2} -${r * 0.2} ${r * 0.8} -${r * 0.2} -${r * 0.8} -${r * 0.65} -${r * 0.2} ${r * 0.65} -${r * 0.2}Z`,
    c,
  );
const amber = "#de7942",
  umber = "#ad5239",
  sand = "#ffbe81",
  violet = "#8b68bd",
  sea = "#168783";
const skin = [
  umber,
  amber,
  sand,
  "",
  sand,
  umber,
  sand,
  amber,
  "",
  amber,
  umber,
  sand,
  amber,
  "#994731",
  sand,
  "",
];
const tones = [
  "#3dcac8",
  "#f07840",
  "#ba96d8",
  "#ffc054",
  "#ef7460",
  "#ffab36",
  "#96b0ba",
  "#58c5ae",
  "#b39cee",
  "#ffc765",
  "#78c487",
  "#f65a46",
  "#9ebed4",
  "#47aad6",
  "#f78598",
  "#ff6943",
];
const accents = [
  ice,
  red,
  violet,
  brass,
  paper,
  brass,
  "#667986",
  sea,
  violet,
  brass,
  sea,
  red,
  paper,
  "#225ca0",
  "#e75179",
  red,
];
const curls = (c: string) =>
  [
    [71, 57, 31],
    [110, 41, 29],
    [136, 67, 25],
    [143, 110, 34],
    [168, 140, 29],
    [56, 106, 43],
    [27, 136, 25],
    [47, 77, 30],
    [69, 30, 17],
  ]
    .map(([x, y, r]) => dot(x, y, r, c))
    .join("");
const eye = (shut: boolean, c = paper) =>
  path("M96 78l30 4 -5 12 -14 -3Z") +
  (!shut ? path("M102 82l21 3 -4 5 -9 -1Z", c) + dot(116, 86, 3) : "");
function human(id: number, shut: boolean) {
  const strong = [1, 4, 6, 10, 13].includes(id),
    tone = skin[id];
  const head =
    path(
      strong
        ? "M48 107L44 53 74 26 131 32 149 56 151 108 140 146 106 148 64 132Z"
        : "M51 106L48 52 85 25 134 35 148 61 145 108 127 145 115 148 69 129Z",
    ) +
    path(
      strong
        ? "M86 49L133 44 145 62 147 102 136 140 110 142 87 126 105 118 93 99 74 93Z"
        : "M83 50L132 40 144 63 142 107 125 140 116 142 89 123 104 117 89 99 72 92Z",
      tone,
    ) +
    path(
      "M77 71L97 57 129 54 95 51 78 61ZM129 87L137 104 124 107 131 101ZM93 96L116 99 104 102Z",
      strong ? "#713338" : "#923b32",
    ) +
    path("M134 79l12 -5 -1 7 -10 3ZM133 84l12 -2 -3 9 -5 1Z") +
    (shut ? "" : path("M136 86l7 -1 -2 4 -3 1Z", paper)) +
    path(
      strong
        ? "M87 68L125 77 125 82 93 77Z"
        : "M89 72L104 67 125 76 123 78 103 72Z",
    ) +
    eye(shut) +
    path(
      strong
        ? "M109 117l19 -4 9 3 -12 1 -9 4Z"
        : "M108 113l11 2 6 -2 8 3 -8 6 -7 -1Z",
      strong ? ink : "#a43032",
    ) +
    path("M108 113l13 3 13 0 -13 2Z") +
    path("M75 95L62 86 57 95 70 110 76 106Z", tone) +
    path("M63 94l8 3 -1 6Z");
  const mask = (c: string) =>
    path("M53 63L110 74 131 83 155 69 145 98 131 94 112 104 87 94Z", c) +
    path("M85 77L124 85 116 94 103 92ZM135 86L148 79 143 91 137 92Z") +
    path("M103 85l16 2 -6 3ZM138 87l6 -2 -3 4Z", paper);
  const beard = (c: string) =>
    path(
      "M68 90L86 104 101 109 128 104 147 109 151 134 143 129 140 150 121 159 88 152 61 127Z",
      c,
    ) +
    path(
      "M75 108L104 144 106 131 120 150 137 145 127 158 95 160 66 139ZM105 115L130 110 142 118 127 116 116 121Z",
    );
  const hoop = ring(68, 112, 7, brass);
  switch (id) {
    case 0:
      return (
        head +
        path(
          "M53 96Q25 70 47 39L27 43Q55 15 94 22L83 12Q155 4 158 54L144 41 148 62 132 42 97 56 111 39 68 68 57 64Z",
          paper,
        ) +
        path("M43 66L81 31 64 57 97 35 67 72Z", "#96bab6") +
        mask(ice) +
        hoop +
        star(96, 79, 12)
      );
    case 1:
      return (
        head +
        beard("#bc4224") +
        path(
          "M46 90L23 54 43 53 30 34 66 37 60 17 89 26 113 8 120 24 156 17 144 37 163 52 118 44 82 61 71 93Z",
          "#bb4121",
        ) +
        path("M37 46L77 43 74 29 95 36 136 20 110 41 90 41 57 62Z", brass) +
        path("M114 53L104 87 94 107 107 97Z", paper)
      );
    case 2:
      return (
        head +
        path("M104 17Q43 16 36 77L19 114 78 128 59 94 126 41 170 107 145 35Z") +
        path("M32 100L56 45 109 25 73 46Z", violet) +
        mask(violet) +
        hoop
      );
    case 4:
      return (
        head +
        path(
          "M58 93L23 69 43 68 18 38 60 45 42 17 88 30 100 9 121 28 161 28 137 43 155 61 117 45 85 75 91 57Z",
        ) +
        path("M49 50L84 47 111 29 79 57Z", "#41647a") +
        path("M62 89h9v18h-9Z", paper)
      );
    case 5:
      return (
        head +
        path("M54 98Q28 47 81 25L118 22 144 43 97 49 71 86Z") +
        path("M57 67L99 40 111 13 122 39 143 48 123 48 109 60 100 49Z", brass) +
        star(109, 44, 10) +
        ring(65, 119, 12, brass, 4)
      );
    case 6:
      return (
        head +
        beard("#d3c9ac") +
        path(
          "M63 98L28 72 44 69 16 49 52 53 35 24 83 34 60 15 126 24 151 48 92 43Z",
          paper,
        ) +
        path("M117 51L132 69 149 74 143 100 132 94Z") +
        dot(140, 85, 7, red) +
        dot(140, 85, 3, paper) +
        path("M87 61l37 14 -2 5 -33 -10Z", paper)
      );
    case 7:
      return (
        head +
        path(
          "M62 115Q27 78 55 41Q89 0 145 35L164 70 126 55 85 96 94 68 71 86Z",
        ) +
        path("M43 76L64 43 116 31 91 56 102 38Z", sea) +
        path("M53 56L137 33 158 45 148 63 53 75Z", amber) +
        ring(142, 47, 15, ink, 8) +
        dot(142, 47, 12, sea) +
        dot(108, 51, 22) +
        dot(108, 51, 17, brass) +
        dot(108, 51, 13) +
        path("M96 52L112 41 121 46 100 57Z", ice)
      );
    case 9:
      return (
        head +
        path("M45 93Q23 28 105 16L141 33 155 74 123 62 92 71 72 109Z") +
        path("M43 74Q62 16 112 24L142 43 151 67 118 50 78 66 72 92Z", brass) +
        path(
          "M92 63L115 23 127 32 108 54ZM78 67L123 65 144 73 159 68 142 97 96 95Z",
        ) +
        path("M88 72L123 70 139 76 113 76Z", brass) +
        dot(64, 87, 31) +
        dot(64, 87, 24, brass) +
        dot(64, 87, 17) +
        ring(64, 87, 10, amber)
      );
    case 10:
      return (
        head +
        beard("#125750") +
        path(
          "M51 87L33 66 51 29 77 32 93 14 133 30 151 49 104 41 72 61 73 89Z",
        ) +
        path("M44 71L54 34 63 35ZM56 77L70 31 77 33ZM68 74L85 28 93 28Z", sea) +
        hoop
      );
    case 11:
      return (
        head +
        mask(ink) +
        path(
          "M54 112Q17 69 61 33L144 12 135 30 175 58 129 46 69 86 96 49Z",
          "#c53128",
        ) +
        path("M18 91L67 36 120 23 78 44Z", red) +
        path("M56 104L45 142 69 120Z", brass)
      );
    case 12:
      return (
        head +
        path("M50 105Q21 32 95 22L140 29 155 76 117 49 82 88Z") +
        mask("#a0bace") +
        path("M47 68L84 46 124 54 132 75 107 65 96 73Z", paper) +
        path("M61 86L32 58 45 93 74 111Z", "#708aa6")
      );
    case 13:
      return (
        head +
        path("M45 85L39 47 73 20 131 30 143 51 103 41 79 51 68 86Z") +
        path("M43 70L75 37 69 56 96 38 55 86 61 68Z", brass) +
        path("M92 119L111 133 140 130 143 144 118 153 95 145Z")
      );
    default:
      return (
        head +
        path(
          "M46 76L38 47 75 20 140 15 126 29 173 21 153 60 86 90 108 59Z",
          "#ad305b",
        ) +
        path("M55 56L95 23 174 15 139 36 159 35 91 81 115 48Z", "#ff7990") +
        path("M47 68L75 56 50 79ZM55 83L78 71 62 91Z", paper) +
        star(68, 109, 11)
      );
  }
}
function armored(i: number) {
  if (i === 8)
    return (
      path(
        "M33 104L20 51 61 67 69 13 97 35 130 6 151 66 147 111 128 148 88 148Z",
      ) +
      path(
        "M29 64L81 102 71 23 117 68 128 15 146 77 125 87 112 95 145 92 125 141 96 114 82 148Z",
        violet,
      ) +
      path(
        "M71 23L117 68 90 87ZM128 15L146 77 128 62ZM113 99L145 92 125 141Z",
        "#efb6ff",
      ) +
      path("M35 73L72 108 55 147Z", violet) +
      path("M99 83L122 86 111 90Z", paper)
    );
  if (i === 3)
    return (
      path("M39 100L39 54 75 23 135 23 159 51 159 112 137 151 82 140Z") +
      path(
        "M90 32H131L151 55V75L132 69 127 96 151 91 135 142 103 128 99 71 79 54Z",
        brass,
      ) +
      path("M83 35L53 61V102L76 116 62 84Z", "#486069") +
      path("M85 64L128 76 121 96 91 89ZM113 110L138 108 129 120 128 114Z") +
      path("M98 76L120 81 119 87 100 83ZM135 78L150 83 149 88 134 87Z", paper)
    );
  return (
    path("M16 18L76 42 114 18 147 44 175 20 157 76 149 116 121 159 59 123Z") +
    path(
      "M27 29L86 58 110 81 59 74ZM87 44L113 26 143 53 151 77 123 78ZM73 86L119 108 123 143 86 114ZM151 92L130 108 128 135Z",
      "#c1392c",
    ) +
    path("M73 82L114 93 119 102 91 96ZM131 92L154 83 141 97 129 101Z", brass) +
    path("M34 32L74 64 97 68ZM114 26L143 53 123 49Z", red)
  );
}
function print(i: number, shut = false, widePlate = false, midnight = false) {
  const c = accents[i],
    wide = [1, 3, 6, 8, 10, 13, 15].includes(i);
  const back: Record<number, string> = {
    2: path("M41 155Q-6 9 110 22Q163 20 174 162Z"),
    5: curls(ink),
    7: dot(40, 55, 32) + ring(40, 55, 23, sea),
    9: path("M26 180L51 66 144 76 169 176Z"),
    11: path(
      "M79 32Q37 60 -34 71L26 81 -30 151 109 167 177 169 138 42Z",
      "#9d2b2c",
    ),
    12: path("M62 52Q20 8 5 37L-9 135 34 69 59 74Z"),
  };
  const bust =
    path("M-9 210L12 171 68 146 73 98 121 133 128 158 185 175 214 210Z") +
    path(
      wide
        ? "M-8 204L7 156 49 133 103 184 151 147 186 162 210 205Z"
        : "M7 201L27 176 72 152 123 193 150 167 202 200Z",
      c,
    ) +
    path("M22 206L66 167 104 186 146 167 180 205Z") +
    path("M42 153L36 117 95 140 112 183Z") +
    path("M38 122L90 144 98 159 81 148 41 135Z", c);
  const emblems: Record<number, string> = {
    0: star(104, 177, 19, ice),
    1: path("M6 167L41 145 45 155 3 180Z", brass),
    4: path("M39 168h11v9h9v11h-9v9H39v-9h-9v-11h9Z", red),
    5: dot(115, 182, 12, brass) + ring(115, 182, 16, brass, 2),
    7: path("M43 175L61 153 85 160 74 170Z", brass),
    8:
      path("M41 190L6 103 69 159 61 111 110 206Z", violet) +
      path("M6 103L69 159 41 190Z", "#edb4ef"),
    10: path("M103 191Q50 183 57 146Q98 151 103 191Z", "#8ece74"),
    13: path("M123 151L72 185H98L74 207 133 173H105Z", brass),
    14: ring(108, 184, 11, c),
  };
  const tilt = [-9, 5, 3, -4, -5, -8, 5, 8, -7, -4, -6, 6, -2, -8, 8, 4][i];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${widePlate ? "-80 0 360 200" : "0 0 200 200"}"><defs><pattern id="dots" width="5" height="5" patternUnits="userSpaceOnUse"><circle r="1.2" cx="2" cy="2" fill="${ink}"/></pattern></defs>
 <path fill="${midnight ? "#302950" : tones[i]}" d="M-80 0H280V200H-80Z"/>${midnight ? dot(105, 105, 78, "#9481df") + ring(105, 105, 83, "#ffbc86", 1.6) + star(24, 47, 13) + star(177, 125, 10, brass) + star(181, 36, 8) + star(33, 137, 6, ice) : dot(105, 105, 80, i === 0 || i === 6 ? "#629aab" : paper)}
 <g opacity=".22">${path("M-80 124L280 -29V85L-80 233Z", "url(#dots)")}</g>
 <g transform="${[1, 3, 5, 7, 10, 12, 15].includes(i) ? "translate(200) scale(-1 1)" : ""}">
 ${back[i] ?? ""}${bust}${emblems[i] ?? ""}<g transform="rotate(${tilt} 105 100)">${skin[i] ? human(i, shut) : armored(i)}</g></g></svg>`;
  return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
}
function plate(id: number, midnight = false) {
  return {
    backgroundImage: print(id, false, false, midnight),
    "--rest":
      skin[id] && ![0, 2, 9, 11, 12].includes(id)
        ? print(id, true, false, midnight)
        : "none",
  } as CSSProperties;
}
const plates = tones.map((_, id) => plate(id));
const night = new Map<number, CSSProperties>();
export function portrait(id: number, midnight = false) {
  if (!midnight) return plates[id];
  if (!night.has(id)) night.set(id, plate(id, true));
  return night.get(id)!;
}
const files = tones.map((backgroundColor, id) => ({
  backgroundColor,
  backgroundImage: print(id, false, true),
}));
export const dossierPortrait = (id: number, midnight = false) =>
  midnight
    ? {
        backgroundColor: "#302950",
        backgroundImage: print(id, false, true, true),
      }
    : files[id];
