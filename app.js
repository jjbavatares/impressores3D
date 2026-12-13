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

// Option 0 is the correct answer. Shuffle its display position separately
// for each check and the challenge, keeping each column balanced.
function arrangeOptions(game, start) {
  const count = game.order.length - start;
  for (let question = 0; question < 3; question++) {
    const slots = [0, 1, 2];
    const remaining = shuffle(slots.map(i => Math.floor((count + i) / 3)));
    let last = start ? game.options[game.order[start - 1]][question].indexOf(0) : -1;
    if (last >= 0 && remaining[last] * 2 > count) {
      const other = shuffle(slots).find(s => s !== last);
      [remaining[last], remaining[other]] = [remaining[other], remaining[last]];
    }
    for (let i = start; i < game.order.length; i++) {
      const left = game.order.length - i;
      // A slot needed for more than half of the remaining cards must go next.
      const required = remaining.findIndex(n => n * 2 > left);
      const position = required >= 0 ? required :
        shuffle(slots).find(s => s !== last && remaining[s] > 0);
      remaining[position]--;
      last = position;
      const options = shuffle([1, 2]);
      options.splice(position, 0, 0);
      (game.options[game.order[i]] ??= [])[question] = options;
    }
  }
  game.positionVersion = 1;
}

function freshProgress(entries = {}) {
  const order = shuffle(cards.map(card => card.id));
  const game = { order, options: {}, entries, index: 0, started: false };
  arrangeOptions(game, 0);
  return game;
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

const PREFIX=STORAGE+":perfil:";
let progress=freshProgress(), inWorkshop=false, profile=null;
const rules=el("rules"), access=el("access"), identity=el("identity");
let mode="", misses=0, selected=null, matchesFound=[], name="", creating=false, busy=false;
const tidy=s=>s.trim().replace(/\s+/gu," ");
const canonical=s=>normalize(tidy(s)).replace(/\s*([-’'·])\s*/gu,"$1");
function readProfiles(){
  const list=[];
  for(let i=0;i<localStorage.length;i++){
    const key=localStorage.key(i);
    if(!key?.startsWith(PREFIX)) continue;
    try{
      const data=JSON.parse(localStorage.getItem(key));
      if(data.key===key && data.game?.student && data.pin) list.push(data);
    }catch{}
  }
  if(!list.some(p=>p.legacy)){
    const game=load();
    if(game.started || Object.keys(game.entries).length) list.push({game,legacy:true});
  }
  return list;
}
function home(){
  let existing=false;
  try{existing=readProfiles().length>0}
  catch{el("landing-status").textContent="Activa l’emmagatzematge d’aquest navegador per poder desar la partida."}
  el("start").hidden=!existing;
  el("new").hidden=!existing;
  el("instructions").className=existing?"secondary":"";
  if(!existing && !el("landing-status").textContent)el("landing-status").textContent="No hi ha cap partida desada en aquest navegador. Llegeix les instruccions per començar.";
  if(existing)el("landing-status").textContent="";
}
function save(){
  if(!inWorkshop || !profile) return false;
  const status=el("save-status");
  try{
    const previous=localStorage.getItem(profile.key);
    if((previous===null && profile.rev) || (previous!==null && JSON.parse(previous).rev!==profile.rev)){
      status.textContent="Aquesta partida ha canviat en una altra pestanya o s’han esborrat les dades. No s’ha desat. Copia el text abans de recarregar.";
      status.dataset.error="true";
      return false;
    }
    const next={...profile,game:progress,rev:crypto.randomUUID(),updated:Date.now()};
    localStorage.setItem(next.key,JSON.stringify(next));
    profile=next;
    status.dataset.error="false";
    status.textContent="Desat automàticament a les "+new Date(next.updated).toLocaleTimeString("ca-ES");
    return true;
  }catch{
    status.dataset.error="true";
    status.textContent="No s’ha pogut desar. No tanquis la pestanya. Comprova l’espai i els permisos del navegador.";
    return false;
  }
}
function begin(data){
  profile=data;
  progress=data.game;
  if (!progress.positionVersion) {
    arrangeOptions(progress, Math.min(progress.index + 1, progress.order.length));
  }
  progress.started=true;
  progress.since??=Date.now();
  progress.stats??={};
  inWorkshop=true;
  if(!save()){
    inWorkshop=false;profile=null;
    throw Error("save");
  }
  identity.reset();access.close();
  last=performance.now();active=document.hasFocus()&&!document.hidden;
  render();
  el(currentCard()?"sheet-heading":"result-heading").focus();
  window.scrollTo(0,0);
}
function exitWorkshop(){
  clock();
  if(!save()) return;
  if(viewer.open)viewer.close();
  profile=selected=null;matchesFound=[];name="";
  inWorkshop=false;progress=freshProgress();
  for(const node of textFields)node.value="";
  for(const id of ["byline","stats","report-entries","challenge-feedback","check-feedback","sheet-feedback","challenge-question","check-questions"])el(id).replaceChildren();
  render();el("start").focus();window.scrollTo(0,0);
}
function showRules(){
  el("understood").checked=false;
  el("understood").disabled=el("accept").disabled=true;
  el("scroll-note").hidden=false;
  rules.showModal();el("reading").scrollTop=0;
  checkScroll();
}
function checkScroll(){
  const box=el("reading");
  if(rules.open && box.clientHeight>0 && box.scrollHeight-box.scrollTop<=box.clientHeight+2){
    el("understood").disabled=false;
    el("scroll-note").hidden=true;
  }
}
rules.oncancel=e=>e.preventDefault();
el("reading").onscroll=checkScroll;
window.addEventListener("resize",checkScroll);
el("understood").onchange=()=>{el("accept").disabled=!el("understood").checked || el("understood").disabled};
el("accept").onclick=()=>{
  if(el("understood").disabled || !el("understood").checked)return;
  rules.close();identify(true);
};
el("instructions").onclick=el("new").onclick=showRules;
el("start").onclick=()=>identify(false);
function identify(newGame){
  creating=newGame;misses=0;selected=null;matchesFound=[];name="";
  identity.reset();access.showModal();step("name");
}
const messagesAccess={
 name:["Identifica’t","Continua","Escriu el nom complet i tots els cognoms. Si només en tens un, n’hi ha prou."],
 choose:["Tria la partida","Continua","Hi ha més d’una partida amb aquest nom. Tria la que vols continuar."],
 login:["Continua la partida","Entra al taller","Introdueix el teu PIN de quatre xifres."],
 setup:["Protegeix la partida","Comença la missió","Tria un PIN només per al joc i una pregunta personal que puguis recordar."],
 recover:["Recupera l’accés","Comprova la resposta","Respon la pregunta per poder canviar el PIN."],
 reset:["Crea un PIN nou","Desa el PIN i entra","Escriu el PIN nou dues vegades."]
};
function step(next){
  mode=next;
  const [title,action,hint]=messagesAccess[next];
  el("access-title").textContent=title;
  el("enter").textContent=action;
  el("hint").textContent=hint;
  el("login-error").textContent="";
  el("forgot").hidden=next!=="login";
  el("another").hidden=!["login","recover"].includes(next);
  el("question-label").textContent=next==="recover"?selected.question:"Resposta";
  for(const id of ["pin","pin2","ask","answer"])el(id).value="";
  const groups={names:["name"],sessions:["choose"],secret:["login","setup","reset"],repeat:["setup","reset"],question:["setup"],response:["setup","recover"]};
  for(const [id,modes] of Object.entries(groups))el(id).hidden=el(id).disabled=!modes.includes(next);
  access.scrollTop=0;
  identity.querySelector("fieldset:not([hidden]) input,fieldset:not([hidden]) select")?.focus();
}
function choose(data){
  selected=data;
  if(!data.key){
    if(!creating){
      if(!window.confirm("Has trobat una partida antiga sense PIN. Llegeix les instruccions i torna a escriure el nom per protegir-la."))return;
      access.close();showRules();return;
    }
    step("setup");
    el("hint").textContent="Hi ha una partida antiga sense PIN. Es conservarà el progrés. Crea el teu PIN i una pregunta de recuperació.";
  }else step("login");
}
function findName(){
  const fields=["given","family"].map(id=>tidy(el(id).value));
  if(fields.some(s=>!/^\p{L}[\p{L}\p{M} .·’'\-]*$/u.test(s) || /[.·’'\-]$/u.test(s))){
    return warn("Escriu el nom i els cognoms sencers, sense inicials, xifres ni símbols.");
  }
  name=fields.join(" ");
  const all=readProfiles();
  matchesFound=all.filter(p=>p.game.student && canonical(p.game.student)===canonical(name));
  if(!matchesFound.length && creating){
    const legacy=all.find(p=>!p.key && !p.game.student);
    if(legacy && window.confirm("S’ha trobat una partida antiga sense nom. És teva? Accepta per recuperar-la o cancel·la per començar de zero."))return choose(legacy);
    selected=null;step("setup");return;
  }
  if(!matchesFound.length){
    misses++;
    el("another").hidden=misses<2;
    warn(misses<2?"No hi ha cap partida amb aquestes dades en aquest navegador. Revisa el nom i els cognoms i torna-ho a provar.":"No hi ha cap partida amb aquestes dades. Vols començar de zero? Pots tornar-ho a provar. No s’esborrarà cap partida.");
    return;
  }
  if(creating && matchesFound.some(p=>p.key) && window.confirm("Ja hi ha una partida amb aquest nom. Vols crear-ne una altra de zero? Accepta per crear-ne una de nova o cancel·la per continuar l’anterior.")){
    selected=null;step("setup");return;
  }
  if(matchesFound.length===1)return choose(matchesFound[0]);
  const list=el("session-list");list.replaceChildren();
  matchesFound.sort((a,b)=>(b.updated||0)-(a.updated||0)).forEach((p,i)=>{
    const option=document.createElement("option");option.value=String(i);
    option.textContent=p.key?"Partida "+(i+1)+" · "+new Date(p.updated).toLocaleString("ca-ES"):"Partida anterior sense PIN";
    list.append(option);
  });step("choose");
}
function warn(msg){el("login-error").textContent=msg}
function lockKey(){return "taller-lock:"+selected.key}
function attempts(){return JSON.parse(localStorage.getItem(lockKey())||"{}")}
function locked(){
  const remaining=Math.ceil(((attempts().until||0)-Date.now())/1000);
  if(remaining>0){warn("Massa intents. Espera "+remaining+" segons abans de tornar-ho a provar.");return true}
  return false;
}
function failed(){
  const count=(attempts().count||0)+1;
  localStorage.setItem(lockKey(),JSON.stringify(count>=3?{until:Date.now()+120000}:{count}));
  if(!locked())warn((mode==="login"?"PIN incorrecte. ":"Resposta incorrecta. ")+"Intents disponibles: "+(3-count)+".");
}
async function digest(value,salt){
  const enc=new TextEncoder();
  const key=await crypto.subtle.importKey("raw",enc.encode(value),"PBKDF2",false,["deriveBits"]);
  const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:enc.encode(salt),hash:"SHA-256",iterations:210000},key,256);
  return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,"0")).join("");
}
async function submitIdentity(){
  if(mode==="name")return findName();
  if(mode==="choose")return choose(matchesFound[Number(el("session-list").value)]);
  const pin=el("pin").value, answer=canonical(el("answer").value), question=tidy(el("ask").value);
  if(mode==="login" || mode==="recover"){
    if(locked())return;
    const recovery=mode==="recover";
    const test=await digest(recovery?answer:pin,recovery?selected.answerSalt:selected.pinSalt);
    el(recovery?"answer":"pin").value="";
    if(test!==(recovery?selected.answer:selected.pin))return failed();
    localStorage.removeItem(lockKey());
    if(recovery)return step("reset");
    return begin(selected);
  }
  if(!/^\d{4}$/.test(pin) || pin!==el("pin2").value)return warn("Els PIN han de tenir quatre xifres i coincidir.");
  if(mode==="setup" && (!question || !answer || question.includes(pin) || answer===pin))return warn("Escriu una pregunta i una resposta diferents del PIN. No hi incloguis el PIN.");
  const pinSalt=crypto.randomUUID(), pinHash=await digest(pin,pinSalt);
  if(mode==="reset")return begin({...selected,pinSalt,pin:pinHash});
  const answerSalt=crypto.randomUUID(),game=selected?.game||freshProgress();
  game.student=name;
  if(game.started&&!game.stats)game.partial=true;
  begin({key:PREFIX+crypto.randomUUID(),legacy:!!selected,game,pinSalt,pin:pinHash,question,answerSalt,answer:await digest(answer,answerSalt)});
}
identity.onsubmit=async e=>{
  e.preventDefault();if(busy)return;
  busy=true;
  const buttons=identity.querySelectorAll("button");buttons.forEach(b=>b.disabled=true);
  try{await submitIdentity()}
  catch{warn("No s’ha pogut obrir o desar la partida. Revisa els permisos del navegador i torna a entrar.")}
  finally{busy=false;buttons.forEach(b=>b.disabled=false)}
};
access.oncancel=e=>{if(busy)e.preventDefault()};
access.onclose=()=>{identity.reset();selected=null;matchesFound=[];name=""};
el("cancel").onclick=()=>access.close();
el("forgot").onclick=()=>step("recover");
el("another").onclick=()=>{
  if(!window.confirm("Vols començar una partida nova? La partida anterior es conservarà."))return;
  access.close();showRules();
};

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
  if (!inWorkshop) {home();return;}
  const card = currentCard();
  const completed = progress.order.filter(id => progress.entries[id]?.solved).length;
  machine(card,completed); el("progress").value = completed;
  el("progress-label").textContent = `${completed} de ${cards.length} funcions activades`;
  el("sheet-panel").hidden = !card;
  el("notice").hidden = !card || progress.index >= 4;
  el("result-panel").hidden = Boolean(card);
  if (!card) {
    el("check-panel").hidden = true;
    el("challenge-panel").hidden = true;
    renderReport();
    return;
  }

  const entry = entryFor(card.id);
  stats(card.id);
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
  row(["Element","Fitxa","Repte","Total","Validacions","Intents del repte"],"th");
  ids.forEach((id,i)=>{
    const card=cardById.get(id), e=entryFor(id), s=progress.stats?.[id];
    const title=(i+1)+". "+card.title+(e.solved?"":" · En curs");
    row([title,...(s?[duration(s.sheet),duration(s.puzzle),duration(s.sheet+s.puzzle),s.reviews,s.tries]:["—","—","—","—","—"])]);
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
  el("pdf").hidden=!!currentCard();
  viewer.append(report);viewer.showModal();viewer.scrollTop=0;
};
el("back").onclick=()=>viewer.close();
viewer.onclose=()=>{last=performance.now();document.body.append(report)};
el("pdf").onclick=()=>{if(currentCard())return;viewer.close();document.body.append(report);el("print").click()};

sheet.addEventListener("input", () => {
  const card = currentCard();
  const entry = entryFor(card.id);
  const answers = textFields.map(field => field.value);
  const hadFeedback = Boolean(entry.review);
  progress.entries[card.id] = blankEntry(answers);
  save();
  if (hadFeedback) render();
});

// Create audio only in response to a submission. Silent browsers can still play.
let feedbackAudio, lastTone;
function soundResult(correct) {
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!feedbackAudio || feedbackAudio.state === "closed") feedbackAudio = new Context();
    const ctx = feedbackAudio;
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    if (lastTone) lastTone.disconnect();
    const bus = ctx.createGain();
    bus.connect(ctx.destination);
    lastTone = bus;
    const start = ctx.currentTime + 0.015;
    const melody = correct ? [523.25, 659.25, 783.99, 1046.5] : [329.63, 220, 164.81];
    melody.forEach((hz, i) => {
      const t = start + i * (correct ? 0.105 : 0.145);
      const duration = i === melody.length - 1 ? 0.36 : 0.16;
      const osc = ctx.createOscillator(), envelope = ctx.createGain();
      osc.type = correct ? "sine" : "triangle";
      osc.frequency.setValueAtTime(hz, t);
      if (!correct) osc.frequency.exponentialRampToValueAtTime(hz * 0.86, t + duration);
      const gain = envelope.gain;
      gain.setValueAtTime(0, t);
      gain.linearRampToValueAtTime(correct ? 0.58 : 0.48, t + 0.008);
      gain.exponentialRampToValueAtTime(0.001, t + duration);
      osc.connect(envelope);
      envelope.connect(bus);
      osc.start(t);
      osc.stop(t + duration + 0.01);
    });
  } catch { /* The visual feedback remains available if audio is blocked. */ }
}

sheet.addEventListener("submit", event => {
  event.preventDefault();
  const card = currentCard();
  const entry = entryFor(card.id);
  if (entry.solved) return;
  clock(); stats(card.id).reviews++; entry.answers = textFields.map(field => field.value);
  entry.review = evaluate(card, entry.answers);
  soundResult(approved.has(entry.review));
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
  soundResult(entry.check.every(answer => answer === 0));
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
  soundResult(entry.choice === 0);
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
  progress.index++; if(currentCard()) stats(currentCard().id);
  save();
  render();
  el(currentCard() ? "sheet-heading" : "result-heading").focus(); window.scrollTo(0,0);
});

el("print").addEventListener("click", () => {
  renderReport(); document.body.dataset.report = "true";
  window.print();
});
window.addEventListener("afterprint", () => { delete document.body.dataset.report; });

el("restart").onclick=el("leave").onclick=exitWorkshop;
window.addEventListener("pageshow",event=>{
  if(event.persisted && inWorkshop)location.reload();
});
render();
el("startup-message").hidden = true;
