"use strict";

const main = document.querySelector("#main");
const dialog = document.querySelector("#dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogBody = document.querySelector("#dialog-body");
let definitionId = 0;
const definitionBubble = document.createElement("div");
definitionBubble.className = "term-definition";
definitionBubble.setAttribute("aria-hidden", "true");
const nativePopover = typeof definitionBubble.showPopover === "function";
if (nativePopover) definitionBubble.setAttribute("popover", "manual");
let definitionAnchor = null;
let definitionPinned = false;
let definitionTimer;
let testLevel;
let testSubject;
let testTexts;
let testItems;
const storageKey = "lire-avec-ecole-v1";
const CURRENT_TEST_FORMAT = "delf-themes";
const TEST_LEVELS = {
  B1: "Compare quatre annonces pour faire un choix, puis lis deux articles. Chaque article a ses propres questions.",
  B2: "Lis deux articles avec leurs questions, puis retrouve qui défend chaque idée dans un exercice avec trois avis."
};
const TEST_VERSIONS = {
  legacy: LEGACY_TEST_TEXTS,
  delf: DELF_TEST_TEXTS,
  [CURRENT_TEST_FORMAT]: THEMATIC_TEST_TEXTS
};

function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {
    return {};
  }
}

const progress = loadProgress();
progress.training ??= {};
progress.done ??= {};

progress.subjectTests ??= {};
migrateMixedTest();
if (progress.tests) {
  for (const [level, attempt] of Object.entries(progress.tests)) {
    if (!attempt || !Object.hasOwn(TEST_LEVELS, level)) continue;
    progress.subjectTests[level] ??= {};
    progress.subjectTests[level]["1"] ??= attempt;
  }
  delete progress.tests;
  save();
}

function questionsFor(texts) {
  return texts.flatMap(text => text.questions.map((question, index) => ({text, question, index})));
}

function migrateMixedTest() {
  const mixed = progress.test;
  if (!mixed) return;
  progress.tests ??= {};
  const format = mixed.format ?? "legacy";
  const items = questionsFor(TEST_VERSIONS[format] ?? THEMATIC_TEST_TEXTS);
  for (const level of Object.keys(TEST_LEVELS)) {
    if (progress.tests[level] || progress.subjectTests[level]?.["1"]) continue;
    const indexes = items.flatMap(({text}, index) => text.level === level ? [index] : []);
    const current = indexes.findLastIndex(index => index <= mixed.current);
    const answers = Object.fromEntries(indexes.flatMap((original, index) =>
      mixed.answers?.[original] != null ? [[index, mixed.answers[original]]] : []));
    if (current < 0 && !Object.keys(answers).length) continue;
    const complete = indexes.every((original, index) => answerComplete(items[original].question, answers[index]));
    progress.tests[level] = {
      format, answers, current: Math.max(0, current),
      finished: complete && (mixed.finished || mixed.current > indexes.at(-1))
    };
  }
  delete progress.test;
}

const testAttempt = () => progress.subjectTests[testLevel]?.[testSubject?.id];
const testRoute = (page, index) => page + "/" + testLevel + (testSubject ? "/" + testSubject.id : "") +
  (index == null ? "" : "/" + index);

function loadTestQuestions(level, subjectId) {
  testLevel = Object.hasOwn(TEST_LEVELS, level) ? level : undefined;
  testSubject = SUBJECTS[testLevel]?.find(subject => subject.id === subjectId);
  const format = testAttempt()?.format ?? CURRENT_TEST_FORMAT;
  testTexts = testSubject?.id === "1" && format !== CURRENT_TEST_FORMAT ?
    (TEST_VERSIONS[format] ?? THEMATIC_TEST_TEXTS).filter(text => text.level === testLevel) :
    testSubject?.exercises ?? [];
  testItems = questionsFor(testTexts);
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    // All activities also work when browser storage is disabled.
  }
}

const sizes = [["Standard", "1.18rem", "1.73"], ["Grande", "1.38rem", "1.78"], ["Très grande", "1.62rem", "1.8"]];

function changeSize(index) {
  const size = sizes[index] ?? sizes[0];
  document.documentElement.style.setProperty("--reader-size", size[1]);
  document.documentElement.style.setProperty("--reader-space", size[2]);
}

changeSize(progress.size);

function html(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

const tag = level => `<span class="tag ${level === "B2" ? "tag-b2" : ""}">${level}</span>`;
const link = (to, label, style = "button") => `<a class="${style}" href="#${to}">${label}</a>`;
const action = (name, label, style = "quiet", attributes = "") =>
  `<button class="${style}" type="button" data-action="${name}" ${attributes}>${label}</button>`;
const heading = (title, intro = "") =>
  `<h1 class="page-title" tabindex="-1">${html(title)}</h1>${intro ? `<p class="lead">${html(intro)}</p>` : ""}`;
const back = (to, label) => link(to, label, "breadcrumb");
const homeLink = () => back("accueil", "Accueil");

function show(title, template) {
  closeDefinition();
  document.title = title === "Accueil" ? "Lire avec l’école" : `${title} · Lire avec l’école`;
  main.innerHTML = template;
  main.querySelector("h1")?.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function showDialog(title, body) {
  closeDefinition();
  dialogTitle.textContent = title;
  dialogBody.innerHTML = body;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

function accordion(label, body) {
  return `<details><summary>${html(label)}</summary>${body}</details>`;
}

function home() {
  show("Accueil", `
    <section class="hero">
      <div>
        <span class="eyebrow">Ateliers OEPRE · Français B1 et B2</span>
        <h1 tabindex="-1">Lire avec l’école</h1>
        <p>Prépare la compréhension écrite du DELF avec des lectures sur les sorties, le travail, la vie de famille et les démarches du quotidien.</p>
      </div>
      <nav class="hero-art" aria-label="Choisir le niveau d’entraînement">
        <a class="art-page" href="#entrainement/B1" aria-label="S’entraîner au DELF B1"><b>B1</b><span aria-hidden="true"><i></i><i></i><i></i></span></a>
        <a class="art-page second" href="#entrainement/B2" aria-label="S’entraîner au DELF B2"><b>B2</b><span aria-hidden="true"><i></i><i></i><i></i></span></a>
      </nav>
    </section>
    <div class="cards">
      <section class="card">
        <span class="card-symbol" aria-hidden="true">Aa</span>
        <h2>Je m’entraîne</h2>
        <p>Choisis un texte. Demande de l’aide si tu en as besoin et comprends tes réponses grâce à la correction.</p>
        <div class="button-row">${link("entrainement", "Choisir un thème")}${link("entrainement?delf", "Questions du DELF", "quiet")}</div>
      </section>
      <section class="card">
        <span class="card-symbol symbol-gold" aria-hidden="true">✓</span>
        <h2>Je me situe</h2>
        <p>Réponds aux questions sans aide et découvre ce que tu sais déjà faire en lecture.</p>
        ${link("test", "Choisir B1 ou B2")}
      </section>
    </div>`);
}

const PRACTICE_TOPICS = [
  ["École et orientation", ["rencontre", "avis", "egalite", "cour"]],
  ["Sorties, livres et loisirs", ["annonces", "sortie", "supports-lecture"]],
  ["Courses et budget", ["marche-invendus", "solidarite"]],
  ["Transports et travail", ["bus-soir", "teletravail-ville"]],
  ["Internet et démarches", ["demarches-en-ligne", "portail"]]
];

const DELF_EXERCISES = [
  ["Comparer des annonces et choisir", ["annonces"]],
  ["Lire un article et cocher la bonne réponse", ["marche-invendus", "bus-soir", "teletravail-ville", "demarches-en-ligne"]],
  ["Retrouver qui dit quoi", ["supports-lecture", "avis"]],
  ["Écrire une réponse courte ou citer le texte", ["solidarite-format-mixte", "portail-format-mixte"]]
];

function practiceRoute(route, delf = location.hash.endsWith("?delf")) {
  return route + (delf ? "?delf" : "");
}

function library(level, delf) {
  const filter = ["B1", "B2"].includes(level) ? level : "";
  const filterRoute = "entrainement" + (filter ? "/" + filter : "");
  const groups = delf ? DELF_EXERCISES : PRACTICE_TOPICS;
  const sections = groups.map(([title, ids], index) => {
    const texts = ids.map(id => TEXTS.find(text => text.id === id))
      .filter(text => !filter || text.level === filter);
    if (!texts.length) return "";
    return `<section class="text-list" aria-labelledby="practice-group-${index}">
      <h2 id="practice-group-${index}">${html(title)}</h2>
      <div class="cards">${texts.map(text => `
        <article class="card">
          <p class="meta">${tag(text.level)} · ${html(text.type)}</p>
          <h3>${html(text.title)}</h3>
          <p>${html(text.intro)}</p>
          ${link(practiceRoute("lire/" + text.id, delf), delf ? "Ouvrir l’exercice" : progress.done[text.id] ? "Relire" : "Lire le texte")}
        </article>`).join("")}</div>
    </section>`;
  }).join("");
  show("Je m’entraîne", `${homeLink()}
    ${heading(delf ? "Questions du DELF" : "Choisir un thème", delf ?
      "Entraîne-toi aux consignes de compréhension écrite du DELF B1 et B2." :
      "Choisis un sujet du DELF qui te parle. Tu peux demander de l’aide pendant la lecture.")}
    <nav class="filter" aria-label="Choisir mon entraînement">
      <a class="chip" href="#${filterRoute}" ${!delf ? 'aria-current="page"' : ""}>Par thème</a>
      <a class="chip" href="#${practiceRoute(filterRoute, true)}" ${delf ? 'aria-current="page"' : ""}>Questions du DELF</a>
    </nav>
    <nav class="filter" aria-label="Filtrer par niveau">
      ${[["", "Tous les niveaux"], ["B1", "B1"], ["B2", "B2"]].map(([value, name]) =>
        `<a class="chip" href="#${practiceRoute("entrainement" + (value ? "/" + value : ""), delf)}" ${filter === value ? 'aria-current="true"' : ""}>${name}</a>`).join("")}
    </nav>
    ${sections}`);
}

function testChoice() {
  show("Choisir le niveau du test", `${homeLink()}
    ${heading("Choisis le niveau de ton test", "Fais le point sur ta compréhension écrite au niveau B1 ou B2. Chaque niveau a son test et son bilan.")}
    <div class="cards">${Object.entries(TEST_LEVELS).map(([level, description]) => {
      return `<section class="card">
        <h2>Test ${level}</h2>
        <p>${description}</p>
        ${link("test/" + level, "Voir les sujets " + level)}
      </section>`;
    }).join("")}</div>`);
}

function testSubjects() {
  const attempts = progress.subjectTests[testLevel] ?? {};
  show("Les sujets " + testLevel, `${back("test", "Choisir le niveau du test")}
    ${heading("Choisis un sujet " + testLevel, "Chaque sujet propose des textes et des questions différents.")}
    <div class="cards">${SUBJECTS[testLevel].map(subject => {
      const attempt = attempts[subject.id];
      const status = attempt?.finished ? "Déjà fait" : attempt ? "En cours" : "";
      const label = attempt?.finished ? "Voir mon bilan" : attempt ? "Reprendre ce test" : "Choisir ce sujet";
      return `<section class="card">
        <p class="meta">Sujet ${subject.id}${status ? " · " + status : ""}</p>
        <h2>${html(subject.title)}</h2>
        ${link("test/" + testLevel + "/" + subject.id, label)}
      </section>`;
    }).join("")}</div>`);
}

function testIntro() {
  const attempt = testAttempt();
  if (attempt?.finished) return result();
  show("Test " + testLevel, `<div class="narrow">${back("test/" + testLevel, "Les sujets " + testLevel)}
    <p class="meta">${testLevel} · Sujet ${testSubject.id}</p>
    ${heading(testSubject.title, "Je fais le point sur ma compréhension écrite.")}
    <section class="sheet">
      <h2>Comment se passe le test ?</h2>
      <ul>
        <li>${attempt?.format === "legacy" ? "Tu reprends les exercices de ton test précédent." : TEST_LEVELS[testLevel]}</li>
        <li>Tu peux revoir les documents à tout moment. Les aides sont réservées à l’entraînement.</li>
        <li>Tu avances à ton rythme. Il n’y a pas de temps imposé.</li>
        <li>À la fin, ton bilan indique ce que tu as réussi et ce que tu peux travailler en ${testLevel}.</li>
      </ul>
      <p class="fine">Le bilan est un repère de lecture sur les documents proposés. Une certification DELF évalue aussi d’autres compétences.</p>
      ${attempt ? `<p>Tu en étais à la question ${attempt.current + 1} sur ${testItems.length}.</p>` : ""}
      <div class="button-row">${action("start-test", attempt ? "Reprendre le test " + testLevel : "Commencer le test " + testLevel, "button")}</div>
    </section></div>`);
}

function normalize(value) {
  return value.toLocaleLowerCase("fr").normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/[’']/g, " ").replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim();
}

function readingPassages(text, interactive) {
  return text.passages.map((passage, index) => {
    const terms = interactive ? passage.terms : [];
    const ranges = (terms ?? []).map(([term], termIndex) => ({
      term, termIndex, start: passage.text.toLocaleLowerCase("fr").indexOf(term.toLocaleLowerCase("fr"))
    })).filter(range => range.start >= 0).sort((a, b) => a.start - b.start);
    let cursor = 0;
    let content = "";
    for (const range of ranges) {
      if (range.start < cursor) continue;
      content += html(passage.text.slice(cursor, range.start));
      cursor = range.start + range.term.length;
      const descriptionId = "definition-" + ++definitionId;
      content += `<button class="term" type="button" aria-describedby="${descriptionId}">${html(passage.text.slice(range.start, cursor))}</button><span id="${descriptionId}" hidden>${html(terms[range.termIndex][1])}</span>`;
    }
    content += html(passage.text.slice(cursor));
    return `<section class="passage" data-passage="${index}" data-passage-text="${text.id}">
      ${passage.name ? `<h3>${html(passage.name)}</h3>` : ""}
      <p>${content}</p>
      ${interactive ? `<div class="passage-tools">${action("paragraph", "Comprendre ce passage", "", `data-text="${text.id}" data-p="${index}" aria-haspopup="dialog"`)}</div>` : ""}
    </section>`;
  }).join("");
}

function readTraining(text) {
  const state = progress.training[text.id];
  show(text.title, `<div class="narrow">
    ${back(practiceRoute("entrainement/" + text.level), location.hash.endsWith("?delf") ? "Questions du DELF " + text.level : "Les textes " + text.level)}
    <p class="meta">${tag(text.level)} · ${html(text.type)}</p>
    ${heading(text.title)}
    ${exerciseDirections(text)}
    <p class="lead">Survole ou touche un mot souligné. Son explication apparaît juste à côté.</p>
    <div class="read-actions">
      ${action("help", "Aide sur un mot ou une expression", "quiet", `data-text="${text.id}" aria-haspopup="dialog"`)}
      ${link(practiceRoute("questions/" + text.id + "/" + (state?.finished ? 0 : (state?.index ?? 0))), state?.finished ? "Revoir les réponses" : state?.index ? "Reprendre les questions" : "Répondre aux questions")}
    </div>
    <article class="sheet reading" style="margin-top: 1rem">${readingPassages(text, true)}</article>
    <div class="read-actions">${link(practiceRoute("questions/" + text.id + "/" + (state?.finished ? 0 : (state?.index ?? 0))), state?.finished ? "Revoir les réponses" : "Ouvrir les questions")}</div>
  </div>`);
}

function readTest(index) {
  const attempt = testAttempt();
  if (!attempt || attempt.finished) return testIntro();
  if (!testItems[index] || index > attempt.current) return go(testRoute("evaluation", attempt.current));
  const { text } = testItems[index];
  show(text.title, `<div class="narrow">
    ${back(testRoute("test"), "Quitter le test")}
    <p class="meta">${testLevel} · Exercice ${testTexts.indexOf(text) + 1} sur ${testTexts.length} · ${html(text.type)}</p>
    ${heading(text.title)}
    ${exerciseDirections(text)}
    <p class="lead">Tu peux consulter les questions puis revenir aux documents.</p>
    <article class="sheet reading">${readingPassages(text, false)}</article>
    <div class="read-actions">${link(testRoute("evaluation", index), "Répondre aux questions")}</div>
  </div>`);
}

function go(route) {
  const hash = "#" + route;
  if (location.hash === hash) render();
  else location.hash = hash;
}

function exerciseDirections(text, showInstruction = true) {
  return `${showInstruction && text.instruction ? `<p class="lead">${html(text.instruction)}</p>` : ""}
    ${text.situation ? `<p class="task-situation">${html(text.situation)}</p>` : ""}`;
}

function correctAnswer(text, question, answer) {
  if (question.kind === "grid") {
    return Array.isArray(answer) && question.correct.every((value, i) => value === answer[i]);
  }
  if (question.kind === "short") {
    const cleaned = normalize(String(answer ?? "")).replace(/\s/g, "");
    return question.accepted.some(variant => normalize(variant).replace(/\s/g, "") === cleaned);
  }
  if (question.kind === "justify") {
    if (answer?.choice !== question.correct) return false;
    const excerpt = ` ${normalize(String(answer.quote ?? ""))} `;
    return excerpt.includes(` ${normalize(question.quote)} `) &&
      ` ${normalize(text.passages[question.paragraph].text)} `.includes(excerpt);
  }
  return answer === question.correct;
}

function scoreAnswer(text, question, answer) {
  if (question.kind !== "grid") return Number(correctAnswer(text, question, answer));
  return question.correct.filter((value, i) => value === answer?.[i]).length / question.correct.length;
}

const formatScore = number => new Intl.NumberFormat("fr-FR").format(number);

function gridCorrection(text, question, answer) {
  if (question.kind !== "grid") return "";
  return `<ul class="grid-correction">${text.passages.map(({name}, i) =>
    `<li><strong>${html(name)}</strong> · ${question.options[question.correct[i]]} · ${question.correct[i] === answer?.[i] ? "Réussi" : "À revoir"}</li>`).join("")}</ul>`;
}

function answerLabel(text, question, answer) {
  if (question.kind === "grid") {
    return text.passages.map(({name}, index) => `${name} — ${question.options[answer?.[index]] ?? "Sans réponse"}`).join(" · ");
  }
  if (question.kind === "short") return String(answer ?? "");
  if (question.kind === "justify") return `${question.options[answer?.choice] ?? ""} · ${answer?.quote ?? ""}`;
  return question.options[answer] ?? "";
}

function expectedAnswer(text, question) {
  if (question.kind === "short") return question.expected;
  if (question.kind === "justify") return answerLabel(text, question, {choice: question.correct, quote: `« ${question.quote} »`});
  return answerLabel(text, question, question.correct);
}

function radioChoices(options, value, name = "answer") {
  return `<div class="options">${options.map((option, i) => `<label class="choice">
    <input type="radio" name="${name}" value="${i}" ${value === i ? "checked" : ""} required>
    <span>${html(option)}</span></label>`).join("")}</div>`;
}

function answerFields(text, question, answer) {
  switch (question.kind) {
    case "grid":
      return `<div class="criteria-grid">${text.passages.map((passage, i) =>
        `<fieldset class="criteria-row"><legend>${html(passage.name)}</legend>
        ${radioChoices(question.options, answer?.[i], "announcement-" + i)}</fieldset>`).join("")}</div>`;
    case "short":
      return `<label class="answer-label" for="answer-short">Ta réponse courte</label>
        <input class="written-answer" id="answer-short" name="answer" value="${html(answer ?? "")}" maxlength="140" required>`;
    case "justify":
      return `${radioChoices(question.options, answer?.choice)}
        <label class="answer-label" for="answer-quote">Recopie le passage du texte qui justifie ton choix.</label>
        <textarea class="written-answer" id="answer-quote" name="quote" rows="3" maxlength="360" required>${html(answer?.quote ?? "")}</textarea>`;
    default:
      return radioChoices(question.options, answer);
  }
}

function questionCard(text, question, number, total, state, isTest, index) {
  const answer = state.answers[index];
  const checked = !isTest && answer != null;
  const correct = checked && correctAnswer(text, question, answer);
  const previous = isTest ? testRoute("evaluation", index - 1) : practiceRoute("questions/" + text.id + "/" + (index - 1));
  const following = isTest ? (number === total ? "Voir mon bilan" : "Question suivante") :
    (number === total ? "Voir ma fiche" : "Question suivante");
  const helpButton = action("review-text", text.layout === "grid" || text.type === "Avis de lecteurs" ? "Revoir les documents" : "Revoir le texte", "quiet", `data-text="${text.id}" aria-haspopup="dialog"`);
  const buttons = `
    ${number > 1 ? link(previous, "Précédente", "quiet") : ""}
    ${isTest ? action("next-test", following, "button", `data-i="${index}" ${!answerComplete(question, answer) ? "disabled" : ""}`) :
      checked ? action("next-practice", following, "button", `data-text="${text.id}" data-i="${index}"`) :
        `<button class="button" data-submit type="submit" disabled>Vérifier ma réponse</button>`}`;
  return `<div class="narrow">
    ${back(isTest ? testRoute("test") : practiceRoute("lire/" + text.id), isTest ? "Quitter le test" : "Retour au texte")}
    <div class="quiz-head"><span class="meta">${tag(text.level) + " · "}${html(text.title)}</span><strong>Question ${number} sur ${total}</strong></div>
    <progress max="${total}" value="${number}" aria-label="Progression des questions"></progress>
    <section class="sheet" aria-label="Question de compréhension">
      <h1 class="eyebrow" tabindex="-1">${isTest ? `Exercice ${testTexts.indexOf(text) + 1} sur ${testTexts.length}` : "Compréhension du texte"}</h1>
      ${exerciseDirections(text, question.kind === "grid" || question.kind === "viewpoint")}
      <form id="answer-form" data-text="${text.id}" data-i="${index}" data-test="${isTest}">
        <fieldset class="quiz-question" ${checked ? "disabled" : ""}>
          <legend>${html(question.prompt)}</legend>
          ${answerFields(text, question, answer)}
        </fieldset>
        <div class="quiz-extra">${helpButton}</div>
        ${checked ? `<div class="feedback ${correct ? "" : "try"}" id="feedback" tabindex="-1">
          <h2>${correct ? "Bonne réponse" : "Regardons le texte"}</h2>
          ${gridCorrection(text, question, answer) || (correct ? "" : `<p><strong>Réponse attendue</strong> · ${html(expectedAnswer(text, question))}</p>`)}
          <blockquote>${html(question.evidence)}</blockquote><p>${html(question.feedback)}</p>
        </div>` : ""}
        <div class="quiz-actions">${buttons}</div>
      </form>
    </section>
  </div>`;
}

function practiceQuestion(text, index) {
  progress.training[text.id] ??= { index: 0, answers: {}, finished: false };
  const state = progress.training[text.id];
  if (!text.questions[index] || index > state.index) return go(practiceRoute("questions/" + text.id + "/" + state.index));
  show(text.title, questionCard(text, text.questions[index], index + 1, text.questions.length, state, false, index));
}

function testQuestion(index) {
  const attempt = testAttempt();
  if (!attempt || attempt.finished) return testIntro();
  if (!testItems[index] || index > attempt.current) return go(testRoute("evaluation", attempt.current));
  const { text, question } = testItems[index];
  show("Question " + (index + 1), questionCard(text, question, index + 1, testItems.length, attempt, true, index));
}

function practiceResult(text) {
  const state = progress.training[text.id];
  if (!state?.finished) return readTraining(text);
  const total = text.questions.reduce((sum, question, index) => sum + scoreAnswer(text, question, state.answers[index]), 0);
  show("Ma fiche de lecture", `<div class="narrow stack">
    <div>${back(practiceRoute("entrainement/" + text.level), location.hash.endsWith("?delf") ? "Questions du DELF " + text.level : "Les textes " + text.level)}</div>
    <section class="sheet result-hero">
      <p class="eyebrow">${html(text.title)}</p>
      ${heading("Ma fiche de lecture", `${formatScore(total)} sur ${text.questions.length}.`)}
    </section>
    <section class="sheet">
      <h2>Ce que je peux retenir</h2>
      ${text.questions.map((question, index) => {
        const skill = SKILLS[text.level][question.skill];
        return `<div class="skill"><p><strong>${html(skill[0])}</strong> · ${correctAnswer(text, question, state.answers[index]) ? "Réussi" : "À retravailler"}</p><p>${html(skill[1])}</p></div>`;
      }).join("")}
    </section>
    <div class="button-row">${link(practiceRoute("entrainement/" + text.level), "Choisir un autre exercice")}${action("retry-practice", "Refaire cette activité", "quiet", `data-text="${text.id}"`)}</div>
  </div>`);
}

function assessment(answers) {
  const skills = SKILLS[testLevel].map(([label, tip], skill) => ({
    label, tip, correct: 0, count: 0, skill
  }));
  testItems.forEach(({ text, question }, index) => {
    const skill = skills[question.skill];
    skill.count += 1;
    skill.correct += scoreAnswer(text, question, answers[index]);
  });
  const correct = skills.reduce((sum, skill) => sum + skill.correct, 0);
  const total = skills.reduce((sum, skill) => sum + skill.count, 0);
  return { skills, correct, total, passes: correct >= total * 0.75 && skills.every(skill => skill.correct > 0) };
}

const matchingPractice = (level, skill) => {
  const examples = level === "B1" ? [announcementsPractice, MARKET_PRACTICE, MARKET_PRACTICE, BUS_PRACTICE] :
    [CULTURE_PRACTICE, WORK_PRACTICE, DIGITAL_PRACTICE, WORK_PRACTICE];
  return examples[skill];
};

const suiviPilote = new URLSearchParams(location.search).get("suivi") === "pilote";
function transmissionClassique(attempt) {
  if (!window.BILANS_URL) return "";
  return `<section class="sheet"><h2>Partager mon bilan avec l’atelier</h2>
    ${attempt.sent ? "<p>Ton bilan a été reçu par l’équipe.</p>" : `<form id="transmettre-bilan">
      <p>L’équipe recevra ton niveau, le numéro du sujet et tes scores par compétence. Tu peux aussi garder ton bilan sur ce téléphone.</p>
      <label for="code-atelier">Code personnel donné par l’atelier</label>
      <input id="code-atelier" name="code" required maxlength="12" minlength="12" autocapitalize="none" spellcheck="false">
      <button type="submit">Envoyer mon bilan à l’atelier</button>
      <p role="status"></p></form>`}</section>`;
}

document.addEventListener("submit", async event => {
  const form = event.target;
  if (suiviPilote || form.id !== "transmettre-bilan") return;
  event.preventDefault();
  const attempt = testAttempt();
  if (!attempt?.finished || attempt.sent) return;
  const button = form.querySelector("button");
  const status = form.querySelector('[role="status"]');
  button.disabled = true;
  status.textContent = "Envoi en cours…";
  try {
    attempt.receiptId ??= crypto.randomUUID();
    save();
    const response = await fetch(window.BILANS_URL, {
      method: "POST", credentials: "omit", redirect: "error", signal: AbortSignal.timeout(15000),
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({code: form.elements.code.value.trim().toLowerCase(), tentative: attempt.receiptId,
        niveau: testLevel, sujet: testSubject.id,
        competences: assessment(attempt.answers).skills.map(skill => [skill.correct, skill.count])})
    });
    if (response.status !== 204) {
      status.textContent = [400, 403].includes(response.status) ? "Vérifie ton code personnel puis réessaie." : "Envoi non confirmé. Tu peux réessayer.";
      return;
    }
    attempt.sent = true;
    save();
    form.elements.code.value = "";
    status.textContent = "Ton bilan a été reçu par l’équipe.";
  } catch {
    status.textContent = "Envoi non confirmé. Vérifie ta connexion puis réessaie.";
  } finally {
    button.disabled = Boolean(attempt.sent);
  }
});

function transmission(attempt) {
  if (!suiviPilote) return transmissionClassique(attempt);
  if (!window.BILANS_URL) return "";
  let savedCode = "";
  try { savedCode = localStorage.getItem("oepre-code-suivi") ?? ""; } catch {}
  return `<section class="sheet"><h2>Partager mon bilan avec l’atelier</h2>
    ${attempt.sent ? `<p>Ton bilan a été reçu par l’équipe.</p>${attempt.trackingCode ? `<p>Ton code de suivi : <strong>${html(attempt.trackingCode)}</strong></p>` : ""}` : `<form id="transmettre-bilan">
      <p>Pour suivre ta progression, l’équipe recevra ton prénom, ton nom, ton niveau, le numéro du sujet et tes scores par compétence. Tu peux aussi garder ton bilan sur ce téléphone.</p>
      <label for="code-atelier">Code de l’atelier ou code de suivi</label>
      <input id="code-atelier" name="code" value="${html(savedCode)}" required maxlength="13" minlength="8" autocapitalize="none" spellcheck="false">
      <fieldset id="identite-atelier" hidden disabled>
        <legend>Pour suivre tes progrès, indique ton prénom et ton nom.</legend>
        <label for="prenom-atelier">Prénom</label>
        <input id="prenom-atelier" name="prenom" autocomplete="given-name" maxlength="80" required>
        <label for="nom-atelier">Nom</label>
        <input id="nom-atelier" name="nom" autocomplete="family-name" maxlength="80" required>
      </fieldset>
      <button type="submit">Envoyer mon bilan à l’atelier</button>
      <p role="status"></p></form>`}</section>`;
}

document.addEventListener("submit", async event => {
  const form = event.target;
  if (!suiviPilote || form.id !== "transmettre-bilan") return;
  event.preventDefault();
  const attempt = testAttempt();
  if (!attempt?.finished || attempt.sent) return;
  const button = form.querySelector("button");
  const status = form.querySelector('[role="status"]');
  button.disabled = true;
  status.textContent = "Envoi en cours…";
  try {
    attempt.receiptId ??= crypto.randomUUID();
    save();
    const identity = form.querySelector("#identite-atelier");
    const entered = form.elements.code.value.trim().replace(/-/g, "");
    const joining = /^[a-z0-9]{8}$/i.test(entered);
    if (joining && identity.disabled) {
      identity.hidden = false;
      identity.disabled = false;
      form.elements.prenom.focus();
      status.textContent = "Indique ton prénom et ton nom, puis envoie ton bilan.";
      return;
    }
    if (joining) {
      attempt.pendingCode ??= Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(16).padStart(2, "0")).join("");
      save();
    }
    const response = await fetch(window.BILANS_URL + "/identifie", {
      method: "POST", credentials: "omit", redirect: "error", signal: AbortSignal.timeout(15000),
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({code: (joining ? attempt.pendingCode : entered.toLowerCase()), ...(joining ? {atelier: entered.toUpperCase()} : {}), tentative: attempt.receiptId,
        ...(identity.disabled ? {} : { prenom: form.elements.prenom.value.trim(), nom: form.elements.nom.value.trim() }),
        niveau: testLevel, sujet: testSubject.id,
        competences: assessment(attempt.answers).skills.map(skill => [skill.correct, skill.count])})
    });
    if (response.status === 422) {
      identity.hidden = false;
      identity.disabled = false;
      status.textContent = "Indique ton prénom et ton nom, puis envoie ton bilan.";
      form.elements.prenom.focus();
      return;
    }
    if (response.status !== 204) {
      status.textContent = response.status === 403 ? "Le serveur a refusé l’envoi (403). Demande à l’équipe de vérifier l’accès à l’atelier." : response.status === 400 ? "Le serveur a refusé le format du bilan (400). Signale ce message à l’équipe." : "Envoi non confirmé (" + response.status + "). Tu peux réessayer.";
      return;
    }
    attempt.sent = true;
    if (joining) {
      attempt.trackingCode = attempt.pendingCode;
      try { localStorage.setItem("oepre-code-suivi", attempt.trackingCode); } catch {}
    }
    save();
    form.reset();
    identity.hidden = true;
    identity.disabled = true;
    status.textContent = joining ? "Ton bilan a été reçu. Garde ton code de suivi : " + attempt.trackingCode : "Ton bilan a été reçu par l’équipe.";
  } catch {
    status.textContent = "Envoi non confirmé. Vérifie ta connexion puis réessaie.";
  } finally {
    button.disabled = Boolean(attempt.sent);
  }
});

function result() {
  const attempt = testAttempt();
  const answers = attempt.answers;
  const {skills, correct, total, passes} = assessment(answers);
  const title = passes ? "Des repères " + testLevel + " en lecture" : "Compréhension écrite " + testLevel + " à travailler";
  const intro = passes ? "Sur ces documents, tu as réussi les tâches attendues pour ce repère. Ton bilan détaille tes acquis." :
    "Ton bilan te montre quelles compétences travailler avec des lectures et des exercices de ce niveau.";
  const skillRows = (items, empty, practice) => items.length ? items.map(skill => `
    <div class="skill">
      <p><strong>${html(skill.label)}</strong></p>
      <p class="fine">${formatScore(skill.correct)} sur ${skill.count} sur ce test</p>
      ${practice ? `<p>${html(skill.tip)}</p><a href="#lire/${matchingPractice(testLevel, skill.skill).id}">M’entraîner · ${html(matchingPractice(testLevel, skill.skill).title)}</a>` : ""}
    </div>`).join("") : `<p>${empty}</p>`;
  show("Mon bilan " + testLevel, `<div class="narrow stack">
    ${back("test/" + testLevel, "Les sujets " + testLevel)}
    <section class="sheet result-hero">
      <span class="eyebrow">Mon bilan ${testLevel} · Sujet ${testSubject.id}</span>
      <p>${html(testSubject.title)}</p>
      ${heading(title, intro)}
      <p>Score · ${formatScore(correct)} sur ${total}</p>
    </section>
    ${transmission(attempt)}
    <section class="sheet">
      <h2>Mes acquis observés</h2>
      ${skillRows(skills.filter(skill => skill.correct === skill.count), "Aucune compétence n’a été réussie dans toutes les tâches où elle était observée. Commence par une lecture de ce niveau avec aide.", false)}
    </section>
    <section class="sheet">
      <h2>Mes points à revoir</h2>
      ${skillRows(skills.filter(skill => skill.correct < skill.count).sort((a, b) => a.correct / a.count - b.correct / b.count), "Tu as réussi toutes les questions de chaque compétence sur ce test.", true)}
    </section>
    <section class="sheet">
      <h2>Comprendre mes réponses</h2>
      ${testTexts.map((text, index) => accordion("Exercice " + (index + 1) + " · " + text.title, `
        <details><summary>${text.layout === "grid" || text.type === "Avis de lecteurs" ? "Relire les documents" : "Relire le texte"}</summary>${readingPassages(text, false)}</details>
        ${testItems.map(({ text: itemText, question }, index) => itemText === text ? `
          <div class="review">
            <h3>${html(question.prompt)}</h3>
            <p>Ta réponse · ${html(answerLabel(text, question, answers[index]))}</p>
            ${gridCorrection(text, question, answers[index]) || `<p><strong>${correctAnswer(text, question, answers[index]) ? "Bonne réponse" : "Réponse attendue · " + html(expectedAnswer(text, question))}</strong></p>`}
            <blockquote>${html(question.evidence)}</blockquote><p>${html(question.feedback)}</p>
          </div>` : "").join("")}`)).join("")}
    </section>
    <div class="stack">
      <div class="button-row">${link("entrainement/" + testLevel, "M’entraîner en " + testLevel)}${action("print", "Imprimer le bilan")}</div>
      <section class="sheet">
        <h2>Continuer en ${testLevel}</h2>
        <div class="test-followups">
          <div>${action("retry-test", "Refaire ce test " + testLevel)}<p class="fine">Les mêmes textes et les mêmes questions.</p></div>
          <div>${link("test/" + testLevel, "Faire un autre test " + testLevel, "quiet")}<p class="fine">De nouveaux textes et de nouvelles questions.</p></div>
        </div>
      </section>
    </div>
    <p class="fine">Ces résultats décrivent ta lecture sur les documents de ce test. Les références et le calcul du repère sont expliqués dans les <a href="#references">références pédagogiques</a>.</p>
  </div>`);
}

function references() {
  show("Références pédagogiques", `<div class="narrow stack">${homeLink()}
    ${heading("Références pédagogiques")}
    <section class="sheet">
      <h2>Des situations du quotidien des parents</h2>
      <p>Les textes ont été rédigés pour l’application. Les situations croisent des thèmes de lecture travaillés au DELF tout public et les trois objectifs de la circulaire OEPRE du 4 septembre 2025.</p>
      <ul>${Object.values(AXES).map(axis => `<li>${html(axis)}</li>`).join("")}</ul>
      <p><a href="https://www.education.gouv.fr/bo/2025/Hebdo38/MENE2525824C" target="_blank" rel="noopener">Circulaire OEPRE de 2025</a></p>
      <p><a href="https://www.france-education-international.fr/document/manuel-candidat-delf-b1" target="_blank" rel="noopener">Manuel du candidat B1</a> · <a href="https://www.france-education-international.fr/en/document/manuel-candidat-delf-B2" target="_blank" rel="noopener">Manuel du candidat B2</a></p>
      ${accordion("Voir le thème et l’objectif de chaque entraînement", `<ul>${TEXTS.filter(text => !text.test).map(text =>
        `<li><strong>${html(text.title)}</strong> (${text.level}) · ${html(text.theme)} · ${html(AXES[text.axis])}</li>`).join("")}</ul>`)}
    </section>
    <section class="sheet">
      <h2>Sujets et formats du DELF tout public</h2>
      <p>Les sujets types du B1 abordent par exemple le choix d’un restaurant, le bilinguisme et les effets du tourisme sur le logement. Ceux du B2 font lire un débat sur le téléphone au collège, un article sur le vélo pour les trajets professionnels et des avis sur l’adaptation des livres à l’écran. Ces familles de sujets ont guidé le choix des textes du positionnement.</p>
      ${accordion("Voir le thème et le lien OEPRE des exercices de positionnement", `<ul>${THEMATIC_TEST_TEXTS.map(text =>
        `<li><strong>${html(text.title)}</strong> (${text.level}) · ${html(text.theme)} · ${html(AXES[text.axis])}</li>`).join("")}</ul>`)}
      <p><a href="https://www.fef.education/ressources-delf/les-exemples-dexamens-delf-niveau-b1" target="_blank" rel="noopener">Sujets types de compréhension des écrits B1</a></p>
      <p><a href="https://www.fef.education/ressources-delf/les-exemples-dexamens-delf-niveau-b2" target="_blank" rel="noopener">Sujets types de compréhension des écrits B2</a></p>
      <p>Pour les réponses courtes, la correction reconnaît les formulations prévues. Pour le vrai/faux justifié, la réponse et l’extrait pertinent sont tous les deux nécessaires.</p>
    </section>
    <section class="sheet">
      <h2>Compétences observées en lecture</h2>
      <p>Les tâches B1 portent sur des textes factuels liés à des situations familières. Les tâches B2 sollicitent la lecture d’articles et d’arguments, les points de vue, les nuances et l’interprétation à partir d’indices.</p>
      ${Object.entries(SKILLS).map(([level, skills]) => accordion(level + " · Compétences et échelles du CECRL", `<ul>${skills.map(([label, , ref]) => `<li>${html(label)} · ${html(ref)}</li>`).join("")}</ul>`)).join("")}
      <p><a href="https://www.coe.int/fr/web/common-european-framework-reference-languages/cefr-descriptors" target="_blank" rel="noopener">Descripteurs du CECRL · Conseil de l’Europe</a></p>
    </section>
    <section class="sheet">
      <h2>Comment est calculé le repère ?</h2>
      <p>Le parent choisit son niveau. Le test B1 propose quatre annonces pour un même choix, puis deux articles abordés dans des exercices séparés. Le test B2 propose deux articles abordés séparément, puis trois avis sur un même sujet. Les documents multiples sont regroupés dans les exercices qui demandent de les comparer. Les textes, le nombre de questions et le barème sont adaptés au positionnement sur téléphone. Une compétence apparaît dans les acquis quand toutes les tâches qui l’observent sont réussies.</p>
      <p>Le repère du niveau choisi repose sur au moins 75 % de réussite et un résultat positif pour chaque compétence évaluée à ce niveau. Dans la comparaison d’annonces, chaque choix Oui ou Non correct rapporte une partie du point du critère. Le bilan correspond aux exercices du niveau passé.</p>
      <p>Ces seuils sont des choix pédagogiques propres à l’application. Le test reste à étalonner. Le positionnement suit le format actualisé. Dans « Questions du DELF », tu peux aussi écrire une réponse courte ou justifier un vrai/faux en citant le texte. Cinq sujets sont disponibles pour chaque niveau. Les sujets d’un même niveau suivent la même structure, évaluent les mêmes compétences et utilisent le même barème. Les textes et les questions changent d’un sujet à l’autre.</p>
    </section>
    <section class="sheet">
      <h2>Progression sur cet appareil</h2>
      <p>La progression et les réponses sont conservées dans ce navigateur. Tu peux les effacer si tu partages l’appareil avec une autre personne.</p>
      ${action("clear-progress", "Effacer ma progression")}
    </section>
  </div>`);
}

function help(text, value = "", selectedIndex = null) {
  const termButtons = text.passages.flatMap((passage, paragraph) => passage.terms.map(([label], term) =>
    action("term", html(label), "chip", `data-text="${text.id}" data-p="${paragraph}" data-term="${term}"`))).join(" ");
  showDialog("Aide à la lecture", `
    <p>Écris ou colle le mot ou l’expression que tu veux comprendre.</p>
    <form class="help-form" id="help-form" data-text="${text.id}">
      <label for="help-input">Mot, expression ou phrase du texte</label>
      <input id="help-input" name="term" maxlength="400" value="${html(value)}" placeholder="Par exemple, « faire le point »" required>
      <button class="button" type="submit">Chercher dans les aides</button>
    </form>
    <div class="help-result" id="help-result" aria-live="polite"></div>
    ${accordion("Voir les mots et expressions expliqués", `<div class="button-row">${termButtons}</div>`)}
    ${accordion("Lire un passage en français simple", text.passages.map((_, i) =>
      `<p>${action("paragraph", "Comprendre le passage " + (i + 1), "quiet", `data-text="${text.id}" data-p="${i}"`)}</p>`).join(""))}`);
  if (value) resolveHelp(text, value, selectedIndex);
}

function resolveHelp(text, value, selectedIndex = null) {
  const query = normalize(value);
  const matches = text.passages.flatMap(passage => passage.terms.filter(([label]) => {
    const term = normalize(label);
    return query && (term === query || (query.length > 2 && ` ${term} `.includes(` ${query} `)));
  }));
  const resultElement = document.querySelector("#help-result");
  if (matches.length) {
    resultElement.innerHTML = matches.map(([term, definition]) => `<div class="feedback"><h3>${html(term)}</h3><p>${html(definition)}</p></div>`).join("");
    return;
  }
  const passages = text.passages.map((passage, index) => ({ ...passage, index })).filter(passage =>
    query && (selectedIndex === passage.index || ` ${normalize(passage.text)} `.includes(` ${query} `)));
  resultElement.innerHTML = passages.length ? `
    <p>Voici le passage en français simple pour t’aider à comprendre l’expression dans son contexte.</p>
    ${passages.map(passage => `<div class="feedback"><h3>Passage ${passage.index + 1}</h3><p>${html(passage.simple)}</p></div>`).join("")}` :
    "<p>Je ne retrouve pas ce mot dans ce texte. Vérifie son orthographe ou choisis un passage ci-dessous.</p>";
}

function closeDefinition() {
  clearTimeout(definitionTimer);
  if (!definitionAnchor) return;
  definitionAnchor.removeAttribute("data-definition-open");
  if (nativePopover && definitionBubble.matches(":popover-open")) definitionBubble.hidePopover();
  definitionBubble.remove();
  definitionAnchor = null;
  definitionPinned = false;
}

function positionDefinition() {
  if (!definitionAnchor) return;
  if (!definitionAnchor.isConnected) return closeDefinition();
  const word = definitionAnchor.getBoundingClientRect();
  const viewport = window.visualViewport;
  const leftEdge = viewport?.offsetLeft ?? 0;
  const topEdge = viewport?.offsetTop ?? 0;
  const width = viewport?.width ?? document.documentElement.clientWidth;
  const height = viewport?.height ?? document.documentElement.clientHeight;
  const rightEdge = leftEdge + width;
  const bottomEdge = topEdge + height;
  const container = definitionAnchor.closest("dialog");
  const clip = container?.getBoundingClientRect();
  if (word.bottom <= Math.max(topEdge, clip?.top ?? topEdge) ||
      word.top >= Math.min(bottomEdge, clip?.bottom ?? bottomEdge) ||
      word.right <= leftEdge || word.left >= rightEdge) return closeDefinition();

  const margin = 12;
  const gap = 6;
  definitionBubble.style.setProperty("--definition-width", Math.max(0, width - margin * 2) + "px");
  definitionBubble.style.maxHeight = "";
  const size = definitionBubble.getBoundingClientRect();
  const below = bottomEdge - word.bottom - gap - margin;
  const above = word.top - topEdge - gap - margin;
  const placeBelow = size.height <= below || below >= above;
  definitionBubble.style.maxHeight = Math.max(0, placeBelow ? below : above) + "px";
  definitionBubble.style.left = Math.max(leftEdge + margin, Math.min(word.left, rightEdge - size.width - margin)) + "px";
  definitionBubble.style.top = (placeBelow ? word.bottom + gap :
    word.top - definitionBubble.getBoundingClientRect().height - gap) + "px";
}

function showDefinition(word, pinned = false) {
  clearTimeout(definitionTimer);
  if (word !== definitionAnchor) {
    closeDefinition();
    const definition = document.getElementById(word.getAttribute("aria-describedby"));
    if (!definition) return;
    definitionAnchor = word;
    word.setAttribute("data-definition-open", "");
    definitionBubble.textContent = definition.textContent;
    (word.closest("dialog") ?? document.body).append(definitionBubble);
    if (nativePopover) definitionBubble.showPopover();
  }
  definitionPinned ||= pinned;
  positionDefinition();
}

function scheduleDefinitionClose() {
  if (definitionPinned || definitionAnchor?.matches(":focus-visible")) return;
  clearTimeout(definitionTimer);
  definitionTimer = setTimeout(closeDefinition, 180);
}

document.addEventListener("pointerover", event => {
  if (event.pointerType !== "mouse") return;
  if (definitionBubble.contains(event.target)) {
    clearTimeout(definitionTimer);
    return;
  }
  const word = event.target.closest(".term");
  if (word) showDefinition(word);
});

document.addEventListener("pointerout", event => {
  if (!definitionAnchor || event.pointerType !== "mouse") return;
  const fromWord = definitionAnchor.contains(event.target);
  const fromDefinition = definitionBubble.contains(event.target);
  if (fromWord || fromDefinition) {
    const next = event.relatedTarget;
    if (!definitionAnchor.contains(next) && !definitionBubble.contains(next)) scheduleDefinitionClose();
  }
});

document.addEventListener("focusin", event => {
  const word = event.target.closest(".term");
  if (word?.matches(":focus-visible")) showDefinition(word);
});

document.addEventListener("focusout", event => {
  if (event.target === definitionAnchor && !definitionAnchor.matches(":hover") && !definitionBubble.matches(":hover")) {
    closeDefinition();
  }
});

document.addEventListener("pointerdown", event => {
  if (definitionAnchor && !definitionAnchor.contains(event.target) && !definitionBubble.contains(event.target)) {
    closeDefinition();
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && definitionAnchor) {
    event.preventDefault();
    closeDefinition();
  }
});

window.addEventListener("scroll", event => {
  if (event.target !== definitionBubble) positionDefinition();
}, {capture: true, passive: true});
window.addEventListener("resize", positionDefinition);
window.visualViewport?.addEventListener("resize", positionDefinition);
window.visualViewport?.addEventListener("scroll", positionDefinition);
dialog.addEventListener("close", closeDefinition);

function termHelp(text, p, termIndex) {
  const passage = text.passages[p];
  const [term, definition] = passage.terms[termIndex];
  showDialog(term, `<p class="lead">${html(definition)}</p><blockquote>${html(passage.text)}</blockquote>
    <div class="button-row">${action("paragraph", "Comprendre ce passage", "quiet", `data-text="${text.id}" data-p="${p}"`)}
    ${action("help", "Chercher un autre mot", "quiet", `data-text="${text.id}"`)}</div>`);
}

function paragraphHelp(text, i) {
  const passage = text.passages[i];
  showDialog("Ce passage en français simple", `<p class="passage">${html(passage.simple)}</p>${accordion("Relire le passage original", `<p>${html(passage.text)}</p>`)}
    <div class="button-row">${action("help", "Chercher un mot ou une expression", "quiet", `data-text="${text.id}"`)}</div>`);
}

function confirmAction(title, message, name) {
  showDialog(title, `<p>${html(message)}</p>${action(name, title, "button")}`);
}

function sizeDialog() {
  showDialog("Taille du texte", `<p>Choisis une taille confortable pour lire les textes.</p>
    <div class="button-row">${sizes.map(([label], i) => action("size", label, "chip",
      `data-i="${i}" aria-pressed="${i === (progress.size ?? 0)}"`)).join("")}</div>`);
}

function render() {
  if (dialog.open) dialog.close();
  document.querySelector("#selection-help")?.remove();
  const [route, practiceMode] = location.hash.slice(1).split("?");
  const [page, id, subjectOrIndex, index] = route.split("/");
  const isQuestionRoute = page === "texte-test" || page === "evaluation";
  const oldQuestionRoute = isQuestionRoute && index == null && subjectOrIndex != null;
  const questionIndex = isQuestionRoute && !oldQuestionRoute ? index : subjectOrIndex;
  loadTestQuestions(id, oldQuestionRoute ? "1" : subjectOrIndex);
  const text = TEXTS.find(item => item.id === id && !item.test);
  switch (page) {
    case "entrainement": return library(id, practiceMode === "delf");
    case "test": return testSubject ? testIntro() : testLevel ? testSubjects() : testChoice();
    case "texte-test": return testSubject ? readTest(Number(questionIndex)) : go(testLevel ? "test/" + testLevel : "test");
    case "evaluation": return testSubject ? testQuestion(Number(questionIndex)) : go(testLevel ? "test/" + testLevel : "test");
    case "references": return references();
    case "lire": if (text) return readTraining(text); break;
    case "questions": if (text) return practiceQuestion(text, Number(questionIndex)); break;
    case "fiche": if (text) return practiceResult(text); break;
  }
  home();
}

document.querySelector("#settings").addEventListener("click", sizeDialog);
window.addEventListener("hashchange", () => {
  if (location.hash !== "#main") render();
});

document.addEventListener("selectionchange", () => {
  const selection = document.getSelection();
  const from = selection?.anchorNode?.parentElement?.closest("[data-passage-text]");
  const to = selection?.focusNode?.parentElement?.closest("[data-passage-text]");
  const text = from && TEXTS.find(item => item.id === from.dataset.passageText);
  const old = document.querySelector("#selection-help");
  const value = selection?.toString().trim();
  if (old?.contains(document.activeElement)) return;
  old?.remove();
  if (!value || value.length > 400 || from !== to || text?.test || !text || dialog.open) return;
  const button = document.createElement("button");
  button.type = "button";
  button.id = "selection-help";
  button.className = "button selection-help";
  button.textContent = "Expliquer la sélection";
  button.addEventListener("pointerdown", event => event.preventDefault());
  button.addEventListener("click", () => {
    help(text, value, Number(from.dataset.passage));
    button.remove();
  });
  from.querySelector(".passage-tools")?.append(button);
});

function currentQuestion(form) {
  return form.dataset.test === "true" ? testItems[form.dataset.i].question :
    TEXTS.find(text => text.id === form.dataset.text).questions[form.dataset.i];
}

function readAnswer(form, question) {
  const values = new FormData(form);
  const choice = value => value == null ? null : Number(value);
  if (question.kind === "grid") return question.correct.map((_, i) => choice(values.get("announcement-" + i)));
  if (question.kind === "short") return values.get("answer")?.trim() ?? "";
  if (question.kind === "justify") return {choice: choice(values.get("answer")), quote: values.get("quote")?.trim() ?? ""};
  return choice(values.get("answer"));
}

function answerComplete(question, answer) {
  if (question.kind === "grid") return Array.isArray(answer) && question.correct.every((_, i) => answer[i] != null);
  if (question.kind === "short") return Boolean(answer);
  if (question.kind === "justify") return answer?.choice != null && Boolean(answer.quote);
  return answer != null;
}

document.addEventListener("input", event => {
  const form = event.target.closest("#answer-form");
  if (!form) return;
  const question = currentQuestion(form);
  const answer = readAnswer(form, question);
  const isTest = form.dataset.test === "true";
  const submitButton = form.querySelector(isTest ? '[data-action="next-test"]' : "[data-submit]");
  if (!submitButton) return;
  submitButton.disabled = !answerComplete(question, answer);
  if (isTest) {
    testAttempt().answers[form.dataset.i] = answer;
    save();
  }
});

document.addEventListener("submit", event => {
  const form = event.target;
  if (form.id === "help-form") {
    event.preventDefault();
    resolveHelp(TEXTS.find(text => text.id === form.dataset.text), new FormData(form).get("term").trim());
  }
  if (form.id !== "answer-form") return;
  event.preventDefault();
  if (form.dataset.test === "true") return;
  const question = currentQuestion(form);
  const value = readAnswer(form, question);
  if (!answerComplete(question, value)) return;
  progress.training[form.dataset.text].answers[form.dataset.i] = value;
  save();
  render();
  document.querySelector("#feedback")?.focus();
});

document.addEventListener("click", event => {
  const word = event.target.closest(".term");
  if (word) {
    if (word === definitionAnchor && definitionPinned) closeDefinition();
    else showDefinition(word, true);
    return;
  }
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action: task, text: id, p, term, i } = button.dataset;
  const index = Number(i);
  const text = TEXTS.find(item => item.id === id);
  switch (task) {
    case "help": return help(text);
    case "term": return termHelp(text, Number(p), Number(term));
    case "paragraph": return paragraphHelp(text, Number(p));
    case "review-text": return showDialog(text.title, exerciseDirections(text, false) + readingPassages(text, !text.test));
    case "size":
      progress.size = index;
      changeSize(index);
      save();
      dialogBody.querySelectorAll("[data-action='size']").forEach(option =>
        option.setAttribute("aria-pressed", String(option === button)));
      return;
    case "start-test":
      progress.subjectTests[testLevel] ??= {};
      progress.subjectTests[testLevel][testSubject.id] ??= { format: CURRENT_TEST_FORMAT, current: 0, answers: {}, finished: false };
      save();
      return go(testRoute("texte-test", testAttempt().current));
    case "next-test": {
      const attempt = testAttempt();
      if (!answerComplete(testItems[index].question, attempt.answers[index])) return;
      const next = index + 1;
      if (next === testItems.length) {
        attempt.finished = testItems.every(({question}, item) => answerComplete(question, attempt.answers[item]));
        save();
        return go(testRoute("test"));
      }
      attempt.current = Math.max(attempt.current, next);
      save();
      return go(testRoute(testItems[next].index === 0 ? "texte-test" : "evaluation", next));
    }
    case "next-practice": {
      const state = progress.training[id];
      if (index + 1 === text.questions.length) {
        state.finished = true;
        progress.done[id] = true;
        save();
        return go(practiceRoute("fiche/" + id));
      }
      state.index = Math.max(state.index, index + 1);
      save();
      return go(practiceRoute("questions/" + id + "/" + (index + 1)));
    }
    case "retry-practice":
      delete progress.training[id];
      save();
      return go(practiceRoute("lire/" + id));
    case "retry-test": return confirmAction(
      "Refaire ce test " + testLevel,
      "Tu retrouveras les mêmes textes et les mêmes questions. Ton bilan pour ce sujet sera remplacé.",
      "confirm-test"
    );
    case "confirm-test": {
      const format = testAttempt().format;
      progress.subjectTests[testLevel][testSubject.id] = { format, current: 0, answers: {}, finished: false };
      save();
      return go(testRoute("texte-test", 0));
    }
    case "clear-progress": return confirmAction("Effacer ma progression", "Les réponses et bilans enregistrés dans ce navigateur seront effacés.", "confirm-clear");
    case "confirm-clear":
      progress.training = {};
      progress.done = {};
      progress.subjectTests = {};
      save();
      return go("accueil");
    case "print": return window.print();
  }
});

render();
