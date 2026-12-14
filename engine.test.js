import assert from "node:assert/strict";
import { plan, weekMs, groups } from "./docs/engine.js";
import { baseSets, baseReps, exercises, artId } from "./docs/library.js";
import { sequence } from "./docs/illustrations.js";
import { parseBackup } from "./docs/backup.js";
const profile = {
  version: 2,
  age: "31",
  height: "177",
  weight: "74",
  level: "Intermediária",
  goal: "Força",
  gear: "Halteres",
  running: "30 min ou mais",
  limit: "Não",
  routine: "Ativa",
  meals: "Regular",
  hours: "8",
  water: "2",
  period: "4",
  days: "3",
  run: "0",
  other: "0",
  1: "12",
  8: "6",
};
const start = Date.now() - 10 * weekMs,
  state = { start, profile, logs: [], tests: [] };
const q = { sleep: "Bom", fatigue: "Baixa", pain: "Não" };
const get = (a = "forca", m = 0, w = 0, p = {}, s = {}, d = {}) =>
  plan(
    { ...state, ...d, profile: { ...profile, ...p } },
    a,
    m,
    { ...q, ...s },
    start + w * weekMs,
  );
for (let id = 0; id < exercises.length; id++) {
  assert.ok(baseSets[id] && baseReps[id]);
  const svg = sequence(artId(id));
  assert.doesNotMatch(svg, /NaN|undefined/);
  assert.ok(svg.includes("<svg"));
}
for (const [a, labels] of Object.entries(groups))
  for (const m of labels.keys()) {
    for (const gear of ["Peso corporal", "Halteres"])
      for (let w = 0; w < 8; w++) {
        const r = get(a, m, w, { gear });
        assert.equal(r.light, w === 7);
        for (const item of r.items) {
          assert.ok(item.choices.length >= 2 && item.next > start + w * weekMs);
          assert.ok(item.sets > 0 && item.reps > 0);
          if (gear === "Peso corporal") assert.equal(item.kg, 0);
          const rule = {
            from: start + w * weekMs,
            period: 1,
            index: item.index,
          };
          const changed = get(
            a,
            m,
            w + 0.15,
            { gear },
            {},
            { rotation: { [item.key]: rule } },
          );
          assert.equal(
            changed.items.find((x) => x.key === item.key).id,
            item.id,
          );
        }
      }
  }
assert.ok(get("forca", 2, 4).items.some((x) => x.id === 26));
assert.ok(
  get("forca", 2, 4, { level: "Base" }).items.every(
    (x) => ![12, 26, 3, 25].includes(x.id),
  ),
);
assert.ok(get("corrida", 1).items.some((x) => x.id === 19));
assert.ok(
  get("corrida", 1, 0, { running: "Iniciante" }).items.every(
    (x) => x.id !== 19,
  ),
);
assert.ok(get("artes", 1).items.some((x) => x.id === 14));
assert.ok(get("artes", 0, 0, {}, { pain: "Sim" }).block);
assert.ok(get("corrida", 0, 0, {}, { fatigue: "Alta" }).block);
assert.ok(get("forca", 0, 0, { hours: 4 }).block);
assert.ok(get("forca", 0, 0, { limit: "Sim" }).block);
assert.ok(get("corrida", 1, 0, {}, { sleep: "Regular" }).light);
const x = get().items[2];
const rotation = { [x.key]: { index: 0, period: 2, from: start } };
assert.equal(
  get("forca", 0, 2, {}, {}, { rotation }).items[2].id,
  x.choices[1],
);
assert.equal(get("forca", 0, 2).items[2].id, x.id);
const logs = [0, 3].map((d) => ({
  time: start + d * 86400000,
  week: 0,
  cycle: 1,
  track: "Hipertrofia",
  result: "Com folga",
  rows: [{ id: 1, sets: 2, reps: 8, kg: 10, done: true }],
  reduced: false,
  ...q,
}));
assert.ok(get("forca", 0, 0.5, {}, {}, { logs }).block);
assert.equal(get("forca", 0, 1, {}, {}, { logs }).items[2].reps, 9);
assert.deepEqual(
  parseBackup(JSON.stringify({ ...state, logs, rotation })).logs,
  logs,
);
console.log(
  "Validated all 8 routines across all phases, rotation, progression, safety and backups",
);
const gymState = {
  ...state,
  gymStart: start,
  profile: {
    ...profile,
    gear: "Academia",
    goal: "Hipertrofia",
    days: "5",
    period: "8",
  },
  logs: [],
};
const gymAt = (day) => plan(gymState, "forca", 0, q, start + day * 86400000);
const originalA = gymAt(0);
assert.deepEqual(
  originalA.items.map((x) => [x.sets, x.reps, x.max]),
  [
    [4, 8, 12],
    [3, 8, 12],
    [4, 8, 12],
    [4, 12, 15],
    [3, 12, 15],
    [3, 8, 12],
    [3, 10, 15],
  ],
);
for (const [gym, day] of [0, 2, 3, 4].entries()) {
  const a = gymAt(day);
  assert.equal(a.gym, gym);
  assert.equal(a.items.length, gym === 3 ? 5 : 7);
  gymState.logs.push({
    ...q,
    time: start + day * 86400000,
    week: 0,
    cycle: 1,
    gym,
    track: a.track,
    result: "Com folga",
    reduced: false,
    rows: a.items.map((x) => ({
      id: x.id,
      sets: x.sets,
      reps: x.max,
      done: true,
      kg: x.id === 55 ? 260 : 10,
    })),
  });
  if (!gym) assert.match(gymAt(1).block, /48/);
  if (gym === 2) {
    gymState.profile.days = "3";
    assert.ok(gymAt(4).block);
    assert.equal(gymAt(7).gym, 3);
    gymState.profile.days = "5";
  }
}
parseBackup(JSON.stringify(gymState));
assert.equal(gymAt(5).light, true);
assert.equal(gymAt(7).items[0].kg, 10);
assert.equal(gymAt(49).light, true);
assert.equal(gymAt(56).items[0].id, 28);
assert.equal(gymAt(56).items[0].kg, 0);
assert.equal(gymAt(56).gym, 0);
console.log("Gym A–D, recovery, rotation and heavy-load backup OK");
const chest = (w, p = {}, s = {}, d = {}) =>
  get("forca", 2, w, { gear: "Academia", period: "8", ...p }, s, d);
assert.equal(chest(0).items[2].id, 2);
assert.equal(chest(2, { level: "Base" }).items[2].id, 2);
assert.equal(chest(2, {}, { fatigue: "Moderada" }).light, true);
assert.ok(chest(2, {}, { pain: "Sim" }).block);
assert.equal(chest(7).light, true);
const pec = chest(2).items[2];
assert.deepEqual([pec.id, pec.sets, pec.reps, pec.kg], [71, 2, 4, 0]);
assert.equal(chest(2, { gear: "Halteres" }).items[2].id, 72);
assert.equal(chest(2, { gear: "Peso corporal" }).items[2].id, 12);
assert.equal(
  chest(
    2,
    {},
    {},
    { logs: [{ week: 1, time: start + weekMs, rows: [{ id: 71, kg: 80 }] }] },
  ).items[2].kg,
  0,
);
console.log("Power chest, equipment, readiness and load isolation OK");
