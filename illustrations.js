// Each pose describes shoulder, hip, back/front knee and ankle, elbow and wrist.
const legs = [54, 108, 51, 135, 66, 108, 65, 135];
const upright = [60, 40, 60, 78, ...legs];
const down = [58, 57, 38, 94, 68, 102, 51, 135, 79, 104, 65, 135];
const straight = [...upright, 79, 44, 98, 44, 80, 40, 101, 40];
const squat = [...down, 78, 56, 97, 56, 79, 60, 100, 60];
const wallStart = [
  66, 43, 56, 80, 44, 107, 36, 135, 53, 107, 45, 135, 85, 45, 105, 45, 85, 40,
  105, 40,
];
const wallLow = [
  87, 51, 68, 85, 50, 109, 36, 135, 59, 109, 45, 135, 84, 64, 105, 45, 88, 61,
  105, 40,
];
const stand = [...upright, 46, 55, 39, 72, 74, 55, 81, 72];
const guard = [
  50, 44, 50, 81, 37, 107, 21, 134, 74, 104, 81, 135, 69, 55, 72, 35, 53, 62,
  62, 42,
];
const raised = [
  48, 40, 50, 77, 47, 106, 46, 135, 79, 73, 73, 102, 66, 51, 69, 32, 52, 59, 60,
  39,
];
const step = [
  61, 40, 61, 78, 49, 105, 33, 132, 75, 105, 84, 135, 73, 55, 89, 62, 47, 53,
  34, 66,
];
const row = [
  63, 62, 29, 77, 20, 106, 12, 135, 45, 105, 38, 135, 74, 80, 83, 99,
];
const poses = [
  [
    ["Pés firmes", straight],
    ["Quadril atrás", squat],
    ["Suba", straight],
  ],
  [
    ["Halter no peito", [...upright, 73, 57, 79, 38, 63, 58, 75, 39]],
    ["Agache", [...down, 76, 72, 80, 54, 64, 75, 77, 55]],
  ],
  [
    ["Corpo alinhado", wallStart],
    ["Flexione", wallLow],
    ["Empurre", wallStart],
  ],
  [
    [
      "Prepare",
      [
        58, 51, 42, 88, 62, 104, 51, 135, 74, 107, 65, 135, 39, 59, 22, 70, 43,
        64, 29, 76,
      ],
    ],
    [
      "Salte baixo",
      [
        60, 32, 60, 69, 53, 98, 51, 125, 65, 98, 66, 125, 44, 20, 27, 8, 76, 20,
        93, 8,
      ],
    ],
    ["Amorteça", squat],
  ],
  [
    ["Dois apoios", stand],
    [
      "Um apoio",
      [
        ...upright.slice(0, 4),
        55,
        107,
        56,
        135,
        83,
        95,
        77,
        122,
        38,
        40,
        18,
        40,
        82,
        40,
        102,
        40,
      ],
    ],
  ],
  [
    ["Passo curto", step],
    [
      "Troque os pés",
      [
        61, 40, 61, 78, 75, 105, 84, 135, 49, 105, 33, 132, 47, 53, 34, 66, 73,
        55, 89, 62,
      ],
    ],
  ],
  [
    ["Braços cruzados", [...upright, 77, 58, 51, 41, 43, 58, 69, 41]],
    ["Gire o tórax", [64, 40, 60, 78, ...legs, 80, 55, 62, 41, 59, 59, 75, 41]],
  ],
  [
    [
      "Inspire",
      [42, 40, 42, 79, 70, 79, 70, 135, 59, 57, 51, 69, 37, 59, 53, 66],
    ],
    [
      "Expire",
      [42, 42, 42, 79, 70, 79, 70, 135, 59, 58, 51, 69, 37, 60, 53, 67],
    ],
  ],
  [
    ["Braço estendido", [...row, 62, 83, 62, 105]],
    ["Puxe ao quadril", [...row, 41, 57, 43, 80]],
  ],
  [
    [
      "Passo ágil",
      [
        60, 40, 60, 78, 54, 106, 52, 135, 81, 99, 74, 126, 44, 54, 27, 59, 76,
        54, 91, 40,
      ],
    ],
    [
      "Alterne",
      [
        60, 40, 60, 78, 81, 99, 74, 126, 54, 106, 52, 135, 76, 54, 91, 40, 44,
        54, 27, 59,
      ],
    ],
  ],
  [
    ["Guarda", guard],
    [
      "Estenda",
      [56, 43, 50, 81, ...guard.slice(4, 12), 70, 55, 72, 35, 77, 46, 99, 42],
    ],
    ["Retorne", guard],
  ],
  [
    ["Eleve", raised],
    [
      "Estenda baixo",
      [
        42, 41, 50, 77, 47, 106, 46, 135, 79, 82, 105, 94, 61, 51, 65, 32, 46,
        60, 55, 41,
      ],
    ],
    ["Recolha", raised],
  ],
  [
    ["Flexione", wallLow],
    ["Empurre rápido", wallStart],
    ["Volte devagar", wallLow],
  ],
];
const gold = "#efba68",
  skin = "#dfaa79",
  shade = "#96654a",
  ink = "#242932",
  cloth = "#a63932";
function line(a, b, width, color) {
  return `<path d="M${a}L${b}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
}
function athlete(points, id, k) {
  const [x, y, h, v, ...rest] = points;
  const pt = (n) => rest.slice(n, n + 2);
  const hip = [h, v],
    shoulder = [x, y];
  function leg(back) {
    const knee = pt(back ? 0 : 4),
      ankle = pt(back ? 2 : 6);
    const shoe = [ankle[0] + 10, id === 18 ? 138 : ankle[1] + 3];
    return (
      line(hip, knee, 14, back ? "#424451" : "#626573") +
      line(knee, ankle, 9, back ? shade : skin) +
      line(ankle, shoe, 7, ink) +
      line([ankle[0] - 2, ankle[1] + 4], [shoe[0] + 2, shoe[1] + 1], 2, gold)
    );
  }
  function arm(back) {
    const elbow = pt(back ? 8 : 12),
      wrist = pt(back ? 10 : 14);
    const color = back ? shade : skin;
    return (
      line(shoulder, elbow, 9, color) +
      line(elbow, wrist, 7, color) +
      line(wrist, wrist, 9, color)
    );
  }
  const headX = id === 14 ? 15 : x + (id === 8 ? 13 : (x - h) * 0.21);
  const headY = id === 14 ? 127 : y - (id === 8 ? 10 : 16);
  const prop =
    id === 2 || id === 12
      ? '<path d="M110 14V140" stroke="#ad9e84" stroke-width="4"/>'
      : id === 7
        ? '<path d="M28 47V138M28 87H73V138" fill="none" stroke="#93836c" stroke-width="5"/>'
        : id === 8
          ? '<path d="M76 138V104H113V138" fill="none" stroke="#93836c" stroke-width="5"/>'
          : "";
  const weight =
    id === 1 || id === 8
      ? `<g transform="translate(${pt(14)})"><path d="M-10 0H10M-8 -6V6M8 -6V6" stroke="${gold}" stroke-width="5"/></g>`
      : "";
  const extra =
    id === 6 && k === 1
      ? '<path d="M31 65Q57 81 93 62L83 61M93 62L87 71" stroke="#efba68" stroke-width="2" fill="none"/>'
      : id === 7
        ? `<path d="${k ? "M62 28H88L82 23M88 28L82 33" : "M88 28H62L68 23M62 28L68 33"}" fill="none" stroke="${gold}" stroke-width="2"/>`
        : "";
  const front = [4, 6].includes(id);
  return `<svg viewBox="0 0 122 148" aria-hidden="true"><path d="M5 141H117" stroke="#655337"/>${prop}${leg(true)}${leg(false)}${arm(true)}
 ${line(shoulder, [headX, headY], 10, shade)}
 ${line(hip, shoulder, front ? 24 : 20, cloth)}${line([h - 8, v], [h + 8, v], 7, ink)}
 <path d="M${x - 8} ${y}l8 10 8-10" stroke="${gold}" stroke-width="2" fill="none"/>
 <g transform="translate(${headX},${headY})"><ellipse rx="9" ry="11" fill="${skin}"/><path d="M-9 4Q-15 -13 1 -12Q11 -12 10 -5L-4 -6L-7 4Z" fill="#45362c"/><path d="M-8 -4H9" stroke="${gold}" stroke-width="2"/><circle cx="${front && !k ? 4 : 6}" cy="0" r="1.3"/>${front && !k ? '<circle cx="-4" r="1.3"/>' : '<path d="M8 0l3 4H8" fill="#dfaa79"/>'}</g>${arm(false)}${weight}${extra}</svg>`;
}
export function sequence(id) {
  return `<figure class="motion" aria-label="Sequência de execução">${poses[id].map(([label, points], k) => `<div>${athlete(points, id, k)}<span>${k + 1}. ${label}</span></div>`).join("")}</figure>`;
}
// Solo movement demonstrations, side view unless specified.
const shifted = [
  34, 51, 39, 88, 32, 110, 21, 134, 63, 106, 81, 135, 53, 62, 56, 42, 37, 69,
  46, 49,
];
const floor = [
  30, 128, 62, 128, 84, 107, 98, 135, 79, 104, 91, 135, 48, 132, 67, 135, 47,
  135, 65, 135,
];
const bridge = [
  30, 128, 61, 109, 86, 102, 98, 135, 79, 99, 91, 135, 48, 132, 67, 135, 47,
  135, 65, 135,
];
const run = [
  66, 41, 60, 78, 39, 98, 15, 85, 88, 87, 78, 117, 46, 56, 28, 49, 84, 53, 101,
  38,
];
poses.push(
  [
    ["Base", guard],
    ["Desloque", shifted],
    ["Centro", guard],
  ],
  [
    ["Deite", floor],
    ["Eleve o quadril", bridge],
    ["Desça", floor],
  ],
  [
    ["Passada leve", run],
    [
      "Alterne",
      [
        66, 41, 60, 78, 88, 87, 78, 117, 39, 98, 15, 85, 84, 53, 101, 38, 46,
        56, 28, 49,
      ],
    ],
  ],
  [
    ["Base", guard],
    ["Eleve", raised],
    ["Pouse", guard],
  ],
  [
    ["Base", stand],
    [
      "Passo atrás",
      [
        59, 58, 55, 94, 42, 122, 15, 135, 84, 101, 83, 135, 69, 79, 80, 60, 50,
        77, 69, 65,
      ],
    ],
    ["Volte", stand],
  ],
  [
    ["Apoie", stand],
    ["Suba na ponta", stand.map((x, i) => (i % 2 ? x - 6 : x))],
    ["Desça", stand],
  ],
);
export function frame(id, phase) {
  const frames = poses[id];
  const k = Math.min(
    frames.length - 2,
    Math.floor(phase * (frames.length - 1)),
  );
  const t = (1 - Math.cos(Math.PI * (phase * (frames.length - 1) - k))) / 2;
  return athlete(
    frames[k][1].map((v, n) => v + (frames[k + 1][1][n] - v) * t),
    id,
    k,
  );
}
