import { gymPlan, titles, gymDay } from "./gym.js";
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
 <label>Troca padrão dos exercícios${periodSelect("period", p.period ?? 8)}</label><p>Academia inclui máquinas, polias, barras e halteres. Em Hipertrofia e Força, escolha 8 semanas para revisar A–D a cada ciclo. As escolhas individuais prevalecem. Você pode manter um exercício enquanto houver progresso.</p></article>
 ${readiness()}${caution}<button>Salvar e abrir rotina →</button></form>${sources}${storage()}`;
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
    const { pain, sleep, fatigue } = p;
    data.daily = { day: today(), pain, sleep, fatigue };
    delete p.pain;
    delete p.sleep;
    delete p.fatigue;
    p.version = 2;
    if (data.profile.period !== p.period) data.rotationStart = Date.now();
    if (
      p.gear === "Academia" &&
      (!data.gymStart || data.profile.period !== p.period)
    )
      data.gymStart = Date.now();
    data.profile = p;
    data.start ??= Date.now();
    modes.forca = Math.max(0, groups.forca.indexOf(p.goal));
    data.modes = { ...modes };
    if (!save()) return;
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
for (const area of Object.keys(groups)) {
  const saved = data.modes?.[area];
  if (Number.isInteger(saved) && groups[area][saved]) modes[area] = saved;
}
const descriptions = {
  forca: [
    "Aumentar a massa muscular com séries de volume moderado e execução controlada.",
    "Desenvolver força para mover cargas com controle, sem testar o máximo.",
    "Desenvolver potência de empurrar com o peitoral e o tríceps, coordenando o trabalho de pernas e tronco. O treino não mede o impacto do soco.",
  ],
  corrida: [
    "Melhorar a resistência aeróbica para correr por mais tempo em ritmo confortável.",
    "Sustentar um ritmo forte por mais tempo, alternando corrida e caminhada sem esforço máximo.",
  ],
  artes: [
    "Desenvolver coordenação de braços e deslocamento lateral no Kickboxing sem contato.",
    "Melhorar a mobilidade do quadril e a estabilidade do tronco no solo para o Jiu-Jitsu.",
    "Desenvolver equilíbrio e controle das pernas no Muay Thai sem contato.",
  ],
};
const today = () => new Date().toDateString();
function readiness() {
  const q = data.daily?.day === today() ? data.daily : {};
  return `<article id=today><small>04 / Como você está hoje?</small>${choose("pain", "Dor, tontura ou sintomas incomuns?", ["Sim", "Não"], q.pain)}${choose("sleep", "Sono da última noite", ["Bom", "Regular", "Ruim"], q.sleep)}${choose("fatigue", "Fadiga muscular", ["Baixa", "Moderada", "Alta"], q.fatigue)}</article>`;
}
function currentPlan(area) {
  if (data.daily?.day !== today())
    return {
      block: "Atualize o sono, a fadiga e os sintomas de hoje no Perfil.",
    };
  const { pain, sleep, fatigue } = data.daily;
  return plan(data, area, modes[area], { pain, sleep, fatigue });
}
const illustrated = () => data.showGuides !== false;
const videoIds = [10, 11, 13, 14, 16];
function guide(id) {
  const [name, , muscle, cue, warn, alt, speed] = ex[id],
    art = artId(id);
  return `<div class=guide>${sequence(art)}<p>${cue}</p>
 ${videoIds.includes(art) ? `<video controls playsinline muted loop preload=none aria-label="Demonstração de ${name}" src="media/${art}.mp4"></video>` : ""}
 <p class=tempo>${speed}</p><p class=precaution>${warn}</p><details><summary>Foco e alternativa</summary>${muscle} · ${alt}</details></div>`;
}
function card(item, n) {
  const { id, choices, index, sets, reps, period, next, kg } = item;
  return `<li class=exercise data-id="${id}"><div class=dose><small>${String(n + 1).padStart(2, "0")}</small><div><h3>${ex[id][0]}</h3><span>${sets} × ${reps}${item.max ? "–" + item.max : ""} ${unit(id)}${kg ? " · referência " + kg + " kg" : ""}${sets > 1 ? " · pausa " + ex[id][7] + " s" : ""}</span>${item.max && item.easy ? "<p>Topo da faixa em duas sessões com folga. Se a técnica estiver firme, experimente o menor incremento disponível e volte ao início da faixa.</p>" : ""}</div>
 <button type=button class=swapToggle aria-label="Trocar ${ex[id][0]}" aria-expanded=false aria-controls="swap${n}">⇄</button></div>
 <div id="swap${n}" hidden><div class=swap><label>Trocar a cada ${periodSelect("period" + n, period)}</label><button type=button data-swap="${n}">Trocar agora</button></div>
 <p class=hint>${next ? "Revisão em " + date(next) : "Troca manual"} · ${ex[choices[(index + 1) % choices.length]][0]}</p></div>
 ${illustrated() ? guide(id) : ""}</li>`;
}
function gymOverview(s, m, a) {
  const next = gymDay(data);
  return `<article><small>ACADEMIA · SEQUÊNCIA A–D</small><h2>${a.light ? "Após recuperação" : "Próxima ficha"} · ${"ABCD"[next]}</h2><p>${titles[next]}</p>
 <p>Conclua a ficha ou registre as cargas para avançar. Com três idas, continue a sequência na semana seguinte. A quinta sessão é leve.</p>
 <details><summary>Consultar as quatro fichas</summary>${titles
   .map((title, i) => {
     const preview = gymPlan(data, s, Date.now(), m, i);
     return `<h3>${"ABCD"[i]} · ${title}</h3><ol>${preview.items.map((x) => `<li>${ex[x.id][0]} · ${x.sets} × ${x.reps}–${x.max}</li>`).join("")}</ol>`;
   })
   .join("")}</details>
 <p>Aqueça com séries leves. Use carga que permita mais 2–3 repetições com boa técnica. Registre kg por halter, total da barra ou valor indicado no mesmo aparelho. Não compare máquinas diferentes.</p></article>`;
}
function workout(area) {
  const m = modes[area],
    s = status(data),
    a = currentPlan(area);
  const advice = a.light
    ? "Recuperação hoje · sessão leve em vez da rotina habitual."
    : area === "corrida" && m === 1 && !a.runner
      ? "Base leve antes dos intervalos. Progrida quando correr 30 minutos confortavelmente e estiver recuperado."
      : area === "forca" && m === 2 && !a.power
        ? "Base de peitoral · pratique a flexão na parede com controle antes de acelerar."
        : area === "forca" && m === 2 && a.power
          ? "Peitoral · use resistência leve. Mantenha o controle e pare ao primeiro sinal de dor, assimetria ou perda de velocidade. Esta sessão substitui um treino do dia."
          : "";
  return `<section class=hero><small>Ciclo ${s.cycle} · semana ${s.w + 1}/8</small><h1>${tabs[area]}</h1><p>${phases[s.w]} · ${s.count}/${s.days} sessões na semana</p></section>
 <div class=switch>${groups[area].map((name, i) => `<button data-mode="${i}" aria-pressed="${m === i}">${name}</button>`).join("")}</div>
 <p class=objective>${descriptions[area][m]}</p>
 ${area === "forca" && m !== 2 && data.profile.gear === "Academia" ? gymOverview(s, m, a) : ""}
 <button type=button id=guides role=switch aria-checked="${illustrated()}"><span>Ilustrações e explicações</span><strong>${illustrated() ? "Ativado" : "Desativado"}</strong></button>
 <section id=session>${
   a.block
     ? `<aside>${a.block} <a href="#perfil">Perfil →</a></aside>`
     : `
 ${advice ? `<aside>${advice}</aside>` : ""}
 ${a.items.some((x) => x.id === 3) ? "<aside>Saltos somente com supervisão e domínio da aterrissagem.</aside>" : ""}
 <ol id=record>${a.items.map(card).join("")}</ol>
 ${a.gym !== undefined ? "<button type=button id=finish>Concluir sem registrar cargas</button>" : ""}
 <a class=journal href="#diario/${area}">Registrar no Diário →</a>`
 }</section>
 ${illustrated() && area === "artes" ? `<details id=study><summary>Aulas e vídeos · ${groups.artes[m]}</summary>${[[10, 13], [14], [16, 11]][m].map((id) => `<article><h3>${ex[id][0]}</h3>${guide(id)}</article>`).join("")}</details>` : ""}
 ${illustrated() ? caution + sources : ""}`;
}
function bindWorkout(area) {
  document.querySelectorAll("[data-mode]").forEach(
    (el) =>
      (el.onclick = () => {
        modes[area] = +el.dataset.mode;
        data.modes = { ...modes };
        save();
        render();
      }),
  );
  $("#guides").onclick = () => {
    data.showGuides = !illustrated();
    if (save()) {
      $("main").innerHTML = workout(area);
      bindWorkout(area);
      $("#guides").focus({ preventScroll: true });
    }
  };
  const finish = $("#finish");
  if (finish)
    finish.onclick = () => {
      const a = currentPlan(area);
      if (
        a.gym === undefined ||
        !confirm(
          "Salvar somente a presença e avançar a ficha? As séries e cargas não serão estimadas.",
        )
      )
        return;
      data.logs.push({
        ...data.daily,
        time: Date.now(),
        week: a.week,
        cycle: a.cycle,
        gym: a.gym,
        track: a.track,
        reduced: false,
        result: "Sem dados de desempenho",
        rows: [],
      });
      if (save()) render();
    };
  const list = $("#record");
  if (!list) return;
  function change(n, swap) {
    const a = currentPlan(area);
    const el = list.children[n],
      old = a.items?.[n];
    if (!old || old.id !== +el.dataset.id) return render();
    data.rotation ??= {};
    data.rotation[old.key] = {
      index: (old.index + Number(swap)) % old.choices.length,
      from: Date.now(),
      period: +el.querySelector("select").value,
    };
    if (!save()) return;
    const item = currentPlan(area).items[n];
    el.outerHTML = card(item, n);
    if (!swap) list.children[n].querySelector(".swapToggle").click();
  }
  list.onclick = (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    if (btn.classList.contains("swapToggle")) {
      const panel = document.getElementById(btn.getAttribute("aria-controls"));
      panel.hidden = !panel.hidden;
      btn.setAttribute("aria-expanded", String(!panel.hidden));
    } else if (btn.dataset.swap !== undefined) change(+btn.dataset.swap, true);
  };
  list.onchange = (e) => {
    if (e.target.name?.startsWith("period"))
      change(+e.target.name.slice(6), false);
  };
}
function logForm(area) {
  const a = currentPlan(area);
  if (a.block) return `<aside>${a.block}</aside>`;
  return `<form id=log><h2>${a.track}</h2><p>Registre apenas o realizado. Use zero para pular um exercício.</p>${a.items.map(({ id, sets }, n) => `<article><h3>${ex[id][0]}</h3><div class=grid>${num("s" + n, "Séries feitas", sets)}${num("r" + n, unit(id), 500)}${loaded(id) ? num("k" + n, "kg", id >= 27 ? 1000 : 150, "", 0.1) : ""}</div></article>`).join("")}
 ${choose("result", "Desempenho em relação ao habitual", ["Com folga", "Estável", "Queda"])}<button>Salvar sessão</button></form>`;
}
function bindLog(area) {
  const a = currentPlan(area),
    f = $("#log");
  if (!f) return;
  f.onsubmit = (e) => {
    e.preventDefault();
    const fresh = currentPlan(area);
    if (
      fresh.block ||
      fresh.week !== a.week ||
      fresh.items.some((x, n) => x.id !== a.items[n]?.id)
    ) {
      alert("Sessão desatualizada. Confira a rotina novamente.");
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
    const { pain, sleep, fatigue } = data.daily;
    data.logs.push({
      time: Date.now(),
      week: a.week,
      cycle: a.cycle,
      reduced: a.light,
      gym: a.gym,
      track: a.track,
      result: v.result,
      rows,
      pain,
      sleep,
      fatigue,
    });
    if (save()) location.hash = "diario";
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
  const [requested, logArea] = location.hash.slice(1).split("/"),
    done = ready(data.profile);
  const area = done && Object.hasOwn(tabs, requested) ? requested : "perfil";
  $("nav").innerHTML = Object.entries(tabs)
    .filter(([id]) => done || id === "perfil")
    .map(([id, name]) =>
      id === area ? `<b>${name}</b>` : `<a href="#${id}">${name}</a>`,
    )
    .join("");
  $("main").innerHTML =
    area === "perfil"
      ? profile()
      : area === "diario"
        ? (Object.hasOwn(groups, logArea) ? logForm(logArea) : "") + diary()
        : workout(area);
  if (area === "diario") {
    bindProgress();
    if ($("#log")) bindLog(logArea);
  }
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
