import assert from "node:assert/strict";
import { plan } from "./docs/engine.js";
const day = 86400000;
const profile = {
  age: 28,
  weight: 75,
  height: 180,
  gear: "Halteres",
  level: "Avançada",
  days: 3,
  run: 0,
  other: 0,
  1: 20,
};
const q = { sleep: "Bom", pain: "Não", fatigue: "Baixa" };
const get = (d, logs = [], changes = {}, p = {}) =>
  plan(
    { profile: { ...profile, ...p }, start: 0, logs },
    { ...q, ...changes },
    d * day,
  );
assert(get(0, [], { pain: "Sim" }).block);
assert(get(0, [], { sleep: "Ruim" }).block);
assert(get(0, [], { fatigue: "Alta" }).block);
assert(get(0, [], {}, { limit: "Sim" }).block);
assert(get(0, [], {}, { age: 16 }).block);
assert(get(28).items.some((r) => r.id === 3));
assert(!get(28, [], {}, { level: "Base" }).items.some((r) => r.id === 3));
assert(get(49).reduced);
assert.equal(get(56).cycle, 2);
const logs = [7, 10].map((d) => ({
  time: d * day,
  week: 1,
  cycle: 1,
  result: "Com folga",
  rows: [{ id: 1, done: true, kg: 20 }],
}));
assert(get(11, logs).block);
assert.equal(get(14, logs).items.find((r) => r.id === 1).kg, 20.5);
assert(get(56, logs).items.some((r) => r.id === 1));
logs.forEach((l) => (l.rows[0].done = false));
assert(!get(56, logs).items.some((r) => r.id === 1));
logs[1].result = "Queda";
assert(get(14, logs).reduced);
console.log("Safety and progression OK");

import { exercises, baseSets, baseReps } from "./docs/library.js";
import { sequence } from "./docs/illustrations.js";
for (const [id] of exercises.entries()) {
  const drawing = sequence(id);
  assert.ok((drawing.match(/<svg/g) || []).length >= 2);
  assert.doesNotMatch(drawing, /undefined|NaN/);
  assert.ok(baseSets[id] && baseReps[id]);
}
for (let w = 0; w < 8; w++) {
  for (const level of ["Base", "Intermediária", "Avançada"]) {
    for (const gear of ["Peso corporal", "Halteres"]) {
      const items = get(w * 7, [], {}, { level, gear }).items;
      for (const item of items) {
        assert.ok(item.reps > 0 && item.sets > 0 && sequence(item.id));
        if (item.id >= 10) assert.equal(item.kg, 0);
      }
      for (const id of [10, 11])
        assert.equal(
          items.some((r) => r.id === id),
          w !== 7,
        );
      assert.equal(
        items.some((r) => r.id === 12),
        level !== "Base" && [4, 5].includes(w),
      );
      assert.ok(
        !items.some((r) => r.id === 12) || !items.some((r) => r.id === 2),
      );
      assert.ok(
        get(w * 7, [], { fatigue: "Moderada" }, { level, gear }).items.every(
          (r) => [4, 5, 6, 7].includes(r.id),
        ),
      );
    }
  }
}
console.log("Illustrations, sports drills, power phase and light sessions OK");
