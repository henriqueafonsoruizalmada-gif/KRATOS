import { gymDay, gymPlan } from "./gym.js";
import { baseReps, baseSets, loaded } from "./library.js";
export const weekMs = 7 * 86400000;
export const phases = [
  "Adaptação",
  "Adaptação",
  "Força",
  "Força",
  "Potência",
  "Potência",
  "Consolidação",
  "Recuperação",
];
export const groups = {
  forca: ["Hipertrofia", "Força", "Potência"],
  corrida: ["Contínua", "Intervalos longos"],
  artes: ["Kickboxing", "Jiu-Jitsu", "Muay Thai"],
};
export const ready = (p) => p.version === 2;
export function status(d, now = Date.now()) {
  const p = d.profile,
    week = Math.max(0, Math.floor((now - (d.start || now)) / weekMs));
  const days = Math.min(
    +p.days,
    +p.other + +p.run >= 4
      ? 1
      : p.level === "Base" || p.routine === "Intensa"
        ? 2
        : p.gear === "Academia"
          ? 5
          : 3,
  );
  const count = d.logs.filter((l) => l.week === week).length;
  return { week, cycle: 1 + Math.floor(week / 8), w: week % 8, count, days };
}
export function plan(d, area, mode, q, now = Date.now()) {
  const p = d.profile,
    info = status(d, now),
    { week, w, count, days } = info;
  const last = d.logs.at(-1);
  const gym = p.gear === "Academia" && area === "forca" && mode !== 2;
  const fifth = p.gear === "Academia" && area === "forca" && count === 4;
  const overlap =
    gym &&
    !fifth &&
    d.logs.some(
      (l) =>
        Number.isInteger(l.gym) &&
        now - l.time < 48 * 3600000 &&
        (l.gym === gymDay(d) || (l.gym !== 2 && gymDay(d) !== 2)),
    );
  let block = "";
  if (!ready(p) || p.age < 18 || p.limit !== "Não" || q.pain !== "Não")
    block =
      "Não treine com dor, sintomas ou restrições. Procure avaliação profissional.";
  else if (q.fatigue === "Alta" || q.sleep === "Ruim" || p.hours < 5)
    block = "Descanse e reavalie o sono e a fadiga antes de voltar.";
  else if (count >= days)
    block = "Você atingiu a frequência prevista para esta semana.";
  else if (overlap)
    block = "Aguarde 48 horas entre sessões que exigem os ombros.";
  else if (gym && last && (Number.isInteger(last.gym) || last.reduced)) {
    if (now - last.time < 24 * 3600000)
      block = "Aguarde pelo menos 24 horas entre sessões.";
  } else if (last && now - last.time < 48 * 3600000)
    block = "Respeite 48 horas entre sessões registradas.";
  if (block) return { ...info, block };
  const light =
    fifth ||
    q.fatigue === "Moderada" ||
    q.sleep === "Regular" ||
    p.hours < 6 ||
    p.meals === "Insuficiente" ||
    p.water < 1 ||
    last?.result === "Queda" ||
    w === 7 ||
    +p.run + +p.other >= 5;
  if (gym && !light) return gymPlan(d, info, now, mode);
  const fit =
    p.meals === "Regular" &&
    !light &&
    p.age < 65 &&
    p.routine !== "Intensa" &&
    +p.other + +p.run < 4;
  const power = fit && p.level !== "Base" && w >= 2;
  const runner = fit && p.running === "30 min ou mais";
  const track = light ? "Recuperação" : groups[area][mode];
  const iron = p.gear !== "Peso corporal";
  const press =
    p.gear === "Academia" ? [71, 72, 12] : iron ? [72, 26] : [12, 26];
  let slots;
  if (light)
    slots = [
      [5, 21],
      [6, 4],
      [7, 5],
    ];
  else if (area === "forca") {
    const legs = iron ? [1, 0, 17] : [0, 17];
    slots = [
      [5, 21],
      [6, 4],
      ...(mode === 2
        ? [
            power ? press : [2, 23],
            power ? [3, 25] : [18, 4],
            [10, 13],
            [11, 16],
          ]
        : [legs, [2, 23], [14, 20]]),
      ...(iron ? [[8, 24]] : mode === 2 ? [] : [[18, 9]]),
      [7, 5],
    ];
  } else if (area === "corrida") {
    const main =
      mode === 1 && runner
        ? [19, 15]
        : p.running === "Iniciante"
          ? [5, 21]
          : [15, 22];
    slots = [[21, 5], main, [5, 21]];
  } else {
    const lessons = [
      [
        [10, 9],
        [13, 4],
      ],
      [
        [14, 20],
        [6, 4],
      ],
      [
        [16, 4],
        [11, 13],
      ],
    ][mode];
    slots = [[5, 21], ...lessons, [7, 5]];
  }
  const items = slots.map((choices, n) => {
    const key = light
      ? "light-" + n
      : area + "-" + mode + "-" + n + "-" + choices.join("_");
    const rule = d.rotation?.[key];
    const period = rule?.period ?? +p.period;
    const age = Math.max(0, now - (rule?.from ?? d.rotationStart ?? d.start));
    const turns = period ? Math.floor(age / (weekMs * period)) : 0;
    const index = ((rule?.index || 0) + turns) % choices.length;
    const id = choices[index];
    const next = period
      ? (rule?.from ?? d.rotationStart ?? d.start) +
        (turns + 1) * period * weekMs
      : null;
    let sets = baseSets[id],
      reps = baseReps[id];
    const strength =
      area === "forca" &&
      !light &&
      mode !== 2 &&
      n >= 2 &&
      n < slots.length - 1 &&
      ![6, 4, 9].includes(id);
    if (strength) {
      sets = power ? 3 : 2;
      reps = mode === 0 ? 8 : 6;
    }
    if ([10, 11, 13, 16].includes(id) && (!power || p.level === "Base"))
      sets = 1;
    if (id === 15) reps = runner ? 20 : 8;
    if (id === 19) sets = 2;
    if (area === "corrida" && !light) {
      if (n === 0) reps = id === 5 || id === 21 ? (mode === 1 ? 10 : 5) : reps;
      if (n === 1 && [5, 21].includes(id)) reps = 10;
      if (n === 2) reps = 5;
    }
    if (light) sets = 1;
    if (id === 15 && !runner && p.running === "Até 30 min") reps = 5;
    const recent = d.logs.filter(
      (l) =>
        !l.reduced && l.week < week && l.week >= week - 3 && l.track === track,
    );
    const easy =
      recent.length >= 2 &&
      recent
        .slice(-2)
        .every(
          (l) =>
            l.result === "Com folga" &&
            l.rows.some((r) => r.id === id && r.done),
        );
    if (easy && strength) reps += 1;
    if (
      easy &&
      area === "artes" &&
      fit &&
      [10, 11, 13, 14, 16, 20].includes(id)
    )
      reps += 1;
    if (easy && id === 15 && runner) reps += 3;
    if (easy && id === 19) sets = 3;
    const prev = d.logs
      .slice()
      .reverse()
      .find((l) => l.rows.some((r) => r.id === id));
    const kg =
      id === 71 || id === 72
        ? 0
        : loaded(id)
          ? prev
            ? now - prev.time < 21 * 86400000
              ? prev.rows.find((r) => r.id === id).kg
              : 0
            : +p[id === 24 ? 8 : id]
          : 0;
    return { id, key, index, choices, period, next, sets, reps, kg, easy };
  });
  return { ...info, light, track, items, runner, power };
}
