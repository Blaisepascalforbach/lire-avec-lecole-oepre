"use strict";

const FORMATS = {
  grid: "Compare les annonces. Pour chaque annonce, indique si elle respecte le critère affiché.",
  viewpoints: "Lis les avis. Pour chaque affirmation, coche le nom de la personne qui exprime cette idée.",
  article: "Lis les questions et l’article. Pour chaque question, coche une seule réponse.",
  classic: "Selon la question, coche une réponse, relève une information ou justifie ton choix avec un extrait du texte."
};

function comparisonActivity(test, announcements, criteria, task) {
  const title = test ? "Trouver un atelier de français" : "Choisir une sortie en famille";
  const [situation, descriptions, evidence, selection] = task;
  const questions = criteria.map(([criterion, matches], index) => ({
    kind: "grid", skill: index % 4, prompt: criterion, options: ["Oui", "Non"], correct: matches,
    evidence: evidence[index], feedback: descriptions[index]
  }));
  questions.push({
    skill: 0, prompt: "Quelle annonce répond à tous les critères ?", options: announcements.map(([name]) => name),
    correct: selection, feedback: "Compare tes réponses pour les quatre critères. Une seule annonce répond à tous les besoins.",
    evidence: announcements[selection][1]
  });
  return {
    id: test ? "test-annonces" : "annonces", level: "B1", axis: test ? "langue" : "ecole",
    theme: "Vie quotidienne et services", type: "Comparaison d’annonces", title,
    intro: "Comparer quatre annonces et trouver celle qui correspond à une situation.",
    passages: announcements.map(([name, text, simple, terms]) => ({ name, text, simple, terms })),
    questions, instruction: FORMATS.grid, layout: "grid", situation, test
  };
}

const announcementsPractice = comparisonActivity(false, [
  ["Maison de quartier", "Dimanche de 15 h à 16 h. Atelier gratuit. Les enfants de 6 à 10 ans peuvent participer. Réservation avant samedi.", "Atelier gratuit le dimanche après-midi. Pour les 6–10 ans. Il faut réserver.", [["réservation", "Inscription faite à l’avance."]]],
  ["Médiathèque", "Samedi de 14 h à 15 h. Lecture en famille à partir de 7 ans. Entrée libre. La bibliothèque prête le matériel.", "Lecture le samedi à 14 h, à partir de 7 ans. Pas besoin de s’inscrire.", [["entrée libre", "Ici, on peut venir gratuitement et sans réservation."]]],
  ["Musée du quartier", "Samedi à 10 h. Visite gratuite pour les enfants à partir de 8 ans. Réservation conseillée.", "Visite samedi matin, à partir de 8 ans. Réserver est utile mais facultatif.", [["conseillée", "Recommandée."]]],
  ["Centre culturel", "Samedi de 15 h à 16 h. Spectacle tout public. Tarif de 5 € par personne. Achat des places sur place.", "Spectacle samedi après-midi, pour tous les âges. Chacun doit payer 5 €.", [["tout public", "Accessible aux personnes de tous âges."]]]
], [
  ["L’activité a lieu samedi.", [1, 0, 0, 0]],
  ["Elle commence l’après-midi.", [0, 0, 1, 0]],
  ["Un enfant de 7 ans peut participer.", [0, 0, 1, 0]],
  ["Elle est gratuite.", [0, 0, 0, 1]]
], [
  "Vous cherchez une activité gratuite à faire avec votre enfant de 7 ans. Vous êtes disponibles samedi après-midi.",
  ["La maison de quartier ouvre son atelier le dimanche.", "La visite du musée commence le matin.", "Le musée reçoit les enfants à partir de 8 ans.", "Le centre culturel demande 5 € par personne."],
  ["« Dimanche de 15 h à 16 h »", "« Samedi à 10 h »", "« à partir de 8 ans »", "« Tarif de 5 € par personne »"], 1
]);

const announcementsTest = comparisonActivity(true, [
  ["Maison des associations", "Atelier de conversation le mardi à 18 h. Participation gratuite. Un ordinateur est prêté sur place pour travailler aussi les messages de l’école. Inscription par téléphone.", "", []],
  ["Bibliothèque municipale", "Atelier gratuit le mercredi à 10 h. Apportez votre téléphone pour lire les documents. Au programme cette semaine : les courriers de l’école. Inscription à l’accueil.", "", []],
  ["Centre social", "Atelier du mardi à 18 h 30. Nous travaillons les messages de l’école sur les ordinateurs du centre. Tarif de 10 € la séance. Inscription au secrétariat.", "", []],
  ["Espace numérique", "Atelier gratuit le mardi à 19 h. Le centre prête des ordinateurs. La séance est consacrée aux achats sur Internet. Inscription par téléphone.", "", []]
], [
  ["L’atelier a lieu le mardi après 17 h.", [0, 1, 0, 0]],
  ["Il porte sur les écrits de l’école.", [0, 0, 0, 1]],
  ["Le matériel est disponible sur place.", [0, 1, 0, 0]],
  ["La participation est gratuite.", [0, 0, 1, 0]]
], [
  "Vous voulez apprendre à comprendre les messages de l’école sur un ordinateur. Vous êtes libre le mardi après 17 h. Vous n’avez pas d’ordinateur à apporter et vous cherchez un atelier gratuit.",
  ["La bibliothèque propose son atelier mercredi matin.", "L’espace numérique travaille les achats sur Internet.", "À la bibliothèque, il faut apporter son téléphone.", "L’atelier du centre social coûte 10 €."],
  ["« le mercredi à 10 h »", "« consacrée aux achats sur Internet »", "« Apportez votre téléphone »", "« Tarif de 10 € la séance »"], 0
]);

function viewpointsActivity(test, title, theme, passages, items) {
  return {
    id: test ? "test-avis" : "avis", level: "B2", axis: test ? "valeurs" : "ecole", type: "Avis de lecteurs",
    theme, title, intro: "Comparer des avis et retrouver qui défend chaque idée.",
    instruction: FORMATS.viewpoints, passages: passages.map(([name, text, simple, terms]) => ({ name, text, simple, terms })),
    questions: items.map(([skill, prompt, correct, evidence, feedback]) => ({
      skill, prompt, correct, evidence, feedback, kind: "viewpoint", paragraph: correct, options: passages.map(([name]) => name)
    })), test
  };
}

const viewpointsPractice = viewpointsActivity(false, "Des devoirs accompagnés au collège ?", "Éducation et autonomie", [
  ["Sonia", "La salle de travail devrait rester ouverte à tous. Si les places sont réservées aux élèves jugés en difficulté, certains y verront une étiquette et renonceront à venir. En revanche, je trouve normal qu’en cas d’affluence, la priorité aille à ceux qui n’ont pas d’endroit calme chez eux.", "Sonia souhaite que tous les élèves puissent venir. Si la salle est pleine, elle donne la priorité aux élèves qui ne peuvent pas travailler au calme chez eux.", [["une étiquette", "Un jugement qui colle à la personne."], ["en cas d’affluence", "Quand beaucoup de personnes viennent."]]],
  ["Malik", "Je préfère une séance courte juste après les cours, même si cela oblige à revoir les horaires de transport. Les élèves qui attendent longtemps le début d’un atelier finissent souvent par rentrer chez eux. Le succès dépend donc autant de l’horaire que du contenu proposé.", "Malik pense qu’il faut commencer dès la fin des cours. Si l’atelier commence trop tard, beaucoup d’élèves rentrent chez eux.", [["le succès dépend", "La réussite est liée à certaines conditions."]]],
  ["Élise", "Une salle surveillée est un début. Mais si l’adulte se contente de dire si la réponse est juste, l’élève ne saura pas forcément comment s’y prendre la fois suivante. Il faudrait lui demander d’expliquer sa méthode avant de lui proposer une autre piste.", "Élise veut qu’on demande à l’élève comment il a travaillé. Il pourra réutiliser sa méthode ou en essayer une autre.", [["se contente de", "Fait seulement cette chose."], ["une autre piste", "Une autre manière d’essayer."]]]
], [
  [0, "L’accès doit rester ouvert à tous les élèves.", 0, "La salle de travail devrait rester ouverte à tous.", "Sonia défend un accès ouvert et prévoit une priorité s’il manque de places."],
  [1, "Commencer trop tard peut réduire la participation.", 1, "Les élèves qui attendent longtemps le début d’un atelier finissent souvent par rentrer chez eux.", "Malik explique pourquoi l’horaire compte."],
  [2, "Un adulte présent ne suffit pas à rendre l’aide utile.", 2, "Une salle surveillée est un début.", "Élise précise ensuite ce que l’adulte doit faire pour aider l’élève à apprendre."],
  [3, "Le fonctionnement de l’aide doit permettre à l’élève de se débrouiller plus tard.", 2, "l’élève ne saura pas forcément comment s’y prendre la fois suivante", "On déduit que le but est de pouvoir réutiliser une méthode."]
]);

const viewpointsTest = viewpointsActivity(true, "Ouvrir la cour de l’école le samedi ?", "Vie de quartier et partage des espaces", [
  ["Nadia", "Je suis favorable à l’ouverture pour les familles, surtout dans un quartier où les espaces verts sont rares. Mais j’aimerais que la cour reste un lieu que l’on peut fréquenter sans inscription. Si chaque visite oblige à remplir un formulaire, les familles qui disposent de peu de temps risquent de ne jamais y mettre les pieds.", "", []],
  ["Paul", "On présente cette ouverture comme un moyen de créer des liens entre voisins. J’y crois, à condition d’imaginer des activités où l’on fait quelque chose ensemble. Des bancs et une grille ouverte ne suffisent pas : dans le parc voisin, des personnes se croisent tous les jours sans jamais se parler.", "", []],
  ["Inès", "Si l’ouverture s’accompagne de bruit jusqu’au soir, les habitants de la rue finiront par s’y opposer. Je soutiendrais un essai le samedi matin. Avant d’élargir les horaires, je demanderais aux voisins comme aux familles ce qu’ils ont observé sur place.", "", []]
], [
  [0, "L’accès doit rester possible sans démarche administrative.", 0, "sans inscription", "Nadia pense que l’inscription risque d’écarter certaines familles."],
  [1, "Se trouver au même endroit ne veut pas forcément dire qu’on crée des liens.", 1, "des personnes se croisent tous les jours sans jamais se parler", "Paul appuie son argument sur l’exemple du parc voisin."],
  [2, "Une ouverture limitée dans un premier temps serait acceptable.", 2, "Je soutiendrais un essai le samedi matin.", "Inès soutient une ouverture sous certaines conditions."],
  [3, "L’expérience des personnes sur place devrait guider l’évolution du projet.", 2, "je demanderais aux voisins comme aux familles ce qu’ils ont observé sur place", "On déduit que les observations des différents usagers compteraient dans la décision."]
]);

function articleVersion(id, title, passages, replacements) {
  const original = TEXTS.find(text => text.id === id);
  return {
    ...original, id: "delf-" + id, title, type: "Article", instruction: FORMATS.article,
    passages: passages ? passages.map(text => ({text, terms: []})) : original.passages,
    questions: original.questions.map((question, index) => ({...question, ...replacements[index]}))
  };
}

const b1ArticleOne = articleVersion("absence", "Pourquoi prévenir le collège en cas d’absence ?", [
  "Dans le journal de son quartier, Lina présente le travail de la vie scolaire. Quand un élève ne peut pas venir au collège, sa famille prévient le matin même avant 9 h. Les parents peuvent appeler ou envoyer un message depuis leur espace en ligne. L’équipe leur demande de donner le nom de l’élève, sa classe et la durée prévue de l’absence, si elle est connue.",
  "La vie scolaire rappelle que les parents doivent prévenir à nouveau si l’enfant ne revient pas le jour prévu. Ce nouveau message permet de comprendre pourquoi son absence se prolonge. Quand il revient, l’élève peut demander les exercices à un camarade ou les retrouver dans le cahier de textes en ligne.",
  "Certains parents ont parfois oublié leur mot de passe. Ils peuvent demander de l’aide à l’accueil le mercredi matin. La vie scolaire tient à préciser que les familles peuvent toujours utiliser le téléphone pour signaler une absence."
], {
  0: {evidence: "le matin même avant 9 h"},
  1: {prompt: "Quel est le sujet principal de l’article ?", evidence: "Quand un élève ne peut pas venir au collège"},
  2: {prompt: "Si le retour est reporté, la famille doit contacter à nouveau le collège.", options:["Vrai","Faux"], correct:0, evidence:"les parents doivent prévenir à nouveau si l’enfant ne revient pas le jour prévu", feedback:"Le deuxième paragraphe explique pourquoi il faut signaler la prolongation de l’absence."},
  3: {evidence: "les familles peuvent toujours utiliser le téléphone"}
});
b1ArticleOne.questions = [1,0,2,3].map(index => b1ArticleOne.questions[index]);

const b1ArticleTwo = articleVersion("bibliotheque", "La bibliothèque accompagne les familles", [
  "Depuis la rentrée, la bibliothèque du quartier propose un nouveau service. Le samedi entre 10 h et 12 h, une personne peut aider les parents à chercher un livre, lire un courrier de l’école ou utiliser un ordinateur. L’aide est gratuite et ouverte à toutes les familles du quartier.",
  "La bibliothécaire explique que l’on peut venir sans rendez-vous pour chercher un livre. Pour obtenir de l’aide sur l’ordinateur, il faut réserver un créneau, car la bibliothèque ne dispose que de deux postes. Les familles peuvent téléphoner ou réserver directement à l’accueil du mardi au vendredi.",
  "Pour comprendre un document scolaire, les parents doivent apporter le courrier avec eux. Ils peuvent demander à parler dans un espace calme. Dans la salle voisine, les enfants ont accès à des albums pendant l’échange."
], {
  0: {prompt: "L’article présente…"},
  1: {evidence: "Le samedi entre 10 h et 12 h"},
  2: {prompt: "Pour obtenir de l’aide sur l’ordinateur, on peut venir sans réserver.", options:["Vrai","Faux"], correct:1, evidence:"Pour obtenir de l’aide sur l’ordinateur, il faut réserver un créneau", feedback:"La réservation est demandée pour l’ordinateur. Pour chercher un livre, il n’y a pas besoin de rendez-vous."},
  3: {evidence:"les parents doivent apporter le courrier avec eux"}
});

const b2ArticleOne = articleVersion("representants", "À quelle heure se parler ?", null, {});
b2ArticleOne.questions = [0,2,1,3].map(index => b2ArticleOne.questions[index]);
const b2ArticleTwo = articleVersion("expo", "Une exposition et plusieurs regards", null, {});

function classicPractice(id, questions) {
  const original = TEXTS.find(text => text.id === id);
  return {
    ...original, id: original.id + "-format-mixte",
    type: "Réponses courtes et citations", intro: original.intro,
    instruction: FORMATS.classic, questions
  };
}

const b1ClassicBase = TEXTS.find(text => text.id === "solidarite");
const b1Classic = classicPractice("solidarite", [
  b1ClassicBase.questions[0],
  {...b1ClassicBase.questions[1], kind: "short", expected: "10 h 30", accepted: ["10 h 30", "10:30", "À 10 h 30", "À 10:30", "Dix heures trente", "À dix heures trente", "Dix heures et demie", "À dix heures et demie"], options: undefined},
  {...b1ClassicBase.questions[2], kind: "justify", prompt: "Seules les familles qui ont apporté du matériel peuvent choisir des objets.", options: ["Vrai","Faux"], correct: 1, quote: "même si elle n’a rien apporté"},
  b1ClassicBase.questions[3]
]);

const b2ClassicBase = TEXTS.find(text => text.id === "portail");
const b2Classic = classicPractice("portail", [
  b2ClassicBase.questions[0], b2ClassicBase.questions[1],
  {...b2ClassicBase.questions[2], kind: "justify", prompt: "Pour l’auteur, conserver le papier pour certains messages suffit à rendre l’information plus accessible.", options: ["Vrai", "Faux"], correct: 1, quote: "à condition toutefois de repenser les messages eux-mêmes"},
  {...b2ClassicBase.questions[3], kind: "short", prompt: "Dans l’exemple du dernier paragraphe, quelle information est difficile à trouver ?", options: undefined, expected: "Une date.", accepted: ["date", "la date", "une date", "la date cachée", "une date cachée dans un long paragraphe"], evidence: "Une date cachée dans un long paragraphe reste difficile à trouver", feedback: "L’exemple montre que la rédaction compte autant que le choix du support.", skill: 1}
]);

const LEGACY_TEST_TEXTS = TEXTS.filter(text => text.test);
const DELF_TEST_TEXTS = [announcementsTest, b1ArticleOne, b1ArticleTwo, b2ArticleOne, b2ArticleTwo, viewpointsTest];
TEXTS.push(announcementsPractice, viewpointsPractice, b1Classic, b2Classic, ...DELF_TEST_TEXTS);
