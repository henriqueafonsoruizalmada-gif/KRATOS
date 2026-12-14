import { exercises } from "./library.js";
export function parseBackup(text, now = Date.now()) {
  const d = JSON.parse(text);
  function check(ok) {
    if (!ok) throw new Error("Arquivo incompatível");
  }
  const number = (v, min, max) =>
    typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
  const time = (t) => Number.isSafeInteger(t) && number(t, 1, now);
  check(d && Array.isArray(d.tests) && Array.isArray(d.logs));
  const p = d.profile;
  check(p && typeof p === "object" && !Array.isArray(p));
  if (d.start !== undefined) {
    check(time(d.start));
    for (const [k, min, max] of [
      ["age", 18, 100],
      ["weight", 30, 300],
      ["height", 110, 240],
      ["days", 1, 7],
      ["run", 0, 21],
      ["other", 0, 21],
      [1, 0, 150],
      [8, 0, 150],
    ]) {
      check(
        typeof p[k] === "string" &&
          /^\d+(\.\d+)?$/.test(p[k]) &&
          number(+p[k], min, max),
      );
    }
    check(["Base", "Intermediária", "Avançada"].includes(p.level));
    check(["Peso corporal", "Halteres", "Academia"].includes(p.gear));
    check(["Sim", "Não"].includes(p.limit));
  } else check(!Object.keys(p).length && !d.logs.length);
  if (p.version === 2) {
    check(time(d.start));
    check(
      number(+p.hours, 0, 14) &&
        number(+p.water, 0, 10) &&
        periods.includes(+p.period),
    );
    for (const [key, values] of Object.entries(options))
      check(values.includes(p[key]));
  }
  if (d.rotationStart !== undefined) check(time(d.rotationStart));
  if (d.rotation !== undefined) {
    check(
      d.rotation &&
        typeof d.rotation === "object" &&
        !Array.isArray(d.rotation),
    );
    for (const [key, v] of Object.entries(d.rotation)) {
      check(
        /^(light|forca|artes|corrida)-[0-9_-]+$/.test(key) &&
          time(v.from) &&
          periods.includes(v.period) &&
          Number.isInteger(v.index) &&
          number(v.index, 0, 2),
      );
    }
  }
  for (const t of d.tests)
    check(
      time(t.time) &&
        Number.isInteger(t.i) &&
        number(t.i, 0, 5) &&
        number(t.v, 0.01, 5000),
    );
  if (d.gymStart !== undefined) check(time(d.gymStart));
  let last = 0;
  for (const l of d.logs) {
    if (l.gym !== undefined)
      check(Number.isInteger(l.gym) && number(l.gym, 0, 3));
    check(time(l.time) && l.time >= last && l.time >= d.start);
    last = l.time;
    check(
      l.week === Math.floor((l.time - d.start) / 604800000) &&
        l.cycle === Math.floor(l.week / 8) + 1,
    );
    const presence =
      Number.isInteger(l.gym) &&
      l.result === "Sem dados de desempenho" &&
      l.rows?.length === 0;
    check(
      (presence || ["Com folga", "Estável", "Queda"].includes(l.result)) &&
        ["Bom", "Regular"].includes(l.sleep) &&
        ["Baixa", "Moderada"].includes(l.fatigue) &&
        l.pain === "Não",
    );
    check(
      Array.isArray(l.rows) &&
        (presence || l.rows.length) &&
        typeof l.reduced === "boolean",
    );
    for (const r of l.rows) {
      check(
        Number.isInteger(r.id) &&
          number(r.id, 0, exercises.length - 1) &&
          number(
            r.kg,
            0,
            r.id >= 27 ? 1000 : [1, 8, 24].includes(r.id) ? 150 : 0,
          ),
      );
      check(
        Number.isInteger(r.sets) &&
          number(r.sets, 1, r.id >= 27 ? 4 : 3) &&
          Number.isInteger(r.reps) &&
          number(r.reps, 1, 500) &&
          typeof r.done === "boolean",
      );
    }
  }
  if (d.daily !== undefined) {
    const q = d.daily;
    check(
      q &&
        typeof q.day === "string" &&
        Number.isFinite(Date.parse(q.day)) &&
        ["Sim", "Não"].includes(q.pain) &&
        ["Bom", "Regular", "Ruim"].includes(q.sleep) &&
        ["Baixa", "Moderada", "Alta"].includes(q.fatigue),
    );
  }
  check(d.showGuides === undefined || typeof d.showGuides === "boolean");
  return d;
}
export const options = {
  level: ["Base", "Intermediária", "Avançada"],
  gear: ["Peso corporal", "Halteres", "Academia"],
  limit: ["Não", "Sim"],
  running: ["Iniciante", "Até 30 min", "30 min ou mais"],
  routine: ["Sedentária", "Ativa", "Intensa"],
  meals: ["Regular", "Irregular", "Insuficiente"],
  goal: ["Hipertrofia", "Força", "Potência", "Corrida", "Artes marciais"],
};
export const periods = [0, 1, 2, 4, 6, 8];
