import { exercises as ex, artId, unit, loaded } from "./library.js";
import { sequence } from "./illustrations.js";
import { plan, phases, status, ready, groups } from "./engine.js";
import { options, periods, parseBackup } from "./backup.js";
const $ = (s) => document.querySelector(s),
  key = "kratos.1";
const data = JSON.parse(localStorage.getItem(key) || "null") || {
  profile: {},
  logs: [],
  tests: [],
};
const tabs = {
  perfil: "Perfil",
  forca: "Musculação",
  corrida: "Corrida",
  artes: "Artes marciais",
  diario: "Diário",
};
const measures = [
  "Preensão · kgf",
  "Salto · cm",
  "10 m · s",
  "Caminhada 6 min · m",
  "Equilíbrio · s",
  "Recuperação · bpm",
];
const date = (n) => new Date(n).toLocaleDateString("pt-BR");
const escape = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const selected = (a, b) => (String(a) === String(b) ? "selected" : "");
const save = () => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    alert("Sem espaço para salvar. Exporte os dados.");
    location.reload();
    return false;
  }
};
const caution =
  "<aside>Treino esportivo para adultos saudáveis. Interrompa ao sentir dor ou tontura. Dor no peito, desmaio ou falta de ar intensa exigem atendimento urgente. Não use cargas máximas nem treine até a falha.</aside>";
const sources = `<details><summary>Fontes e limites do plano</summary><p>O <a href="https://pubmed.ncbi.nlm.nih.gov/41843416/">posicionamento do ACSM</a> orienta o uso de resistência progressiva, volume e velocidade de execução conforme o objetivo. Uma <a href="https://pubmed.ncbi.nlm.nih.gov/36834211/">revisão de esportes de combate</a> descreve benefícios físicos do treino de força.</p><p>A <a href="https://www.who.int/news-room/fact-sheets/detail/physical-activity">OMS</a> orienta a prática regular de atividade física. As séries, trocas de exercício e regras de recuperação são propostas do app. Não medem impacto nem substituem avaliação profissional.</p></details>`;
function periodSelect(name, value) {
  return `<select aria-label="Prazo de troca" name="${name}">${periods.map((n) => `<option value="${n}" ${selected(n, value)}>${n ? n + " semana" + (n === 1 ? "" : "s") : "Somente manual"}</option>`).join("")}</select>`;
}
function choose(k, title, values, v) {
  return `<label>${title}<select name="${k}" required><option value="">Selecione</option>${values.map((x) => `<option ${selected(x, v)}>${x}</option>`).join("")}</select></label>`;
}
function slider(k, title, min, max, step, initial, u) {
  const v = +data.profile[k] || (+data.profile[k] === 0 ? 0 : initial);
  return `<label class=slider>${title}<output>${v} ${u}</output><input type=range name="${k}" min="${min}" max="${max}" step="${step}" value="${v}" data-unit="${u}"></label>`;
}
const num = (name, title, max, v = "", step = 1) =>
  `<label>${title}<input required type=number inputmode="${step === 1 ? "numeric" : "decimal"}" name="${name}" min="0" max="${max}" value="${escape(v)}" step="${step}"></label>`;
function profile() {
  const p = data.profile;
  const field = (k, l) => choose(k, l, options[k], p[k]);
  return `<section class=hero><small>Preparação esportiva</small><h1>Seu perfil</h1><p>Força, controle e resistência.</p></section>
 <p>Confira os valores sugeridos e ajuste as barras antes de salvar. Os dados ficam neste navegador.</p>
 <form id=profile>
 <article><small>01 / Corpo</small>${slider("age", "Idade", 18, 100, 1, 30, "anos")}${slider("height", "Altura", 110, 240, 1, 175, "cm")}${slider("weight", "Peso", 30, 300, 0.1, 75, "kg")}${field("limit", "Dor, limitação ou restrição médica?")}</article>
 <article><small>02 / Recuperação</small>${slider("hours", "Sono habitual", 0, 14, 0.5, 8, "h")}${slider("water", "Água por dia", 0, 10, 0.1, 2, "L")}${field("meals", "Alimentação atual")}${field("routine", "Exigência física da rotina")}<p>Registre o que consome. A barra de água não indica uma meta.</p></article>
 <article><small>03 / Objetivo</small>${field("goal", "Prioridade")}${field("level", "Experiência em musculação")}${field("running", "Corrida contínua confortável")}${field("gear", "Equipamento")}${slider("days", "Dias disponíveis", 1, 7, 1, 3, "/ semana")}${slider("run", "Corridas fora do app", 0, 21, 1, 0, "/ semana")}${slider("other", "Outras sessões esportivas", 0, 21, 1, 0, "/ semana")}
 <div class=grid>${num(1, "Goblet habitual (kg)", 150, p[1] ?? 0, 0.1)}${num(8, "Remada por lado (kg)", 150, p[8] ?? 0, 0.1)}</div><p>Use zero sem carga conhecida.</p>
 <label>Troca padrão dos exercícios${periodSelect("period", p.period ?? 4)}</label><p>As escolhas individuais prevalecem. Você pode manter um exercício enquanto houver progresso.</p></article>
 ${caution}<button>Salvar e abrir rotina →</button></form>${sources}${storage()}`;
}
function storage() {
  return '<details><summary>Dados e backup</summary><p>Limpar os dados do site apaga o histórico local. Guarde o arquivo em local privado.</p><button id=backup>Exportar JSON</button><label>Restaurar JSON<input id=restore type=file accept=".json,application/json"></label></details>';
}
function bindProfile() {
  const f = $("#profile");
  f.oninput = (e) => {
    const x = e.target;
    if (x.type === "range")
      x.previousElementSibling.textContent = x.value + " " + x.dataset.unit;
  };
  f.onsubmit = (e) => {
    e.preventDefault();
    const p = Object.fromEntries(new FormData(f));
    p.version = 2;
    if (data.profile.period !== p.period) data.rotationStart = Date.now();
    data.profile = p;
    data.start ??= Date.now();
    if (!save()) return;
    modes.forca = Math.max(0, groups.forca.indexOf(p.goal));
    const destination =
      p.goal === "Corrida"
        ? "corrida"
        : p.goal === "Artes marciais"
          ? "artes"
          : "forca";
    if (location.hash === "#" + destination) render();
    else location.hash = destination;
  };
}
function bindStorage() {
  $("#backup").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(data)], { type: "application/json" }),
    );
    a.download = "KRATOS.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  };
  $("#restore").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const next = parseBackup(await file.text());
      if (
        confirm(
          "Substituir os dados deste aparelho pelo backup com " +
            next.logs.length +
            " treinos?",
        )
      ) {
        localStorage.setItem(key, JSON.stringify(next));
        location.hash = "perfil";
        location.reload();
      }
    } catch {
      alert(
        "Não foi possível restaurar esse arquivo. Os dados anteriores foram mantidos.",
      );
    }
  };
}
const modes = {
  forca: Math.max(0, groups.forca.indexOf(data.profile.goal)),
  corrida: 0,
  artes: 0,
};
const descriptions = {
  forca: [
    "Volume moderado para massa muscular. Termine com três repetições em reserva.",
    "Repetições curtas e controladas. Mantenha três em reserva, sem testar máximas.",
    "Coordenação sem contato e potência muscular. Pare ao perder velocidade ou equilíbrio.",
  ],
  corrida: [
    "Ritmo confortável. Você deve conseguir conversar durante o percurso.",
    "Trechos fortes sustentáveis com recuperação andando. Nunca corra a toda velocidade até a exaustão.",
  ],
  artes: [
    "Kickboxing · coordenação de braços e esquiva lateral no ar.",
    "Jiu-Jitsu · mobilidade, controle de quadril e ponte no solo.",
    "Muay Thai · equilíbrio e coordenação das pernas no ar.",
  ],
};
const videoIds = [10, 11, 13, 14, 16];
function lesson(id) {
  const [name, type, muscle, cue, warn, alt, speed, rest] = ex[id],
    art = artId(id);
  return `<small>${type}</small><h3>${name}</h3>${sequence(art)}<p>${cue}</p>
 ${videoIds.includes(art) ? `<video controls playsinline muted loop preload=none aria-label="Demonstração de ${name}" src="media/${art}.mp4"></video><p class=hint>Vídeo ilustrativo · 6 s · legendas integradas · sem áudio</p>` : ""}
 <p class=tempo>${speed} · pausa entre séries ${rest} s</p><p class=precaution>${warn}</p><details><summary>Foco e alternativa</summary>${muscle} · ${alt}</details>`;
}
function workout(area) {
  const m = modes[area],
    s = status(data);
  return `<section class=hero><small>Ciclo ${s.cycle} · semana ${s.w + 1}/8</small><h1>${tabs[area]}</h1><p>${phases[s.w]} · ${s.count}/${s.days} sessões na semana</p></section>
 <div class=switch>${groups[area].map((name, i) => `<button data-mode="${i}" aria-pressed="${m === i}">${name}</button>`).join("")}</div>
 <p>${descriptions[area][m]}</p>
 ${area === "artes" ? "<aside>Prática individual sem contato. Aprenda com instrutor qualificado em ambiente esportivo. Em conflitos reais, afaste-se, busque abrigo e peça ajuda.</aside>" : ""}
 ${caution}<form id=check><article><small>Como você está hoje?</small>${choose("pain", "Dor, tontura ou sintomas incomuns?", ["Sim", "Não"])}${choose("sleep", "Sono da última noite", ["Bom", "Regular", "Ruim"])}${choose("fatigue", "Fadiga muscular", ["Baixa", "Moderada", "Alta"])}<button>Preparar sessão →</button></article></form>
 <div id=session aria-live=polite></div>
 ${area === "artes" ? `<details id=study><summary>Ver aulas e vídeos · ${groups.artes[m]}</summary>${[[10, 13], [14], [16, 11]][m].map((i) => `<article>${lesson(i)}</article>`).join("")}</details>` : ""}${sources}`;
}
function card(item, n) {
  const { id, choices, index, sets, reps, period, next, kg } = item;
  return `<article class=exercise data-id="${id}">${lesson(id)}
 <h3>${sets} × ${reps} ${unit(id)}</h3>
 <p>${kg ? kg + " kg ou menos · carga anterior" : "Sem carga externa indicada"}${item.easy ? " · duas sessões com folga" : ""}</p>
 <div class=swap><label>Trocar a cada ${periodSelect("period" + n, period)}</label>
 <button type=button data-swap="${n}">Trocar agora</button></div>
 <p class=hint>${next ? "Próxima troca em " + date(next) : "Troca manual"} · ${ex[choices[(index + 1) % choices.length]][0]}</p>
 <div class=grid>${num("s" + n, "Séries feitas", sets)}${num("r" + n, unit(id), 500)}${loaded(id) ? num("k" + n, "kg", 150, "", 0.1) : ""}</div></article>`;
}
function bindWorkout(area) {
  document.querySelectorAll("[data-mode]").forEach(
    (el) =>
      (el.onclick = () => {
        modes[area] = +el.dataset.mode;
        render();
      }),
  );
  const check = $("#check"),
    target = $("#session");
  check.onchange = () => {
    target.replaceChildren();
    if (check.elements.pain.value === "Sim")
      target.textContent = "Pare e procure avaliação profissional.";
  };
  check.onsubmit = (e) => {
    e.preventDefault();
    const q = Object.fromEntries(new FormData(check)),
      mode = modes[area];
    const make = () => plan(data, area, mode, q);
    const a = make();
    if (a.block) {
      target.innerHTML = "<aside>" + a.block + "</aside>";
      return;
    }
    const advice = a.light
      ? "Volume reduzido por recuperação, rotina ou desempenho. Sem corrida intensa ou explosão."
      : area === "corrida" && mode === 1 && !a.runner
        ? "Intervalos fortes substituídos por base leve. Exigem corrida confortável por 30 minutos, recuperação e rotina compatíveis."
        : area === "forca" && mode === 2 && !a.power
          ? "Priorize a base neste momento. A progressão rápida depende de experiência e recuperação."
          : "Treine com controle e termine antes da falha.";
    target.innerHTML = `<h2>${a.track}</h2><aside>${advice}</aside><p>${data.profile.weight} kg · ${data.profile.height} cm · respeite sua amplitude. Registre o realizado por série. Para pular, informe zero nos campos do exercício. Troque antes de preencher.</p>
 <form id=record>${a.items.map(card).join("")}${choose("result", "Desempenho em relação ao habitual", ["Com folga", "Estável", "Queda"])}<button>Salvar sessão</button></form>`;
    const f = $("#record");
    function change(n, swap) {
      const old = a.items[n],
        el = f.querySelectorAll(".exercise")[n];
      if (
        swap &&
        Array.from(el.querySelectorAll("input")).some((x) => x.value) &&
        !confirm("Limpar apenas os valores deste exercício e trocar?")
      )
        return;
      data.rotation ??= {};
      data.rotation[old.key] = {
        index: (old.index + Number(swap)) % old.choices.length,
        from: Date.now(),
        period: +f.elements["period" + n].value,
      };
      if (!save()) return;
      const fresh = make();
      if (fresh.block || fresh.week !== a.week) return render();
      const item = (a.items[n] = fresh.items[n]);
      if (swap) el.outerHTML = card(item, n);
      else
        el.querySelector(".swap + .hint").textContent =
          (item.next ? "Próxima troca em " + date(item.next) : "Troca manual") +
          " · " +
          ex[item.choices[(item.index + 1) % item.choices.length]][0];
    }
    f.onclick = (e) => {
      if (e.target.dataset.swap !== undefined)
        change(+e.target.dataset.swap, true);
    };
    f.onchange = (e) => {
      if (e.target.name.startsWith("period"))
        change(+e.target.name.slice(6), false);
    };
    f.onsubmit = (e) => {
      e.preventDefault();
      const fresh = make();
      if (
        fresh.block ||
        fresh.week !== a.week ||
        fresh.items.some((x, n) => x.id !== a.items[n].id)
      ) {
        alert("Sessão desatualizada. Prepare uma nova sessão.");
        return render();
      }
      const v = Object.fromEntries(new FormData(f));
      const rows = a.items
        .map(({ id, sets, reps }, n) => ({
          id,
          sets: +v["s" + n],
          reps: +v["r" + n],
          kg: +v["k" + n] || 0,
          done: +v["s" + n] >= sets && +v["r" + n] >= reps,
        }))
        .filter((r) => r.sets && r.reps);
      if (!rows.length) return alert("Registre pelo menos um exercício.");
      data.logs.push({
        time: Date.now(),
        week: a.week,
        cycle: a.cycle,
        reduced: a.light,
        track: a.track,
        result: v.result,
        rows,
        ...q,
      });
      if (save()) location.hash = "diario";
    };
  };
}
function progress() {
  const ids = [...new Set(data.logs.flatMap((l) => l.rows.map((r) => r.id)))];
  if (!ids.length) return "";
  return `<article><small>Progresso por exercício</small><label>Comparar registros<select id=metric>${ids.map((id) => `<option value="${id}">${ex[id][0]}</option>`).join("")}</select></label><div id=trend></div></article>`;
}
function bindProgress() {
  const select = $("#metric");
  if (!select) return;
  select.onchange = () => {
    const id = +select.value;
    const rows = data.logs
      .flatMap((l) =>
        l.rows
          .filter((r) => r.id === id)
          .map((r) => ({
            time: l.time,
            value: loaded(id) ? r.kg : r.sets * r.reps,
          })),
      )
      .slice(-12);
    const max = Math.max(1, ...rows.map((r) => r.value));
    $("#trend").innerHTML =
      `<p>${loaded(id) ? "Carga registrada (kg)" : "Volume por sessão (" + unit(id) + ")"} · últimos ${rows.length} registros</p><div class=bars>${rows.map((r) => `<i style="height:${(100 * r.value) / max}%"></i>`).join("")}</div>${rows.map((r) => date(r.time) + " · " + r.value).join("<br>")}`;
  };
  select.onchange();
}
function diary() {
  return `<h1>Diário</h1><p>${data.logs.length} sessões · ${data.tests.length} avaliações</p>${progress()}${[
    ...data.logs,
    ...data.tests,
  ]
    .sort((a, b) => b.time - a.time)
    .map(
      (l) =>
        `<article><small>${date(l.time)}</small>${l.rows ? `<h3>${escape(l.track || "Treino anterior")}</h3>Ciclo ${l.cycle} · semana ${(l.week % 8) + 1} · ${escape(l.result)}` + l.rows.map((r) => `<p>${ex[r.id][0]} · ${r.sets} × ${r.reps} ${unit(r.id)}${r.kg ? " · " + r.kg + " kg" : ""}</p>`).join("") : measures[l.i] + " · " + l.v}</article>`,
    )
    .join("")}${storage()}`;
}
function render() {
  const requested = location.hash.slice(1),
    done = ready(data.profile);
  const area = done && Object.hasOwn(tabs, requested) ? requested : "perfil";
  $("nav").innerHTML = Object.entries(tabs)
    .filter(([id]) => done || id === "perfil")
    .map(([id, name]) =>
      id === area ? `<b>${name}</b>` : `<a href="#${id}">${name}</a>`,
    )
    .join("");
  $("main").innerHTML =
    area === "perfil" ? profile() : area === "diario" ? diary() : workout(area);
  if (area === "diario") bindProgress();
  if (area === "perfil") bindProfile();
  if ($("#restore")) bindStorage();
  if (groups[area]) bindWorkout(area);
  $("nav b").scrollIntoView({ inline: "center" });
  scrollTo(0, 0);
}
window.onhashchange = render;
window.onstorage = (e) => {
  if (e.key === key) location.reload();
};
navigator.serviceWorker?.register("./sw.js");
render();
