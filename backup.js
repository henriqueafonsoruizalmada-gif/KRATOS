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
    check(["Peso corporal", "Halteres"].includes(p.gear));
    check(["Sim", "Não"].includes(p.limit));
  } else check(!Object.keys(p).length && !d.logs.length);
  for (const t of d.tests)
    check(
      time(t.time) &&
        Number.isInteger(t.i) &&
        number(t.i, 0, 5) &&
        number(t.v, 0.01, 5000),
    );
  let last = 0;
  for (const l of d.logs) {
    check(time(l.time) && l.time >= last && l.time >= d.start);
    last = l.time;
    check(
      l.week === Math.floor((l.time - d.start) / 604800000) &&
        l.cycle === Math.floor(l.week / 8) + 1,
    );
    check(
      ["Com folga", "Estável", "Queda"].includes(l.result) &&
        ["Bom", "Regular"].includes(l.sleep) &&
        ["Baixa", "Moderada"].includes(l.fatigue) &&
        l.pain === "Não",
    );
    check(
      Array.isArray(l.rows) && l.rows.length && typeof l.reduced === "boolean",
    );
    for (const r of l.rows) {
      check(
        Number.isInteger(r.id) &&
          number(r.id, 0, exercises.length - 1) &&
          number(r.kg, 0, [1, 8].includes(r.id) ? 150 : 0),
      );
      check(
        Number.isInteger(r.sets) &&
          number(r.sets, 1, 3) &&
          Number.isInteger(r.reps) &&
          number(r.reps, 1, 500) &&
          typeof r.done === "boolean",
      );
    }
  }
  return d;
}
