import { baseReps, baseSets } from "./library.js";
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
export function plan({ profile: p, start, logs }, q, now = Date.now()) {
  const week = Math.floor((now - start) / 604800000),
    w = week % 8,
    cycle = 1 + Math.floor(week / 8);
  const last = logs.at(-1),
    count = logs.filter((l) => l.week === week).length;
  const sport = +p.run + +p.other;
  const days = Math.min(
    +p.days,
    sport >= 4 ? 1 : p.level === "Base" || sport >= 2 ? 2 : 3,
  );
  const info = { week, w, cycle, count, days };
  const block =
    p.age < 18 || p.limit === "Sim" || q.pain !== "Não"
      ? "Suspenda o treino e procure avaliação profissional."
      : q.fatigue === "Alta" || q.sleep === "Ruim"
        ? "Descanse e reavalie amanhã."
        : count >= days
          ? "Meta semanal atingida. Volte na próxima semana."
          : last && now - last.time < 48 * 3600000
            ? "Reserve 48 h entre sessões."
            : "";
  if (block) return { ...info, block };
  const reduced =
    q.fatigue === "Moderada" ||
    q.sleep === "Regular" ||
    last?.result === "Queda" ||
    w === 7 ||
    sport >= 5;
  const power =
    !reduced &&
    [4, 5].includes(w) &&
    p.level !== "Base" &&
    p.age < 65 &&
    sport < 3;
  const history = logs.filter(
    (l) => l.week < week && l.week >= week - 2 && !l.reduced,
  );
  const good =
    history.length >= 2 &&
    history.slice(-2).every((l) => l.result === "Com folga");
  const prior = logs.filter((l) => l.cycle === cycle - 1 && !l.reduced);
  const poor = (id) => {
    const a = prior.flatMap((l) => l.rows.filter((r) => r.id === id)).slice(-2);
    return a.length === 2 && a.every((r) => !r.done);
  };
  const squat = p.gear === "Halteres" && !poor(1) ? 1 : 0;
  const ids = reduced
    ? [5, 6, 4, 7]
    : [
        5,
        6,
        10,
        11,
        ...(power ? [12, 3, 9] : []),
        squat,
        ...(power ? [] : [2]),
        ...(p.gear === "Halteres" && !poor(8) ? [8] : []),
        4,
        7,
      ];
  return {
    ...info,
    reduced,
    power,
    review: cycle > 1 && [1, 8].some(poor),
    items: ids.map((id) => {
      const previous = logs
        .flatMap((l) => l.rows)
        .filter((r) => r.id === id)
        .at(-1);
      const kg = previous?.kg ?? (+p[id] || 0);
      const firstWeek =
        w === 0 &&
        !logs.some((l) => l.week === week && l.rows.some((r) => r.id === id));
      const recent = logs.some(
        (l) => now - l.time < 21 * 86400000 && l.rows.some((r) => r.id === id),
      );
      const base = previous && !recent ? 0 : kg;
      const strength = [0, 1, 2, 8].includes(id);
      const raise =
        good &&
        [2, 3, 6].includes(w) &&
        previous &&
        history
          .slice(-2)
          .every((l) =>
            l.rows.some((r) => r.id === id && r.kg === kg && r.done),
          );
      return {
        id,
        sets: reduced
          ? 1
          : strength && w >= 2 && p.level !== "Base" && p.age < 65
            ? 3
            : [10, 11].includes(id) &&
                (p.level === "Base" || w < 2 || sport >= 3 || p.age >= 65)
              ? 1
              : baseSets[id],
        reps: strength
          ? (w < 2 ? 8 : 6) + (raise && !kg ? 1 : 0)
          : baseReps[id],
        kg: Math.floor(base * (firstWeek ? 0.85 : raise ? 1.025 : 1) * 10) / 10,
      };
    }),
  };
}
