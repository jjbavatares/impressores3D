import { cards } from "./cards.js";

const STORAGE = "escape-impressora3d-taller-v1";
const PILOT_STORAGE = "escape-impressora3d-sensor-pilot-v1";
const approved = new Set(["correct", "extra", "checked"]);
const cardById = new Map(cards.map(card => [card.id, card]));
const el = id => document.getElementById(id);
const sheet = el("sheet");
const check = el("check");
const challenge = el("challenge");
const textFields = [el("answer-one"), el("answer-two")];

function shuffle(values) {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function blankEntry(answers = ["", ""]) {
  return { answers, review: "", check: [null, null], choice: null, solved: false };
}

function freshProgress(entries = {}) {
  const order = shuffle(cards.map(card => card.id));
  const options = Object.fromEntries(order.map(id =>
    [id, Array.from({ length: 3 }, () => shuffle([0, 1, 2]))]));
  return { order, options, entries, index: 0, started: false };
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE));
    if (saved && saved.order.length === cards.length && new Set(saved.order).size === cards.length &&
        saved.order.every(id => cardById.has(id) && saved.options[id]) &&
        Number.isInteger(saved.index) && saved.index >= 0 && saved.index <= cards.length) return saved;
  } catch {
    // A profile may block storage or contain an unreadable draft.
  }
  try {
    const pilot = JSON.parse(localStorage.getItem(PILOT_STORAGE));
    if (pilot && (pilot.measurement || pilot.purpose)) {
      return freshProgress({ temperatura: blankEntry([pilot.measurement || "", pilot.purpose || ""]) });
    }
  } catch {
    // A previous pilot entry is optional.
  }
  return freshProgress();
}

let progress = load();
let inWorkshop = false;

function save() {
  try {
    localStorage.setItem(STORAGE, JSON.stringify(progress));
    el("save-status").textContent = "Progrés desat en aquest navegador.";
  } catch {
    el("save-status").textContent = "Aquest navegador no permet desar el progrés. Mantén la pàgina oberta.";
  }
}

function normalize(text) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[’‘]/g, "'");
}

const rubric = new Map(cards.map(card => [
  card.id,
  {
    concepts: card.concepts.map(pattern => new RegExp(`\\b(?:${pattern})`, "u")),
    detail: new RegExp(`\\b(?:${card.extra})`, "u"),
    error: new RegExp(`\\b(?:${card.error})`, "u")
  }
]));
const temperatureLocation = /\b(?:hot\s?end|broquet\w*|base\w*|capcal\w*|llit\w*|plataform\w*|boquill\w*|cama)\b/u;
const temperatureFeedback = /\b(?:lectur\w*|mesur\w*|senyal\w*|consigna|temperatur\w*|graus|segons|mes o menys|quan|si)\b/u;

function matches(pattern, value) {
  return value.split(/[.!?;\n]+/).some(clause => {
    const found = pattern.exec(clause);
    return found && !/\b(?:no|mai|tampoc)\s+(?:(?:es|el|la|hi)\s+)?$/.test(clause.slice(0, found.index));
  });
}

function evaluate(card, answers) {
  const [first, second] = answers.map(answer => normalize(answer.trim()));
  if (!first && !second) return "missing-both";
  if (!first) return "missing-one";
  if (!second) return "missing-two";

  const { concepts, detail, error } = rubric.get(card.id);
  if (matches(error, first + "\n" + second)) return "error";

  const firstEvidence = concepts.slice(0, 2).map(pattern => matches(pattern, first));
  const secondEvidence = concepts.slice(2).map(pattern => matches(pattern, second));
  const hasLocation = card.id !== "temperatura" || temperatureLocation.test(first);
  const hasFeedback = card.id !== "temperatura" || temperatureFeedback.test(second);
  if (firstEvidence.every(Boolean) && secondEvidence.every(Boolean) && hasLocation && hasFeedback) {
    return matches(detail, first + "\n" + second) ? "extra" : "correct";
  }
  if (card.id === "temperatura") {
    if (firstEvidence.every(Boolean) && !hasLocation) return "missing-location";
    if (firstEvidence.every(Boolean) && !secondEvidence.every(Boolean) && /\b(?:crem\w*|sobreescalf\w*)/.test(second)) return "missing-regulation";
  }

  // A related but unrecognized explanation may use valid wording outside the rubric.
  const relevantOne = firstEvidence.some(Boolean);
  const relevantTwo = secondEvidence.some(Boolean);
  if (!relevantOne && !relevantTwo) return "off-topic";
  if (!relevantOne || !relevantTwo) {
    const text = relevantOne ? second : first;
    const related = concepts.some(pattern => matches(pattern, text)) || matches(detail, text) ||
      (card.id === "temperatura" && temperatureFeedback.test(text));
    if (!related) return relevantOne ? "off-topic-two" : "off-topic-one";
  }
  return "unrecognized";
}

function currentCard() {
  return cardById.get(progress.order[progress.index]);
}

function entryFor(id) {
  return progress.entries[id] ??= blankEntry();
}

const messages = {
  correct: "Informació correcta. La fitxa conté les idees imprescindibles.",
  extra: "Informació correcta amb detalls addicionals. La fitxa conté les idees imprescindibles i informació opcional.",
  checked: "Comprovació superada. El repte ja està disponible.",
  "missing-both": "Informació escassa. Respon les dues preguntes.",
  "missing-one": "Informació escassa. Falta la primera resposta.",
  "missing-two": "Informació escassa. Falta la segona resposta.",
  "missing-location": "Informació escassa. Afegeix en quina part de la impressora es pot trobar aquest sensor.",
  "missing-regulation": "Informació escassa. Explica com fa servir la lectura la placa per regular l’escalfament.",
  "off-topic": "Respostes fora de tema. Torna a llegir les dues preguntes i explica l’element de la fitxa.",
  "off-topic-one": "Revisa la primera resposta. No hi trobo cap idea relacionada amb la pregunta.",
  "off-topic-two": "Revisa la segona resposta. No hi trobo cap idea relacionada amb la pregunta.",
  unrecognized: "La comprovació per regles no ha pogut confirmar totes les idees. Pots revisar el text o demostrar que les entens amb les dues preguntes de sota."
};

function showFeedback(id, message = "", tone = "") {
  const panel = el(id);
  panel.textContent = message;
  panel.dataset.tone = tone;
}

function addQuestion(parent, question, name, order, selected, disabled) {
  const fieldset = document.createElement("fieldset");
  const legend = document.createElement("legend");
  if (name === "challenge") legend.className = "scenario";
  legend.textContent = question.prompt;
  fieldset.append(legend);
  for (const index of order) {
    const label = document.createElement("label");
    label.className = "option";
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = name;
    radio.value = String(index);
    radio.checked = selected === index;
    radio.disabled = disabled;
    label.append(radio, document.createTextNode(question.options[index]));
    fieldset.append(label);
  }
  parent.append(fieldset);
}

function showQuestions(card, entry) {
  const order = progress.options[card.id];
  const checks = el("check-questions");
  const application = el("challenge-question");
  checks.replaceChildren();
  application.replaceChildren();
  card.checks.forEach((question, index) =>
    addQuestion(checks, question, `check-${index}`, order[index], entry.check[index], false));
  addQuestion(application, card.challenge, "challenge", order[2], entry.choice, entry.solved);
}

const artwork = "extrusor plataforma motor control carrega temperatura eixos resolucio refrigeracio alimentacio calibratge presencia interficie diagnostic tall residus hotend".split(" ");
function illustrate(node,card){
  const pos=artwork.indexOf(card.id);
  node.className="picture";
  node.setAttribute("role","img");
  node.setAttribute("aria-label",card.title);
  node.style.backgroundImage=pos<9?"url(peces-a.png)":"url(peces-b.png)";
  node.style.backgroundPosition=(pos%3*50)+"% "+(Math.floor(pos/3)%3*50)+"%";
}
function machine(card,completed){
  if(card) illustrate(el("part-art"),card);
  for(const g of document.querySelectorAll("[data-part]")){
    const id=g.dataset.part;
    g.dataset.state=progress.entries[id]?.solved?"on":id===card?.id?"current":"waiting";
  }
  el("plan-title").textContent="Impressora 3D · "+completed+" de 17 funcions activades";
  el("caption").textContent=card?(progress.entries[card.id]?.solved?"✓ Activat · ":"En estudi · ")+card.title:"✓ Impressora a punt!";
}
function render() {
  document.body.dataset.play=String(inWorkshop);
  el("intro").hidden = inWorkshop;
  el("game").hidden = !inWorkshop;
  if (!inWorkshop) {
    const finished=progress.index===cards.length;
    const count=progress.order.filter(id=>progress.entries[id]?.solved).length;
    el("resume").textContent=progress.started ? (finished?"Missió completada":count+" de "+cards.length+" reptes superats") : "";
    el("start").textContent=finished?"Ves al resultat":progress.started?"Continua la missió":"Comença la missió";
    return;
  }
  const card = currentCard();
  const completed = progress.order.filter(id => progress.entries[id]?.solved).length;
  machine(card,completed); el("progress").value = completed;
  el("progress-label").textContent = `${completed} de ${cards.length} funcions activades`;
  el("sheet-panel").hidden = !card;
  el("notice").hidden = !card;
  el("result-panel").hidden = Boolean(card);
  if (!card) {
    el("check-panel").hidden = true;
    el("challenge-panel").hidden = true;
    renderReport();
    return;
  }

  const entry = entryFor(card.id);
  const canPlay = approved.has(entry.review);
  el("sheet-heading").textContent = `Fitxa ${progress.index + 1} de ${cards.length} · ${card.title}`;
  for (let i = 0; i < textFields.length; i++) {
    el(i === 0 ? "prompt-one" : "prompt-two").textContent = card.prompts[i];
    if (textFields[i].value !== entry.answers[i]) textFields[i].value = entry.answers[i];
    textFields[i].readOnly = entry.solved;
  }
  el("validate").hidden = entry.solved;
  el("check-panel").hidden = entry.review !== "unrecognized";
  el("challenge-panel").hidden = !canPlay;
  el("solve").hidden = entry.solved;
  el("next-actions").hidden = !entry.solved;
  el("next").textContent = progress.index + 1 === cards.length ? "Fes la primera impressió de prova" : "Fitxa següent";
  const review = entry.review === "error" ? card.errorFeedback : messages[entry.review];
  showFeedback("sheet-feedback", review, canPlay ? "ok" : /^(error|off-topic)/.test(entry.review) ? "error" : "");
  showFeedback("check-feedback");
  showFeedback("challenge-feedback", entry.solved ? `Funció activada: ${card.activation}. ${card.challenge.explanation}` : "", "ok");
  showQuestions(card, entry);
}

function readChoice(form, name) {
  const value = new FormData(form).get(name);
  return value === null ? null : Number(value);
}

const viewer = el("viewer"), report = el("report");
if(progress.started && !progress.stats) progress.partial=true;
function stats(id){
  progress.stats ??= {};
  return progress.stats[id] ??= {sheet:0, puzzle:0, reviews:0, tries:0};
}
let last=performance.now(), active=document.hasFocus() && !document.hidden;
function clock(){
  const now=performance.now(), delta=now-last;
  last=now;
  const id=currentCard()?.id, entry=progress.entries[id];
  if(!active || viewer.open || !inWorkshop || !progress.started || !id || entry?.solved || delta>15000) return;
  stats(id)[approved.has(entry?.review) ? "puzzle":"sheet"]+=delta;
}
function visibility(){
  clock();
  active=document.hasFocus() && !document.hidden;
  if(inWorkshop && progress.started) save();
}
for(const name of ["focus","blur","pageshow","pagehide"]) window.addEventListener(name,visibility);
document.addEventListener("visibilitychange",visibility);
document.addEventListener("input",clock,true);
setInterval(()=>{clock();if(inWorkshop && active && progress.started && currentCard() && !viewer.open && !progress.entries[currentCard().id]?.solved)save()},5000);
function duration(ms){
  let s=Math.floor(ms/1000);
  return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,"0")).join(":");
}
function add(parent,tag,value){
  let node=document.createElement(tag);node.textContent=value;parent.append(node);return node;
}
function renderReport(){
  const top=el("stats"), container=el("report-entries");
  top.replaceChildren();container.replaceChildren();
  const ids=progress.order.filter(id=>progress.entries[id]?.solved || currentCard()?.id===id);
  const completed=ids.filter(id=>progress.entries[id]?.solved).length;
  const sum=key=>ids.reduce((total,id)=>total+(progress.stats?.[id]?.[key]||0),0);
  const date=t=>new Date(t).toLocaleDateString("ca-ES");
  el("byline").textContent=[progress.student,progress.since && date(progress.since),progress.finished && "Finalitzat el "+date(progress.finished)].filter(Boolean).join(" · ");
  const tiles=add(top,"div","");tiles.className="tiles";
  for(const [label,n] of [["Superats",completed+"/"+cards.length],["Temps total",duration(sum("sheet")+sum("puzzle"))],["Fitxes",duration(sum("sheet"))],["Reptes",duration(sum("puzzle"))]]){
    const tile=add(tiles,"div",label);add(tile,"strong",n);
  }
  add(top,"p","Temps orientatiu (h:min:s) amb la finestra activa. S’exclouen la consulta de l’informe, la cerca en altres pestanyes i les pauses entre fitxes. El rellotge continua si deixes la fitxa oberta en primer pla."+(progress.partial?" Partida anterior al cronòmetre. Les dades de temps i intents són parcials.":""));
  const table=add(top,"table","");
  function row(values,tag="td"){
    const tr=add(table,"tr","");values.forEach(v=>add(tr,tag,v));
  }
  row(["Element","Fitxa","Repte","Total","Intents del repte"],"th");
  ids.forEach((id,i)=>{
    const card=cardById.get(id), e=entryFor(id), s=progress.stats?.[id];
    const title=(i+1)+". "+card.title+(e.solved?"":" · En curs");
    row([title,...(s?[duration(s.sheet),duration(s.puzzle),duration(s.sheet+s.puzzle),s.tries]:["—","—","—","—"])]);
    const section=add(container,"section","");
    illustrate(add(section,"div",""),card);add(section,"h2",title);
    const list=add(section,"dl","");
    const pair=(q,a)=>{add(list,"dt",q);add(list,"dd",a||"Pendent")};
    card.prompts.forEach((p,j)=>pair(p,e.answers[j]));
    pair("Validació"+(s?" · "+s.reviews+" enviaments":""),e.review==="error"?card.errorFeedback:messages[e.review]);
    if(e.solved){
      pair(card.challenge.prompt,card.challenge.options[e.choice]);
      add(section,"p",card.challenge.explanation);
    }
  });
}
el("open-report").onclick=()=>{
  clock();save();renderReport();
  el("student").value=progress.student||"";
  el("pdf").hidden=!!currentCard();
  viewer.append(report);viewer.showModal();viewer.scrollTop=0;
};
el("student").oninput=()=>{progress.student=el("student").value.trim();save();renderReport()};
el("back").onclick=()=>viewer.close();
viewer.onclose=()=>{last=performance.now();document.body.append(report)};
el("pdf").onclick=()=>{if(currentCard())return;viewer.close();document.body.append(report);el("print").click()};

el("start").addEventListener("click", () => {
  if(!progress.started) progress.since = Date.now();
  progress.started = true; inWorkshop = true; last=performance.now();
  save();
  render();
  el(currentCard()?"sheet-heading":"result-heading").focus(); window.scrollTo(0,0);
});

sheet.addEventListener("input", () => {
  const card = currentCard();
  const entry = entryFor(card.id);
  const answers = textFields.map(field => field.value);
  const hadFeedback = Boolean(entry.review);
  progress.entries[card.id] = blankEntry(answers);
  save();
  if (hadFeedback) render();
});

sheet.addEventListener("submit", event => {
  event.preventDefault();
  const card = currentCard();
  const entry = entryFor(card.id);
  if (entry.solved) return;
  clock(); stats(card.id).reviews++; entry.answers = textFields.map(field => field.value);
  entry.review = evaluate(card, entry.answers);
  save();
  render();
  el(approved.has(entry.review) ? "challenge-heading" : "sheet-feedback").focus();
});

check.addEventListener("change", () => {
  entryFor(currentCard().id).check = [readChoice(check, "check-0"), readChoice(check, "check-1")];
  save();
});

check.addEventListener("submit", event => {
  event.preventDefault();
  const entry = entryFor(currentCard().id);
  if (entry.review !== "unrecognized") return;
  if (entry.check.includes(null)) {
    showFeedback("check-feedback", "Selecciona una resposta a cada pregunta.", "error");
  } else if (entry.check.every(answer => answer === 0)) {
    clock(); entry.review = "checked";
    save();
    render();
    el("challenge-heading").focus();
  } else {
    showFeedback("check-feedback", "Revisa la fitxa. Hi ha almenys una resposta incorrecta.", "error");
  }
});

challenge.addEventListener("change", () => {
  entryFor(currentCard().id).choice = readChoice(challenge, "challenge");
  save();
});

challenge.addEventListener("submit", event => {
  event.preventDefault();
  const card = currentCard();
  const entry = entryFor(card.id);
  if (!approved.has(entry.review) || entry.solved) return;
  clock(); if (entry.choice !== null) { stats(card.id).tries++; save(); }
  if (entry.choice !== 0) {
    const message = entry.choice === null ? "Selecciona una resposta." : "Aquesta acció no resol el repte. Revisa què fa l’element en aquest cas i torna-ho a provar.";
    showFeedback("challenge-feedback", message, "error");
    return;
  }
  entry.solved = true; if(progress.index === cards.length-1) progress.finished=Date.now();
  save();
  render();
  el("next").focus();
  if(window.innerWidth<=820) el("assembly").scrollIntoView({block:"end"}); else el("challenge-feedback").scrollIntoView({block:"center"});
});

el("next").addEventListener("click", () => {
  if (!entryFor(currentCard().id).solved) return;
  progress.index++;
  save();
  render();
  el(currentCard() ? "sheet-heading" : "result-heading").focus(); window.scrollTo(0,0);
});

el("print").addEventListener("click", () => {
  renderReport(); document.body.dataset.report = "true";
  window.print();
});
window.addEventListener("afterprint", () => { delete document.body.dataset.report; });

el("restart").addEventListener("click", () => {
  if (!window.confirm("Vols esborrar aquesta partida i començar-ne una de nova?")) return;
  inWorkshop=false; progress = freshProgress();
  save();
  render();
  el("start").focus();
});

render();
el("startup-message").hidden = true;
