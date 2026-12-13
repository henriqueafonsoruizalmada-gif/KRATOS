import { sequence } from "./illustrations.js";
import { parseBackup } from "./backup.js";
import { plan, phases } from "./engine.js";
import { exercises as ex, baseSets, baseReps } from "./library.js";
navigator.serviceWorker?.register("./sw.js");
const key = "kratos.1",
  $ = (s) => document.querySelector(s);
const data = JSON.parse(localStorage.getItem(key) || "null") || {
  profile: {},
  logs: [],
  tests: [],
};
const { logs, tests } = data;
const tabs = [
  "Início",
  "Treinamento",
  "Atributos",
  "Evolução",
  "Biblioteca de exercícios",
  "Avaliações físicas",
  "Ciência",
  "Histórico",
  "Configurações",
];
const measures = [
  ["Força máxima", "Preensão dominante com dinamômetro e supervisão", "kgf"],
  ["Explosão", "Salto vertical supervisionado", "cm"],
  ["Velocidade", "Tempo em 10 m com treinador", "s"],
  ["Resistência", "Caminhada de 6 minutos", "m"],
  ["Estabilidade", "Apoio unipodal dominante com apoio próximo", "s"],
  ["Recuperação", "Queda da FC após 1 min de repouso, mesmo esforço", "bpm"],
];
const date = (t) => new Date(t).toLocaleDateString("pt-BR");
const link = (i, s = tabs[i]) => `<a href="#${i}">${s}</a>`;
const field = (k, label, min, max, v = "", step = 1) =>
  `<label>${label}<input required type=number name="${k}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
const select = (k, label, opts, v) =>
  `<label>${label}<select required name="${k}"><option value="">Selecione</option>${opts.map((x) => `<option ${v === x ? "selected" : ""}>${x}</option>`).join("")}</select></label>`;
const form = (s, b) => `<form>${s}<button>${b} →</button></form>`;
const source =
  '<a href="https://pubmed.ncbi.nlm.nih.gov/41843416/">ACSM · 2026</a> / <a href="https://pubmed.ncbi.nlm.nih.gov/36834211/">Cid-Calfucura et al. · 2023</a>';
const caution =
  "<aside>Adultos saudáveis. Pare se sentir dor. Dor no peito, desmaio ou falta de ar intensa exigem atendimento urgente. Evite cargas máximas e mantenha pelo menos três repetições em reserva.</aside>";
function detail(i) {
  const [name, type, muscle, cue, warn, alt, speed, rest] = ex[i];
  return `<small>${type}</small><h3>${name}</h3>${sequence(i)}<p>${cue}</p><p class="tempo">${speed} · descanso ${rest} s</p><p class="precaution">${warn}</p><details><summary>Músculos, alternativa e referências</summary><p>${muscle}</p><p>Alternativa · ${alt}</p>Contexto geral · ${source}</details>`;
}
const unit = (i) =>
  [5, 7].includes(i)
    ? "min"
    : [4, 9].includes(i)
      ? i === 4
        ? "s/lado"
        : "s"
      : [6, 8, 10, 11].includes(i)
        ? "rep/lado"
        : "rep";
function attributes(charts = false) {
  return (
    "<div class=grid>" +
    measures
      .map(([name, test, u], i) => {
        const values = tests.filter((t) => t.i === i).map((t) => t.v);
        return `<article><small>${name}</small><h2>${values.at(-1) ?? "—"} ${u}</h2>${test}${values.length ? `<p>Recorde · ${(i === 2 ? Math.min : Math.max)(...values)} ${u}</p>` : ""}${charts ? chart(values) : ""}</article>`;
      })
      .join("") +
    "</div>"
  );
}
function chart(a) {
  if (!a.length) return "<p>Sem registros</p>";
  let v = a.slice(-12),
    max = Math.max(1, ...v.map(Math.abs));
  return `<div class=bars>${v.map((n) => `<i style="height:${(Math.abs(n) * 95) / max}%"></i>`).join("")}</div>${v.join(" → ")}${v.length >= 3 && new Set(v.slice(-3)).size === 1 ? "<p>Possível estagnação · três valores iguais</p>" : ""}`;
}
const volume = (l) =>
  l.rows.reduce((s, r) => s + r.kg * r.reps * r.sets * (r.id === 8 ? 2 : 1), 0);
function evolution() {
  const weeks = Array.from(
    { length: Math.min(12, current().week + 1) },
    (_, j) =>
      logs.filter((l) => l.week === Math.max(0, current().week - 11) + j),
  );
  return (
    "<p>Até 12 pontos, do mais antigo ao recente. Volume externo calculado em kg × repetições. Barras mostram magnitude.</p>" +
    Array.from(new Set(logs.map((l) => l.cycle)), (c) => {
      const a = logs.filter((l) => l.cycle === c);
      return `<p>Ciclo ${c} · ${a.length} sessões · ${Math.round(a.reduce((n, l) => n + volume(l), 0))} kg</p>`;
    }).join("") +
    [
      "Frequência semanal",
      "Volume semanal estimado",
      ex[1][0] + " · kg",
      ex[8][0] + " · kg",
    ]
      .map(
        (n, i) =>
          `<article>${n}${chart(i < 2 ? weeks.map((a) => (i ? Math.round(a.reduce((s, l) => s + volume(l), 0)) : a.length)) : logs.flatMap((l) => l.rows.filter((r) => r.id === (i === 2 ? 1 : 8)).map((r) => r.kg)))}</article>`,
      )
      .join("") +
    attributes(true)
  );
}
const current = (q = {}) =>
  plan({ ...data, start: data.start || Date.now() }, q);
function settings() {
  const p = data.profile;
  return (
    form(
      [
        ["age", "Idade", 18, 100],
        ["weight", "Peso (kg)", 30, 300, 0.1],
        ["height", "Altura (cm)", 110, 240],
        ["days", "Dias disponíveis por semana", 1, 7],
        ["run", "Corridas por semana", 0, 21],
        ["other", "Outros treinos esportivos por semana", 0, 21],
        [1, "Goblet habitual confortável (kg ou 0)", 0, 150, 0.1],
        [8, "Remada habitual por braço (kg ou 0)", 0, 150, 0.1],
      ]
        .map(([k, l, a, b, s]) => field(k, l, a, b, p[k], s))
        .join("") +
        select(
          "level",
          "Experiência",
          ["Base", "Intermediária", "Avançada"],
          p.level,
        ) +
        select("gear", "Equipamento", ["Peso corporal", "Halteres"], p.gear) +
        select(
          "limit",
          "Limitação física ou restrição médica?",
          ["Sim", "Não"],
          p.limit,
        ),
      "Salvar perfil",
    ) +
    "<p>Dados locais neste navegador. Limpar dados remove o histórico. Guarde uma cópia privada.</p><button id=backup>Exportar JSON</button><label>Restaurar backup JSON<input id=restore type=file accept=application/json,.json></label><p>No Safari, use Compartilhar → Adicionar à Tela de Início. Faça isso antes de começar a registrar dados.</p>"
  );
}
function train() {
  if (!data.start) return link(8, "Configure o perfil para começar");
  return (
    caution +
    form(
      select("pain", "Dor, tontura ou sintomas incomuns?", ["Sim", "Não"]) +
        select("sleep", "Sono", ["Bom", "Regular", "Ruim"]) +
        select("fatigue", "Fadiga muscular", ["Baixa", "Moderada", "Alta"]),
      "Preparar sessão",
    ) +
    "<section></section>"
  );
}
function session(q) {
  const a = current(q);
  if (a.block) {
    $("section").textContent = a.block;
    return;
  }
  $("section").innerHTML =
    `<h2>${a.reduced ? "Sessão leve" : phases[a.w]}</h2>${a.review ? "Exercício com duas sessões incompletas retirado neste ciclo. " : ""}<aside>${a.reduced ? "Recuperação e equilíbrio. Sem movimentos explosivos hoje." : a.power ? "Potência para socos e chutes · empurre com rapidez e faça saltos baixos apenas com supervisão. Interrompa as séries quando perder velocidade ou controle." : "Base para socos e chutes · pratique sem contato, devagar e com equilíbrio. Priorize o controle do movimento."}</aside>Proposta estimada para ${data.profile.weight} kg e ${data.profile.height} cm. Na flexão, comece com os pés a cerca de ${Math.round(data.profile.height * 0.2)} cm da parede e ajuste para conforto. Zero indica ausência de carga externa. Para a primeira carga, use apenas peso leve já familiar sob orientação. Sem apoio firme, pule a remada. Use a versão livre se necessário. Registre apenas o realizado, com séries iguais. Use zero séries para pular.${form(a.items.map(({ id: i, sets, reps, kg }) => `<article>${detail(i)}<p>${sets} × ${reps} ${unit(i)} · ${kg ? kg + " kg ou menos (" + Math.round((kg / data.profile.weight) * 100) + "% do peso corporal)" : "sem carga"}</p><div class=grid>${field("s" + i, "Séries", 0, sets)}${field("r" + i, unit(i), 0, 500)}${[1, 8].includes(i) ? field("k" + i, "kg", 0, 150, "", 0.1) : ""}</div></article>`).join("") + select("result", "Desempenho vs. habitual", ["Com folga", "Estável", "Queda"]), "Registrar treino")}`;
  $("section form").onsubmit = (e) => {
    const v = read(e);
    if (current(q).block || current(q).week !== a.week) return render();
    const rows = a.items
      .map(({ id, sets, reps }) => ({
        id,
        sets: +v["s" + id],
        reps: +v["r" + id],
        kg: +v["k" + id] || 0,
        done: +v["s" + id] >= sets && +v["r" + id] >= reps,
      }))
      .filter((r) => r.sets && r.reps);
    if (!rows.length) return alert("Registre pelo menos um exercício.");
    logs.push({
      time: Date.now(),
      week: a.week,
      cycle: a.cycle,
      reduced: a.reduced,
      result: v.result,
      rows,
      ...q,
    });
    save(7);
  };
}
function read(e) {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.target));
}
function save(i) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    alert("Falha ao salvar. Verifique o armazenamento.");
    location.reload();
    return;
  }
  location.hash = i;
}
function render() {
  const i = Number(location.hash.slice(1)) || 0,
    a = current();
  $("nav").innerHTML = tabs
    .map((t, j) => (j === i ? `<b>${t}</b>` : link(j)))
    .join("");
  $("nav b")?.scrollIntoView({ inline: "center" });
  const pages = [
    () =>
      `<section class=hero><small>Ciclo 0${a.cycle} &nbsp; / &nbsp; Semana ${a.w + 1} de 8</small><h1>${phases[a.w]}</h1><div class=track>${phases.map((_, j) => `<i class="${j <= a.w ? "on" : ""}"></i>`).join("")}</div><p>${data.start ? a.count + " de " + a.days + " sessões nesta semana" : "Potência para socos e chutes"}</p>${link(data.start ? 1 : 8, data.start ? "Preparar treino →" : "Configurar perfil →")}</section><h2>Perfil físico</h2>${attributes()}<p>${link(5, "Registrar avaliação →")}</p><details><summary>Plano de oito semanas</summary>${phases.map((p, j) => `<p>0${j + 1} · ${p}</p>`).join("")}</details>`,
    train,
    () =>
      "<p>Últimas medidas informadas. A preensão é um indicador específico de força, sem estimar a força global.</p>" +
      attributes() +
      link(5),
    evolution,
    () =>
      caution +
      ex
        .map(
          (_, j) =>
            `<article>${detail(j)}Base · ${baseSets[j]} × ${baseReps[j]} ${unit(j)} · ${[1, 8].includes(j) ? "halter leve habitual" : "sem carga externa"}</article>`,
        )
        .join(""),
    () =>
      caution +
      "<p>Transcreva avaliações já realizadas com orientação profissional. Repita sempre nas mesmas condições.</p>" +
      form(
        select(
          "test",
          "Medida",
          measures.map((m) => m.join(" · ")),
        ) + field("v", "Resultado medido", 0.01, 5000, "", 0.01),
        "Salvar avaliação",
      ),
    () =>
      `<article>${source}<p>O posicionamento do ACSM reúne revisões sobre prescrição resistida em adultos saudáveis. Consulte também o <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/">texto integral</a> da mesma publicação.</p><p>A revisão de 2023 trata da preparação de força em modalidades olímpicas de combate. A aplicação a outras modalidades exige avaliação individual.</p></article><aside>O ciclo, as doses e os limites do aplicativo são regras experimentais. Estas referências dão contexto geral, sem validar cada exercício ou o algoritmo. Novos estudos passam por revisão humana.</aside>`,
    () =>
      [...logs, ...tests]
        .sort((x, y) => y.time - x.time)
        .map(
          (l) =>
            `<article><small>${date(l.time)}</small>${l.rows ? `Ciclo ${l.cycle} · S${(l.week % 8) + 1} · ${l.result}<p>Sono ${l.sleep} · Fadiga ${l.fatigue}</p>` + l.rows.map((r) => `<p>${ex[r.id][0]} · ${r.sets} × ${r.reps} ${unit(r.id)} · ${r.kg} kg</p>`).join("") : measures[l.i][0] + " · " + l.v + " " + measures[l.i][2]}</article>`,
        )
        .join("") || "Nenhum registro ainda.",
    settings,
  ];
  $("main").innerHTML =
    (i ? `<h1>${tabs[i]}</h1>` : "") + (pages[i] || pages[0])();
  if ($("form"))
    $("form").onsubmit = (e) => {
      const v = read(e);
      if (i === 1) return session(v);
      if (i === 8) {
        data.profile = v;
        data.start ??= Date.now();
        save(0);
      }
      if (i === 5) {
        tests.push({
          time: Date.now(),
          i: measures.findIndex((m) => m.join(" · ") === v.test),
          v: +v.v,
        });
        save(2);
      }
    };
  if (i === 1 && $("form"))
    $("form").onchange = () => {
      $("section").replaceChildren();
      const q = Object.fromEntries(new FormData($("form")));
      if (q.pain === "Sim" || q.sleep === "Ruim" || q.fatigue === "Alta")
        $("section").textContent = current(q).block;
    };
  if ($("#restore"))
    $("#restore").onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const next = parseBackup(await file.text());
        if (
          !confirm(
            "Substituir todos os dados locais pelo backup com " +
              next.logs.length +
              " treinos e " +
              next.tests.length +
              " avaliações? Exporte os dados atuais antes de prosseguir.",
          )
        )
          return;
        localStorage.setItem(key, JSON.stringify(next));
        location.reload();
      } catch {
        alert(
          "Não foi possível restaurar. Verifique o arquivo e o espaço disponível.",
        );
      } finally {
        e.target.value = "";
      }
    };
  if ($("#backup"))
    $("#backup").onclick = () => {
      let a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(data)], { type: "application/json" }),
      );
      a.download = "kratos.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    };
  scrollTo(0, 0);
}
onhashchange = render;
render();
