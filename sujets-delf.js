"use strict";

const articleB1 = (id, theme, title, passages, questions) =>
  examArticle(id, "B1", "langue", theme, title, passages, questions);
const articleB2 = (id, theme, title, passages, questions) =>
  examArticle(id, "B2", "valeurs", theme, title, passages, questions);

function chooseAnnouncement(id, theme, title, situation, announcements, criteria, selection) {
  return {
    ...comparisonActivity(true, announcements.map(([name, text]) => [name, text, "", []]),
      criteria.map(([label, choices]) => [label, choices]),
      [situation, criteria.map(row => row[2]), criteria.map(row => row[3]), selection]),
    id, theme, title
  };
}

function compareOpinions(id, title, theme, opinions, questions) {
  return {
    ...viewpointsActivity(true, title, theme, opinions.map(([name, text]) => [name, text, "", []]), questions),
    id
  };
}

const MUSEUM_B1 = chooseAnnouncement("sujet-musees", "Sorties et culture", "Un musée à visiter en famille",
  "Vous cherchez une visite guidée le samedi après 14 h. Votre enfant de 8 ans doit pouvoir participer. Vous voulez payer au maximum 18 € pour un adulte et un enfant. Sans voiture, vous avez besoin d’un arrêt de bus à cinq minutes de marche au plus.", [
    ["Maison des découvertes", "Visite guidée le samedi à 16 h. Pour les enfants dès 10 ans. Forfait famille à 15 €. Bus à deux minutes de l’entrée."],
    ["Musée des sons", "Visite guidée le dimanche à 15 h, dès 7 ans. Forfait un adulte et un enfant à 14 €. Arrêt des Écoles juste en face."],
    ["Atelier des images", "Visite guidée le samedi à 16 h 30, dès 7 ans. Forfait un adulte et un enfant à 22 €. Arrêt le plus proche à douze minutes à pied."],
    ["Musée des cartes", "Visite guidée le samedi à 15 h, dès 6 ans. Forfait un adulte et un enfant à 16 €. Arrêt Atlas à quatre minutes à pied."]
  ], [
    ["La visite est guidée, le samedi après 14 h.", [0,1,0,0], "La visite du musée des sons se déroule un autre jour.", "le dimanche à 15 h"],
    ["Un enfant de 8 ans peut participer.", [1,0,0,0], "La Maison des découvertes reçoit les enfants à partir de 10 ans.", "dès 10 ans"],
    ["La visite coûte au maximum 18 € pour les deux.", [0,0,1,0], "Le forfait de l’Atelier des images dépasse le budget.", "à 22 €"],
    ["Il y a un arrêt de bus à cinq minutes de marche au plus.", [0,0,1,0], "L’arrêt de l’Atelier des images est trop éloigné.", "à douze minutes à pied"]
  ], 3);

const READING_B1 = articleB1("livres-parc", "Loisirs et accès à la lecture", "Des livres dans le parc",
  [
    "Depuis le mois de juin, la médiathèque de Clairval installe chaque mercredi une collection de livres sous un grand arbre du parc municipal. Les personnes qui se promènent peuvent s’asseoir, lire un moment ou écouter une histoire. L’équipe a choisi ce lieu parce qu’il accueille des familles qui n’entrent pas souvent à la médiathèque.",
    "L’activité se déroule de 15 h à 17 h et reste gratuite. Pour lire sur place, aucune inscription n’est nécessaire. Une carte est demandée seulement si l’on veut emporter un livre. Il est possible de la faire préparer à la médiathèque avant la prochaine séance.",
    "En cas de pluie, la séance a lieu dans la petite salle près du terrain de sport. Les bénévoles fixent une affiche à l’entrée du parc, de manière à prévenir les personnes qui connaissent seulement le lieu habituel."
  ], [
    [1,"L’article présente principalement…",["un nouvel espace de lecture en plein air.","une compétition organisée près d’un parc.","un changement des horaires de tous les services."],0,0,"une collection de livres sous un grand arbre","La première partie présente le service et le public auquel il s’adresse."],
    [0,"À quelle heure se termine la séance ?",["À 15 h.","À 17 h.","À 18 h."],1,1,"de 15 h à 17 h","17 h est l’heure de fin."],
    [2,"La carte est demandée seulement pour lire dans le parc.",["Vrai","Faux"],1,1,"seulement si l’on veut emporter un livre","La carte sert pour l’emprunt. La lecture sur place est libre."],
    [3,"Où regarder pour connaître le lieu de la séance quand il pleut ?",["À l’arrêt de bus.","Dans le catalogue de livres.","Sur l’affiche à l’entrée du parc."],2,2,"une affiche à l’entrée du parc","L’affiche indique le changement de lieu."]
  ]);

const COOK_B1 = articleB1("repas-partage", "Alimentation et solidarité", "Des repas préparés avec les habitants", [
  "Le centre social des Moulins a ouvert sa cuisine à des habitants qui souhaitent apprendre des recettes simples. Tous les jeudis, un petit groupe prépare un plat pour le déjeuner. Chacun a une tâche. Une personne lave les légumes, une autre lit la recette et une troisième s’occupe de la cuisson.",
  "La première partie de la matinée est consacrée aux achats. Le groupe se retrouve à 9 h devant le marché et choisit, avec un budget commun, des produits de saison. Les légumes qui ne sont pas utilisés le jour même vont au réfrigérateur et servent à préparer le repas de la semaine suivante.",
  "Le déjeuner a lieu à midi au centre social. Les personnes qui n’ont pas participé à la préparation peuvent aussi venir manger. Pour que l’équipe prévoie assez de portions, elles doivent laisser leur nom au centre la veille."
], [
  [1,"Quel projet découvre-t-on dans l’article ?",["Un service de livraison de repas.","Un groupe qui cuisine et partage un déjeuner.","Un marché réservé aux professionnels."],1,0,"un petit groupe prépare un plat pour le déjeuner","Le centre invite les habitants à apprendre et à cuisiner ensemble."],
  [0,"Où le groupe se retrouve-t-il pour faire les achats ?",["Devant le marché.","Dans la salle à manger.","À l’entrée d’un jardin."],0,1,"devant le marché","C’est le lieu du premier rendez-vous."],
  [2,"Les légumes restants sont utilisés la semaine suivante.",["Vrai","Faux"],0,1,"servent à préparer le repas de la semaine suivante","Les légumes sont conservés au réfrigérateur pour un autre déjeuner."],
  [3,"Que faire pour déjeuner sans préparer le repas ?",["Apporter un plat.","Téléphoner après midi le jeudi.","Donner son nom au centre la veille."],2,2,"laisser leur nom au centre la veille","L’inscription permet de prévoir le nombre de portions."]
]);

const SPORTS_B1 = chooseAnnouncement("sujet-sport", "Loisirs et santé", "Choisir une activité sportive",
  "Votre fille de 11 ans débute en sport. Vous cherchez une séance le mercredi après 15 h, accessible à son âge, avec prêt du matériel. Le prix d’une séance doit être de 9 € maximum.", [
    ["Tennis du Parc", "Mercredi à 16 h, découverte dès 9 ans. Séance à 7 €. Chaque participant apporte sa raquette."],
    ["Basket du Canal", "Samedi à 16 h, initiation dès 10 ans. Ballons fournis, séance à 11 €."],
    ["Badminton des Halles", "Mercredi à 15 h 30, initiation dès 10 ans. Raquettes prêtées sur place. Séance à 8 €."],
    ["Escalade du Fort", "Mercredi à 16 h, groupe débutant à partir de 12 ans. Chaussons prêtés. Séance à 9 €."]
  ], [
    ["La séance est le mercredi après 15 h.", [0,1,0,0], "Le basket est proposé le samedi.", "Samedi à 16 h"],
    ["Une débutante de 11 ans peut participer.", [0,0,0,1], "Le groupe d’escalade commence à 12 ans.", "à partir de 12 ans"],
    ["Le matériel est prêté ou fourni.", [1,0,0,0], "Au tennis, chacun apporte sa raquette.", "apporte sa raquette"],
    ["La séance coûte 9 € au maximum.", [0,1,0,0], "La séance de basket dépasse 9 €.", "séance à 11 €"]
  ], 2);

const WALK_B1 = articleB1("ecole-a-pied", "Transports et vie scolaire", "Aller à l’école en marchant ensemble", [
  "À Belle-Rive, des enfants viennent à l’école à pied avec un groupe accompagné par des adultes. Le groupe suit toujours le même itinéraire et s’arrête à trois endroits. Les familles peuvent rejoindre le trajet à l’arrêt le plus proche de chez elles.",
  "Le premier départ se fait à 8 h 05 devant la pharmacie. Le groupe est à l’école quinze minutes plus tard. Il a d’abord circulé seulement le vendredi. En voyant que les familles étaient nombreuses à le demander, l’association a ajouté le mardi. Elle cherche maintenant des volontaires pour assurer un autre jour.",
  "Les parents qui souhaitent inscrire un enfant indiquent l’arrêt choisi à l’école. Quand l’enfant ne vient pas un jour, ils préviennent l’adulte responsable avant le départ. Ainsi, le groupe n’attend pas un enfant qui reste chez lui."
], [
  [1,"Quel service l’article présente-t-il ?",["Un transport en bus après la classe.","Une sortie sportive un vendredi par mois.","Un trajet à pied vers l’école avec des adultes."],2,0,"un groupe accompagné par des adultes","Le trajet régulier à pied est l’objet de l’article."],
  [0,"D’où part le groupe à 8 h 05 ?",["De la pharmacie.","De la mairie.","Du portail de l’école."],0,1,"devant la pharmacie","Le lieu est donné avec l’heure du premier départ."],
  [2,"Le mardi a été ajouté à la demande de familles.",["Vrai","Faux"],0,1,"les familles étaient nombreuses à le demander","La demande a conduit à proposer un deuxième jour."],
  [3,"Que faut-il faire si l’enfant ne vient pas ?",["Changer l’arrêt pour la semaine suivante.","Prévenir l’adulte responsable avant le départ.","Attendre la fin du trajet pour téléphoner."],1,2,"préviennent l’adulte responsable avant le départ","Cela évite d’attendre au prochain arrêt."]
]);

const TRAIN_B1 = articleB1("trajets-train", "Transports et accès à la ville", "Le retour du train du soir", [
  "Le dernier train qui reliait Merlac à son chef-lieu partait à 18 h 10. Les habitants qui terminaient leur journée plus tard devaient trouver un autre moyen de rentrer. Depuis février, un départ à 20 h 15 est proposé du lundi au vendredi. Les responsables regarderont le nombre de voyageurs avant de décider si l’horaire sera gardé.",
  "Au départ, la commune souhaitait aussi un train le samedi. Le groupe de voyageurs a proposé d’essayer d’abord les soirs de semaine, car ce sont les jours où les travailleurs et les élèves avaient signalé le plus de difficultés. Une nouvelle enquête sera organisée au printemps pour connaître les besoins du week-end.",
  "Pour utiliser le nouveau train, le billet reste le même que pour les autres horaires. La petite gare de Merlac ferme son guichet à 18 h. Après cette heure, les voyageurs peuvent acheter leur billet à la borne installée sur le quai."
], [
  [1,"Quel est le sujet principal de l’article ?",["L’ouverture d’une nouvelle gare.","L’essai d’un départ plus tard en semaine.","L’augmentation du prix des billets."],1,0,"un départ à 20 h 15 est proposé","L’article présente le changement d’horaire et les raisons de l’essai."],
  [0,"À quelle heure part le nouveau train ?",["À 18 h.","À 18 h 10.","À 20 h 15."],2,0,"un départ à 20 h 15","18 h 10 était l’heure de l’ancien dernier train."],
  [2,"L’essai a commencé en semaine parce que les difficultés y étaient plus importantes.",["Vrai","Faux"],0,1,"les jours où les travailleurs et les élèves avaient signalé le plus de difficultés","Le groupe a choisi les jours les plus demandés."],
  [3,"Comment acheter son billet après la fermeture du guichet ?",["À la borne du quai.","Auprès du conducteur.","Au bureau de la commune."],0,2,"à la borne installée sur le quai","La borne reste utilisable quand le guichet ferme."]
]);

const DIGITAL_B1 = chooseAnnouncement("sujet-ateliers-numeriques", "Numérique et services", "Trouver un atelier pour utiliser son téléphone",
  "Vous êtes disponible le jeudi matin et vous débutez. Vous cherchez un atelier gratuit pour apprendre à envoyer une photo depuis votre téléphone. Vous souhaitez pouvoir venir sans réserver.", [
    ["Maison du Centre", "Jeudi à 17 h. Envoyer des photos avec son téléphone, débutants bienvenus. Sans réservation. Participation de 5 €."],
    ["Relais des Lilas", "Jeudi à 10 h. Atelier gratuit. Les débutants apprennent à envoyer des photos. Accès sans inscription."],
    ["Point numérique", "Jeudi à 10 h. Envoi de photos pour débutants. Atelier gratuit sur réservation par téléphone."],
    ["Salle des Pins", "Jeudi à 10 h. Atelier gratuit sans inscription pour débuter. Au programme, préparer un trajet en bus avec son téléphone."]
  ], [
    ["L’atelier a lieu le jeudi matin.", [1,0,0,0], "L’atelier de la Maison du Centre commence à 17 h.", "Jeudi à 17 h"],
    ["Les débutants peuvent apprendre à envoyer une photo.", [0,0,0,1], "La Salle des Pins travaille la recherche d’un trajet.", "préparer un trajet en bus"],
    ["L’atelier est gratuit.", [1,0,0,0], "La Maison du Centre demande une participation.", "Participation de 5 €"],
    ["La réservation est facultative.", [0,0,1,0], "Le Point numérique demande de réserver.", "sur réservation par téléphone"]
  ], 1);

const TOYS_B1 = articleB1("jouets-a-reparer", "Consommation et entraide", "Une seconde vie pour les jouets", [
  "Un groupe de bénévoles répare des jouets dans un local près de l’école de la Prairie. Chaque premier samedi du mois, les enfants et leurs parents peuvent y apporter un objet abîmé. Pendant la réparation, les bénévoles expliquent ce qu’ils font et montrent les outils utilisés.",
  "L’atelier est ouvert de 10 h à midi. Les visiteurs peuvent récupérer leur jouet sur place quand la réparation est simple. S’il manque une pièce, le jouet reste au local et l’équipe contacte la famille plus tard. Les personnes dont le jouet fonctionne encore peuvent le déposer dans une caisse à l’entrée pour qu’une autre famille en profite.",
  "Pour faciliter l’accueil, le groupe demande aux enfants de venir avec un adulte. Il est possible de présenter un seul objet par enfant lorsque beaucoup de familles attendent."
], [
  [1,"À quoi sert principalement ce lieu ?",["À apprendre à réparer des jouets et à les réutiliser.","À vendre des outils aux parents.","À réserver des places pour un spectacle."],0,0,"répare des jouets","Le projet associe la réparation et la transmission de gestes simples."],
  [0,"À quelle heure l’atelier ouvre-t-il ?",["À 9 h.","À 10 h.","À midi."],1,1,"ouvert de 10 h à midi","Midi est l’heure de fermeture."],
  [2,"On peut déposer un jouet encore en bon état pour le donner.",["Vrai","Faux"],0,1,"peuvent le déposer dans une caisse à l’entrée","Une autre famille pourra utiliser le jouet."],
  [3,"Que demande l’équipe aux enfants ?",["De venir avec un adulte.","De terminer la réparation seuls.","D’apporter les outils de la maison."],0,2,"venir avec un adulte","C’est une condition d’accueil."]
]);

const MARKET_B1 = articleB1("marche-soir", "Alimentation et vie locale", "Le marché ouvre aussi le vendredi soir", [
  "Les commerçants du marché de la place Verte ouvrent habituellement le samedi matin. Cet été, six d’entre eux tiennent aussi un stand le vendredi en fin de journée. La commune veut proposer des produits frais aux personnes qui travaillent le samedi. Elle a aussi prévu des tables pour que les habitants puissent manger ensemble sur la place.",
  "Les stands ouvrent à 17 h. À 19 h 30, les commerçants commencent à ranger. En raison des travaux sur la place, seuls les piétons peuvent entrer. Les personnes qui viennent à vélo trouvent des places pour attacher leur vélo à l’entrée de la rue du Moulin.",
  "Une association propose de venir chercher des légumes pour les personnes qui se déplacent difficilement. Pour bénéficier de cette aide, il faut téléphoner jeudi avant 18 h et donner son adresse. Les bénévoles apportent les achats le vendredi en début de soirée."
], [
  [1,"Pourquoi le marché ouvre-t-il aussi le vendredi ?",["Pour déplacer le marché dans une autre rue.","Pour offrir un autre horaire aux personnes occupées le samedi.","Pour ne vendre que des repas sur place."],1,0,"aux personnes qui travaillent le samedi","Le vendredi ajoute un créneau accessible à ce public."],
  [0,"À quelle heure les stands ouvrent-ils le vendredi ?",["À 17 h.","À 18 h.","À 19 h 30."],0,1,"Les stands ouvrent à 17 h","L’heure de rangement est 19 h 30."],
  [2,"Pendant les travaux, il est possible d’entrer sur la place en voiture.",["Vrai","Faux"],1,1,"seuls les piétons peuvent entrer","Les travaux modifient l’accès à la place."],
  [3,"Quand appeler pour demander de l’aide pour ses achats ?",["Vendredi à la fermeture.","Jeudi avant 18 h.","Samedi au matin."],1,2,"téléphoner jeudi avant 18 h","Ce délai laisse le temps aux bénévoles de préparer leurs visites."]
]);

const LEARN_B1 = chooseAnnouncement("sujet-cours", "Apprentissage et emploi", "Un cours de français après le travail",
  "Vous cherchez un cours le mardi après 18 h pour apprendre à lire des offres d’emploi. Le prix doit être limité à 10 € la séance. Vous avez besoin d’un support imprimé à emporter.", [
    ["Le Coin des mots", "Mardi à 19 h. Découvrir les mots du logement. Séance à 7 €. Fiches imprimées à emporter."],
    ["Pôle du quartier", "Mercredi à 18 h 30. Lire des offres d’emploi. Séance à 12 €. Fiches imprimées fournies."],
    ["Paroles et projets", "Mardi à 18 h 30. Lire des offres d’emploi et repérer les horaires de travail. Séance à 9 €. Une fiche imprimée est remise à chacun."],
    ["Atelier des Érables", "Mardi à 19 h. Lire et comprendre une offre d’emploi. Séance à 8 €. Exercices envoyés uniquement par courriel."]
  ], [
    ["Le cours commence le mardi après 18 h.", [0,1,0,0], "Le Pôle du quartier propose son cours le mercredi.", "Mercredi à 18 h 30"],
    ["On apprend à lire des offres d’emploi.", [1,0,0,0], "Le Coin des mots porte sur le logement.", "les mots du logement"],
    ["La séance coûte 10 € au maximum.", [0,1,0,0], "Le prix du Pôle du quartier est de 12 €.", "Séance à 12 €"],
    ["On peut repartir avec un support imprimé.", [0,0,0,1], "L’Atelier des Érables remet les exercices par courriel.", "uniquement par courriel"]
  ], 2);

const GARDEN_B1 = articleB1("jardin-des-habitants", "Environnement et vie de quartier", "Le jardin change avec les saisons", [
  "Près des immeubles de la rue du Stade, un terrain vide est devenu un jardin ouvert aux habitants. Au printemps, les bénévoles plantent des tomates, des radis et des herbes. Les enfants de l’école viennent observer les insectes une fois par mois avec leur classe.",
  "Le jardin est ouvert au public le mercredi de 16 h à 18 h. Les personnes sans expérience peuvent demander conseil au groupe chargé de l’entretien. Les graines viennent des habitants. Une petite boîte à l’entrée permet de déposer un sachet et d’en prendre un autre. Elle reste fermée quand il pleut pour que les graines restent sèches.",
  "À la fin de l’été, une rencontre permet de partager les récoltes. Les personnes qui veulent tenir une table doivent s’inscrire à la maison de quartier. Les simples visiteurs peuvent venir directement."
], [
  [1,"Que présente cet article ?",["Les cours de sport de l’école.","Une vente de terrains près des immeubles.","Un jardin que les habitants entretiennent et utilisent ensemble."],2,0,"un jardin ouvert aux habitants","Les activités et les règles décrites concernent ce jardin."],
  [0,"Quel jour le jardin est-il ouvert au public ?",["Le mercredi.","Le vendredi.","Le dimanche."],0,1,"le mercredi de 16 h à 18 h","C’est le créneau d’ouverture indiqué."],
  [2,"La boîte à graines reste ouverte les jours de pluie.",["Vrai","Faux"],1,1,"Elle reste fermée quand il pleut","La fermeture protège les graines de l’humidité."],
  [3,"Que faire pour tenir une table lors du partage des récoltes ?",["Apporter une boîte de graines la veille.","S’inscrire à la maison de quartier.","Se rendre à l’école avec sa récolte."],1,2,"s’inscrire à la maison de quartier","L’inscription concerne les exposants. Les visiteurs entrent librement."]
]);

const FAIR_B1 = articleB1("fete-associations", "Loisirs et participation", "Des associations présentent leurs activités", [
  "Dimanche dernier, la ville a réuni les associations dans le gymnase des Sources. Les visiteurs ont pu découvrir des activités de sport, de couture et de musique. À la différence d’une inscription habituelle, la rencontre permettait de parler avec les animateurs et d’essayer certaines activités avant de prendre une décision.",
  "Les essais de musique ont eu lieu le matin. L’après-midi, le gymnase a accueilli les démonstrations de sport. Pour faciliter la visite des familles, une salle de jeux pour les plus jeunes a été ouverte à partir de 14 h. Un adulte devait toutefois rester avec chaque enfant.",
  "Pour les personnes qui ont manqué la rencontre, une liste des activités est disponible en mairie. Les inscriptions se font directement auprès des associations. Certaines proposent une première séance gratuite pendant le mois de septembre."
], [
  [1,"À quoi servait cette rencontre ?",["À choisir le nom du gymnase.","À découvrir des associations et à essayer des activités.","À réserver une salle de jeux pour l’année."],1,0,"essayer certaines activités avant de prendre une décision","L’événement aide à découvrir une activité avant de s’inscrire."],
  [0,"Quand ont eu lieu les démonstrations de sport ?",["Le matin.","À midi.","L’après-midi."],2,1,"L’après-midi, le gymnase a accueilli les démonstrations de sport","Les essais du matin concernaient la musique."],
  [2,"Les parents pouvaient laisser leur enfant seul dans la salle de jeux.",["Vrai","Faux"],1,1,"Un adulte devait toutefois rester avec chaque enfant","Cette condition s’appliquait à la salle de jeux."],
  [3,"À qui faut-il s’adresser pour s’inscrire ?",["Aux associations.","Au responsable du gymnase.","Aux animateurs de la salle de jeux."],0,2,"directement auprès des associations","La mairie fournit la liste. Les associations reçoivent les inscriptions."]
]);

const REPAIR_B2 = articleB2("reparer-voisins", "Consommation et solidarité", "Réparer un appareil, apprendre un geste", [
  "Une association a ouvert un atelier de réparation dans une ancienne boutique. Les habitants viennent avec un appareil en panne et cherchent la cause du problème avec un bénévole. La présidente présente le lieu comme un endroit où l’on apprend. Certains visiteurs espèrent surtout repartir au plus vite avec un appareil qui fonctionne. Cette différence d’attente se voit les jours où la file s’allonge.",
  "L’atelier a longtemps compté ses réussites en additionnant les appareils remis en service. Ce chiffre donne une idée du matériel sauvé, mais ignore ce qui se passe lorsqu’une réparation échoue. Une visiteuse est par exemple repartie avec son grille-pain toujours en panne. Elle a néanmoins appris à reconnaître une pièce usée et à préparer une demande précise à un réparateur.",
  "Pour mieux rendre compte de ce travail, l’association voudrait aussi demander aux visiteurs ce qu’ils seraient capables de refaire chez eux. Le responsable technique approuve, à condition que l’équipe explique toujours quels gestes exigent un professionnel. Il estime qu’un visiteur peut gagner en autonomie en sachant mieux quand solliciter de l’aide."
], [
  [0,"Sur quoi la présidente et certains visiteurs mettent-ils respectivement l’accent ?",["Sur l’apprentissage d’un geste et sur une réparation rapide.","Sur la vente de pièces et sur le prix des appareils neufs.","Sur les horaires et sur le recrutement de bénévoles."],0,0,"un endroit où l’on apprend","Des visiteurs cherchent surtout un résultat immédiat."],
  [1,"À quoi sert l’exemple du grille-pain ?",["À montrer que le lieu attire surtout des réparateurs professionnels.","À montrer qu’une visite peut être utile même quand l’appareil reste en panne.","À prouver qu’il faut remplacer tous les appareils anciens."],1,1,"Elle a néanmoins appris à reconnaître une pièce usée","L’exemple montre ce que le chiffre des réparations réussies ne mesure pas."],
  [2,"À quelle condition le responsable approuve-t-il le nouveau suivi ?",["Si chaque visiteur réussit à changer une pièce.","Si l’équipe cesse de donner des conseils.","Si l’équipe rappelle les limites de ce que chacun peut faire seul."],2,2,"quels gestes exigent un professionnel","Le responsable demande d’expliciter les cas qui nécessitent un professionnel."],
  [3,"Quel résultat entrerait dans la conception de l’autonomie défendue à la fin ?",["Savoir expliquer la panne et choisir de demander de l’aide.","Refuser d’utiliser les services d’un réparateur.","Rapporter un appareil neuf la prochaine fois."],0,2,"en sachant mieux quand solliciter de l’aide","L’autonomie peut inclure une décision éclairée de faire appel à quelqu’un."]
]);

const MEETINGS_B2 = articleB2("rencontres-parents", "Langues et participation des familles", "Qu’est-ce qui aide les familles à prendre la parole ?", [
  "Une équipe scolaire a proposé deux horaires pour ses réunions, avec une personne disponible pour reformuler les informations difficiles. La principale adjointe s’attendait à ce que ces aménagements élargissent la participation. Une représentante des parents constate que certaines familles viennent effectivement plus facilement, mais remarque que les questions restent souvent concentrées à la fin, auprès de quelques personnes.",
  "L’équipe a d’abord envisagé d’allonger les réunions. Des parents ont proposé de consacrer les dix premières minutes à une question concrète en petits groupes. Lors d’un essai, le simple fait de discuter d’un exemple d’emploi du temps a conduit plusieurs personnes à signaler une information peu claire. En réunion plénière, les mêmes personnes avaient jusque-là surtout écouté.",
  "La représentante souligne toutefois que certains parents apprécient de poser une question en privé, en particulier si elle concerne leur enfant. Elle souhaite donc garder un temps individuel. Pour elle, le bon indicateur sera la possibilité de trouver une réponse par plusieurs voies, y compris le lendemain, quand une difficulté apparaît en relisant un document."
], [
  [0,"Quelle différence ressort entre l’attente de l’équipe et l’observation des parents ?",["L’équipe redoute une hausse des inscriptions et les parents souhaitent changer les heures.","L’équipe espère élargir la participation et la représentante distingue la présence de la prise de parole.","L’équipe veut supprimer les réunions et les parents demandent de les rendre obligatoires."],1,0,"les questions restent souvent concentrées à la fin","Venir plus facilement et prendre la parole sont deux résultats différents."],
  [1,"Qu’illustre l’exemple de l’emploi du temps ?",["La nécessité de remplacer tous les documents scolaires.","Le rôle des réunions pour fixer les horaires de cours.","L’effet d’une tâche concrète en petit groupe sur l’expression des difficultés."],2,1,"a conduit plusieurs personnes à signaler une information peu claire","Le point de départ concret aide à faire émerger une question."],
  [2,"Pourquoi garder un temps individuel ?",["Certaines questions se prêtent davantage à un échange privé.","Les petits groupes empêchent les familles de parler de leur enfant.","Les parents présents n’ont plus besoin de réunion."],0,2,"certains parents apprécient de poser une question en privé","Le temps individuel répond à un besoin complémentaire."],
  [3,"Quel indice confirmerait la réussite selon la représentante ?",["La réunion dure plus longtemps qu’avant.","Une famille peut obtenir une réponse après avoir relu le document chez elle.","Toutes les questions sont obligatoirement posées en début de réunion."],1,2,"y compris le lendemain, quand une difficulté apparaît","L’accès à une réponse compte aussi après la rencontre."]
]);

const VOLUNTEER_B2 = compareOpinions("sujet-benevolat", "Comment commencer à faire du bénévolat ?", "Engagement associatif", [
  ["Sara", "J’ai commencé en donnant une heure lors d’une collecte. Je ne savais pas si mon emploi du temps me permettrait de revenir. Si l’association m’avait demandé un engagement pour l’année dès le premier jour, j’aurais probablement renoncé. Maintenant, j’aide deux fois par mois, parce que j’ai pu découvrir le travail progressivement."],
  ["Idriss", "L’association que je connais fait surtout appel à des volontaires quand un événement approche. Cela permet de trouver du monde vite, mais l’équipe qui assure le suivi est toujours la même. À mes yeux, le fonctionnement serait plus solide si chacun pouvait choisir une tâche régulière, même modeste."],
  ["Marion", "Pendant mon premier mois, je travaillais avec une personne qui connaissait déjà le lieu. Elle expliquait à qui parler en cas de difficulté. Aujourd’hui, je peux prendre des initiatives. Pour moi, l’accueil compte davantage que le nombre d’heures qu’on promet au départ."]
], [
  [0,"Une première participation courte peut donner envie de s’impliquer davantage.",0,"j’ai pu découvrir le travail progressivement","Sara relie son engagement actuel à une première expérience souple."],
  [1,"Une aide ponctuelle ne règle pas à elle seule le problème de la continuité.",1,"l’équipe qui assure le suivi est toujours la même","Idriss explique pourquoi il souhaite aussi des tâches régulières."],
  [2,"Le soutien au début est plus important que la durée annoncée.",2,"l’accueil compte davantage que le nombre d’heures","Marion donne la priorité à l’accompagnement initial."],
  [3,"Une personne peut gagner en autonomie lorsqu’elle sait vers qui se tourner.",2,"Elle expliquait à qui parler en cas de difficulté","Marion relie cet accueil à sa capacité actuelle de prendre des initiatives."]
]);

const STREET_B2 = articleB2("rue-sans-voitures", "Mobilité et commerce", "Une rue sans voitures le samedi", [
  "La ville ferme la rue des Tisserands aux voitures chaque samedi après-midi, pendant une période d’essai. L’adjoint à la mobilité attend une circulation plus facile pour les piétons et les enfants. Un libraire soutient l’idée car les personnes s’arrêtent davantage devant sa vitrine. Une commerçante voisine, qui vend des objets encombrants, craint toutefois de rendre ses produits difficiles à emporter.",
  "L’association de commerçants propose donc un point de retrait dans la rue parallèle. Le libraire y voit une façon de préserver l’accès sans déplacer la circulation au centre de la rue. La commerçante demande aussi des heures de livraison adaptées. Elle explique que le passage des véhicules professionnels se concentre actuellement à un moment où son magasin prépare l’ouverture.",
  "Un bilan est prévu à la fin de l’essai. La ville comptera les passants, mais l’adjoint souhaite compléter cette mesure en interrogeant les personnes qui ont changé de trajet ou de jour d’achat. Une fréquentation supérieure le samedi pourrait s’expliquer par le déplacement d’achats qui auraient eu lieu le vendredi."
], [
  [0,"Sur quels effets s’expriment respectivement le libraire et la commerçante ?",["Le tarif des livres, puis le coût du stationnement.","Le bruit du samedi, puis les horaires des bus.","Le temps passé devant les vitrines, puis la difficulté d’emporter certains achats."],2,0,"les personnes s’arrêtent davantage devant sa vitrine","La commerçante signale un autre effet lié aux objets encombrants."],
  [1,"Quel problème le point de retrait tente-t-il de résoudre ?",["Permettre de récupérer des achats sans réintroduire les voitures au milieu de la rue.","Organiser des livraisons à domicile pour tous les habitants.","Reporter toute activité commerciale au vendredi."],0,1,"préserver l’accès sans déplacer la circulation au centre de la rue","Le retrait déplace une partie des déplacements vers la rue parallèle."],
  [2,"Quelle prudence l’adjoint exprime-t-il à propos de la fréquentation ?",["Il suppose que la fréquentation baissera dans tous les cas.","Il veut comprendre si certains achats ont changé de jour.","Il souhaite compter uniquement les nouveaux clients."],1,2,"interrogeant les personnes qui ont changé de trajet ou de jour d’achat","Le nombre de passants ne suffit pas pour expliquer l’évolution des habitudes."],
  [3,"Une hausse le samedi et une baisse équivalente le vendredi suggéreraient quoi ?",["Les commerces ont définitivement perdu leurs clients habituels.","La rue parallèle est devenue piétonne.","Certains clients ont déplacé leurs achats dans la semaine."],2,2,"le déplacement d’achats qui auraient eu lieu le vendredi","Ce scénario est compatible avec un changement d’horaire de visite."]
]);

const HOUSING_B2 = articleB2("habiter-mini", "Logement et vie collective", "Transformer des bureaux en logements", [
  "À proximité de la gare, une collectivité souhaite reconvertir un bâtiment de bureaux vacant. L’architecte explique que garder les murs permet d’éviter une partie des travaux de démolition. Une habitante du quartier accueille l’idée avec intérêt, mais rappelle qu’un appartement doit être agréable à vivre même lorsque ses fenêtres donnent sur un axe bruyant.",
  "Pour établir le plan, l’équipe a commencé par repérer les pièces qui reçoivent assez de lumière naturelle. Certaines zones centrales se prêtaient mal à des chambres. Elle a proposé d’y placer des espaces partagés et des locaux de rangement. Pour l’architecte, c’est un exemple de contrainte de départ qui peut orienter un usage nouveau, si les habitants souhaitent réellement ces espaces.",
  "La collectivité examinera aussi les frais liés à l’entretien des lieux communs. Un logement abordable à l’entrée peut devenir difficile à payer si les charges sont élevées. Elle a donc demandé une estimation sur plusieurs années, ainsi que l’avis d’habitants qui occupent déjà un bâtiment de ce type."
], [
  [0,"Quels sont les deux points de vue présentés au début ?",["L’architecte veut multiplier les parkings et l’habitante les supprimer.","L’architecte parle des travaux et l’habitante des conditions de vie dans le logement.","L’architecte vise le prix du train et l’habitante celui de l’électricité."],1,0,"garder les murs permet d’éviter une partie des travaux de démolition","L’habitante rappelle que la qualité du cadre de vie compte aussi."],
  [1,"Pourquoi installer des rangements dans les zones centrales ?",["Ces zones manquent de lumière pour certains usages comme les chambres.","Les habitants refusent d’utiliser les pièces en façade.","Les rangements ont toujours besoin de plus de lumière."],0,1,"Certaines zones centrales se prêtaient mal à des chambres","Le choix répond à une contrainte du bâtiment."],
  [2,"Quelle condition l’architecte pose-t-il pour les espaces partagés ?",["Ils doivent contenir des bureaux privés.","Ils doivent occuper le dernier étage.","Ils doivent répondre à un besoin des habitants."],2,1,"si les habitants souhaitent réellement ces espaces","La solution a du sens si les espaces seront utilisés."],
  [3,"Pourquoi étudier les frais sur plusieurs années ?",["Pour vérifier que le coût du logement reste supportable dans la durée.","Pour prévoir la fermeture de la gare.","Pour évaluer le nombre de nouveaux bureaux."],0,2,"si les charges sont élevées","Des charges régulières peuvent modifier le coût réel pour les ménages."]
]);

const COMMUTE_B2 = compareOpinions("sujet-transports-communs", "Quels transports pour les trajets du quotidien ?", "Transports publics", [
  ["Lucie", "Une ligne rapide a été créée près de chez moi. Elle convient aux gens qui vont du même point de départ au même point d’arrivée chaque jour. Je dois parfois passer à l’école puis rejoindre la gare. Pour les personnes qui ont plusieurs étapes, des correspondances régulières seraient plus utiles que de gagner deux minutes sur la ligne principale."],
  ["Amine", "Je peux prendre le bus le matin, mais je termine souvent après le dernier départ. C’est pourquoi je garde ma voiture pour les jours travaillés. Si un service tardif existait, même avec moins de passages qu’en journée, je pourrais essayer de laisser ma voiture chez moi."],
  ["Chloé", "J’habite à moins de trois kilomètres de mon travail. L’arrêt le plus proche est accessible seulement en traversant une route très fréquentée. Avant de revoir les horaires, je sécuriserais le chemin. Les trajets commencent à la porte de chez soi et l’accès à l’arrêt compte autant que le trajet en bus."]
], [
  [0,"Changer facilement de ligne importe davantage que gagner un peu de temps sur un seul trajet.",0,"des correspondances régulières seraient plus utiles","Lucie tient compte de ses déplacements en plusieurs étapes."],
  [1,"Il est difficile de renoncer à la voiture si le retour n’est pas assuré.",1,"je termine souvent après le dernier départ","Amine explique pourquoi le bus du matin ne suffit pas."],
  [2,"L’amélioration des horaires peut passer après celle de l’accès aux arrêts.",2,"Avant de revoir les horaires, je sécuriserais le chemin","Chloé donne la priorité à la sécurité du trajet à pied."],
  [3,"Un service moins fréquent en soirée pourrait quand même changer les habitudes.",1,"même avec moins de passages qu’en journée","Pour Amine, l’existence d’un retour est déjà une amélioration importante."]
]);

const NEWS_B2 = articleB2("image-information", "Médias et esprit critique", "Quand une photo change de sens", [
  "Lors d’un atelier à la médiathèque, des habitants ont examiné une photo diffusée au moment de fortes pluies. Des messages la situaient dans leur ville. En remontant à une publication plus ancienne, le groupe a découvert qu’elle avait été prise plusieurs années auparavant dans une autre région. Pour la bibliothécaire, cet exemple montre que la difficulté peut venir de la légende autant que de l’image elle-même.",
  "Un participant explique qu’il regarde désormais le nom du compte qui publie une image. Une journaliste invitée estime que ce réflexe est utile, mais rappelle qu’un compte connu peut aussi partager une information sans vérifier sa date. Elle propose de rechercher une publication antérieure ou de comparer des détails visibles avec des informations locales.",
  "Le groupe a choisi de publier un petit guide. La bibliothécaire souhaite y rappeler qu’une vérification se partage plus facilement quand on explique ce qu’on a trouvé et ce qui reste incertain. Elle préfère cette démarche à des messages qui se limitent à traiter une personne de menteuse. Le guide utilisera des exemples anonymes pour encourager la discussion."
], [
  [0,"Sur quoi le participant et la journaliste insistent-ils respectivement ?",["L’identité du compte, puis des vérifications qui portent aussi sur la publication.","La qualité de l’image, puis le prix du téléphone.","Les détails architecturaux, puis l’anonymat des participants."],0,1,"un compte connu peut aussi partager une information sans vérifier sa date","La journaliste complète le premier réflexe du participant."],
  [1,"Que montre l’exemple de la pluie ?",["Une photo suffit toujours à reconnaître une ville.","Une image authentique peut être associée à un contexte erroné.","La vérification consiste surtout à améliorer la qualité de l’image."],1,0,"elle avait été prise plusieurs années auparavant dans une autre région","La date et le lieu attribués à la photo étaient incorrects."],
  [2,"Quelle précision la bibliothécaire souhaite-t-elle inclure dans le guide ?",["Toutes les publications anciennes peuvent être ignorées.","Une vérification doit révéler le nom de la personne qui a partagé l’image.","Il faut pouvoir dire ce que l’on sait et ce qui reste incertain."],2,2,"ce qu’on a trouvé et ce qui reste incertain","Le guide doit aider à rendre visible le degré de certitude."],
  [3,"Comment répondre à une photo possiblement ancienne selon l’article ?",["Montrer la publication plus ancienne et expliquer ce qu’elle permet de vérifier.","Supprimer aussitôt tout commentaire qui pose une question.","Accuser la personne qui l’a relayée avant d’examiner l’image."],0,2,"une vérification se partage plus facilement quand on explique ce qu’on a trouvé","L’idée est de rendre la recherche compréhensible pour les autres."]
]);

const COUNTER_B2 = articleB2("service-a-distance", "Numérique et accès aux services", "Un service public qui répond aussi par téléphone", [
  "Un réseau de services a réservé des créneaux téléphoniques aux personnes qui rencontrent une difficulté avec leur dossier en ligne. La responsable y voit le moyen d’éclaircir une demande sans imposer un déplacement. Un médiateur du quartier se félicite de disposer d’un contact, mais relève que les appels sont disponibles à des heures où beaucoup d’usagers travaillent.",
  "Le réseau a d’abord mesuré le nombre de créneaux réservés. Certains étaient toujours pris, tandis que d’autres restaient libres. Le médiateur suggère que des créneaux libres ne prouvent pas un manque de besoin. Des personnes à qui il avait parlé renonçaient à réserver lorsque le formulaire demandait dès la première étape un numéro de dossier qu’elles ne savaient pas retrouver.",
  "Le réseau prévoit de tester un créneau tôt le matin et un formulaire simplifié. La responsable souhaite toutefois comparer les cas traités et les cas qui attendent encore une solution après l’appel. Pour elle, un service peut paraître facile à joindre alors que les démarches se poursuivent sans avancer."
], [
  [0,"Quelle différence ressort entre les deux positions du début ?",["La responsable veut supprimer le téléphone et le médiateur l’étendre.","Le médiateur parle surtout de la durée des appels et la responsable du prix.","La responsable met en avant l’aide à distance et le médiateur soulève la question des horaires."],2,0,"les appels sont disponibles à des heures où beaucoup d’usagers travaillent","Le médiateur reconnaît l’intérêt du dispositif et explique quel obstacle demeure."],
  [1,"Pourquoi l’exemple du numéro de dossier est-il important ?",["Il donne une raison pour laquelle des gens ont besoin d’aide sans réserver.","Il montre qu’un appel téléphonique ne sert jamais à rien.","Il explique pourquoi certains numéros sont attribués deux fois."],0,1,"un numéro de dossier qu’elles ne savaient pas retrouver","Le formulaire peut freiner l’accès au service qu’il est censé faciliter."],
  [2,"Quelle distinction la responsable veut-elle maintenir dans le bilan ?",["La distinction entre les horaires de matin et de soir uniquement.","La distinction entre un appel réalisé et un dossier qui a pu avancer.","La distinction entre les agents qui aiment téléphoner et les autres."],1,2,"les cas qui attendent encore une solution après l’appel","L’appel n’est pas à lui seul un signe que la difficulté est résolue."],
  [3,"Si les appels augmentent et que le nombre de dossiers débloqués reste stable, quelle lecture est possible ?",["Le réseau n’a reçu aucun usager de plus.","Le premier formulaire a nécessairement été conservé.","Le contact s’est amélioré et l’effet sur la résolution reste à vérifier."],2,2,"facile à joindre alors que les démarches se poursuivent sans avancer","La fréquentation du service et son effet sur les démarches sont deux résultats distincts."]
]);

const SCREENS_B2 = compareOpinions("sujet-ecrans-maison", "Comment organiser les usages des écrans en famille ?", "Écrans et vie familiale", [
  ["Océane", "Nous avions fixé une durée quotidienne, mais elle mettait sur le même plan un appel aux cousins et une vidéo lancée avant de dormir. Nous avons gardé une heure d’arrêt pour le soir. Pour le reste, nous parlons davantage de ce que chacun fait avec son écran et des moments où cela a du sens."],
  ["Nabil", "Dans un logement où l’on partage les pièces, une règle est plus facile à suivre si les adultes la respectent aussi. Quand je consulte mes notifications à table, je comprends que le rappel à l’ordre ne soit pas bien reçu. Nous avons choisi de poser tous les téléphones au même endroit pendant le repas."],
  ["Eva", "L’essentiel, chez nous, est de rendre la fin d’une activité prévisible. Quand une partie doit s’arrêter à un moment inattendu, la discussion devient vite tendue. Nous convenons d’un arrêt avant de jouer. Si l’activité prend plus de temps que prévu, nous regardons ensemble s’il vaut mieux finir la partie ou la reprendre plus tard."]
], [
  [0,"Il est utile de distinguer les écrans selon leur usage.",0,"sur le même plan un appel aux cousins et une vidéo","Océane explique pourquoi une durée seule ne lui suffisait pas."],
  [1,"Les adultes ont un rôle à jouer par leur propre comportement.",1,"si les adultes la respectent aussi","Nabil associe l’adhésion à une règle appliquée par tous."],
  [2,"Prévoir l’arrêt peut limiter les tensions, avec des ajustements si nécessaire.",2,"Nous convenons d’un arrêt avant de jouer","Eva ajoute que la décision peut être revue selon le déroulement de l’activité."],
  [3,"Une règle commune peut être plus facile à accepter si elle vaut aussi pour celui qui la rappelle.",1,"je comprends que le rappel à l’ordre ne soit pas bien reçu","Nabil prend son propre comportement à table comme exemple."]
]);

const LIBRARY_B2 = articleB2("horaires-bibliotheque", "Culture et accès aux services", "Une bibliothèque ouverte plus tard", [
  "Pour accueillir les personnes qui travaillent en journée, une bibliothèque a prolongé son ouverture le jeudi. La directrice souhaitait faciliter l’accès aux livres et aux postes informatiques. Un membre de l’équipe appréciait le principe, mais craignait que la fermeture tardive, avec moins de personnel, conduise à supprimer l’aide au choix des documents sur ce créneau.",
  "Les premières semaines, beaucoup de visiteurs sont venus rendre un livre ou retirer une réservation préparée en ligne. L’équipe a remarqué que les personnes qui cherchaient un conseil repartaient parfois sans avoir pu parler à quelqu’un. Elle a donc testé une courte permanence à l’entrée, où un agent aide les lecteurs à préciser leur demande et les oriente vers un autre rendez-vous si nécessaire.",
  "Le projet sera jugé à la fois sur les entrées et sur la variété des usages. La directrice estime que rendre un livre plus facilement est déjà un bénéfice, même si les services d’aide ne progressent pas au même rythme. Elle veut aussi connaître l’avis des personnes qui n’ont pas essayé le nouveau créneau."
], [
  [0,"Que met en avant la directrice et que redoute le membre de l’équipe ?",["Un meilleur accès après le travail et la diminution des conseils sur ce créneau.","Un nouveau catalogue et la disparition des horaires du matin.","Une hausse des tarifs et la fermeture du quartier."],0,0,"conduise à supprimer l’aide au choix des documents","L’ouverture plus tardive et l’aide disponible sont deux enjeux."],
  [1,"Pourquoi une permanence a-t-elle été testée ?",["Pour limiter les réservations en ligne.","Pour aider des lecteurs à qui le nouveau créneau ne donnait pas accès à un conseil.","Pour empêcher le retour des livres le jeudi."],1,1,"repartaient parfois sans avoir pu parler à quelqu’un","L’accueil répond aux demandes qui restaient sans réponse."],
  [2,"Quelle nuance la directrice apporte-t-elle au bilan ?",["Les entrées suffisent à prouver que tous les services ont progressé.","Une ouverture tardive ne sert que si tous les lecteurs demandent conseil.","Le retour des livres peut s’améliorer même si l’aide progresse moins."],2,2,"même si les services d’aide ne progressent pas au même rythme","Les usages peuvent s’améliorer de façon différente."],
  [3,"Que peut apprendre l’équipe en interrogeant les personnes qui ne sont pas venues ?",["Les raisons qui peuvent limiter l’effet de la nouvelle ouverture.","Le nombre exact de réservations préparées le jeudi.","Le titre des livres rendus par les autres lecteurs."],0,2,"l’avis des personnes qui n’ont pas essayé le nouveau créneau","Leur retour peut révéler des difficultés que les entrées ne montrent pas."]
]);

const CANTEEN_B2 = articleB2("restes-cantine", "Alimentation et environnement", "À la cantine, mieux ajuster les portions", [
  "Une cantine scolaire a remarqué que les restes provenaient surtout des plats servis au début du repas. La responsable propose de demander aux élèves s’ils souhaitent une petite ou une grande portion. Un parent se demande si ce choix risque de laisser certains enfants trop peu manger. L’équipe suggère alors de permettre de se resservir et de rappeler cette possibilité au passage de chaque classe.",
  "La première pesée a montré une diminution des restes. L’équipe a pourtant hésité à attribuer ce résultat aux nouvelles portions : le menu du jour était apprécié et la fréquentation avait été plus faible que prévu. Pour observer une évolution, les agents ont choisi de rapporter le poids des restes au nombre de repas et de comparer des menus semblables.",
  "Le projet prévoit aussi de demander aux élèves pourquoi ils redemandent parfois une portion ou pourquoi ils laissent un aliment. La responsable souhaite garder des menus variés. Elle estime que le poids des restes aidera à ajuster le service surtout si l’équipe tient compte de l’expérience des personnes qui mangent."
], [
  [0,"Quelle différence y a-t-il entre les préoccupations de la responsable et celles du parent ?",["La responsable pense au prix des repas et le parent au temps d’attente.","La responsable pense aux quantités jetées et le parent craint qu’un enfant mange trop peu.","La responsable défend un menu unique et le parent plusieurs cantines."],1,0,"risque de laisser certains enfants trop peu manger","Le choix des portions vise les restes. Le parent souligne un autre besoin."],
  [1,"Pourquoi comparer des menus semblables ?",["Pour isoler davantage l’effet de la taille des portions.","Pour décider quelle classe mangera en premier.","Pour supprimer les menus appréciés."],0,1,"comparer des menus semblables","Le menu lui-même peut changer la quantité de restes."],
  [2,"Comment l’équipe interprète-t-elle la première pesée ?",["Elle suffit à démontrer l’effet du projet.","Elle prouve que les portions ont augmenté.","Plusieurs facteurs ont pu expliquer le résultat."],2,1,"le menu du jour était apprécié et la fréquentation avait été plus faible","L’équipe évite de déduire une cause unique de cette première mesure."],
  [3,"Quel changement serait cohérent avec la fin de l’article ?",["Supprimer automatiquement l’aliment le plus souvent laissé.","Examiner les restes avec les retours des élèves avant de modifier le service.","Décider des portions à partir du poids total du premier jour."],1,2,"si l’équipe tient compte de l’expérience des personnes qui mangent","Les données et les explications des élèves sont utilisées ensemble."]
]);

const ARTS_B2 = compareOpinions("sujet-acces-musees", "Comment ouvrir les musées à davantage de familles ?", "Culture et accès aux loisirs", [
  ["Clara", "La gratuité a rendu notre première visite possible. Mais nous n’osions pas demander si les enfants pouvaient parler ou dessiner pendant la visite. Des consignes claires dès l’entrée nous aideraient. La prochaine fois, j’aimerais pouvoir dire à mes enfants ce qu’ils peuvent faire sans craindre de gêner."],
  ["Farid", "Nous connaissons déjà le musée, mais le dimanche gratuit comprend souvent une longue file. J’aimerais que des créneaux répartis dans la semaine soient aussi accessibles. Il est difficile de profiter d’une visite que l’on a attendue debout pendant une heure avec de jeunes enfants."],
  ["Maëlle", "Notre quartier propose des ateliers autour de quelques reproductions avant une visite. Les familles peuvent prendre le temps d’observer et de formuler une question. Lors de la visite, elles ont déjà des repères. Ce premier contact avec une œuvre me paraît aussi important qu’une réduction de tarif."]
], [
  [0,"Des indications simples sur place peuvent aider les familles à se sentir à l’aise.",0,"Des consignes claires dès l’entrée nous aideraient","Clara évoque les usages permis pendant la visite."],
  [1,"Répartir les créneaux pourrait améliorer les conditions de visite.",1,"des créneaux répartis dans la semaine soient aussi accessibles","Farid relie cette proposition à la longue attente du dimanche."],
  [2,"Une activité préparatoire peut compter autant qu’un prix plus bas.",2,"aussi important qu’une réduction de tarif","Maëlle met en avant l’intérêt du premier contact avec une œuvre."],
  [3,"Une famille peut avoir accès à l’entrée et hésiter encore sur la façon de se comporter.",0,"nous n’osions pas demander si les enfants pouvaient parler ou dessiner","L’exemple de Clara distingue l’accès financier et le fait de se sentir autorisé à participer."]
]);

const SUBJECTS = {
  B1: [
    {id:"1", title:"Voyager et vivre en famille", exercises: THEMATIC_TEST_TEXTS.filter(text => text.level === "B1")},
    {id:"2", title:"Sorties, lecture et cuisine", exercises:[MUSEUM_B1, READING_B1, COOK_B1]},
    {id:"3", title:"Sport et déplacements", exercises:[SPORTS_B1, WALK_B1, TRAIN_B1]},
    {id:"4", title:"Téléphone et vie de quartier", exercises:[DIGITAL_B1, TOYS_B1, MARKET_B1]},
    {id:"5", title:"Apprendre et participer", exercises:[LEARN_B1, GARDEN_B1, FAIR_B1]}
  ],
  B2: [
    {id:"1", title:"Écrans, transports et culture", exercises: THEMATIC_TEST_TEXTS.filter(text => text.level === "B2")},
    {id:"2", title:"Entraide, école et bénévolat", exercises:[REPAIR_B2, MEETINGS_B2, VOLUNTEER_B2]},
    {id:"3", title:"Habiter et se déplacer", exercises:[STREET_B2, HOUSING_B2, COMMUTE_B2]},
    {id:"4", title:"Écrans, services et information", exercises:[NEWS_B2, COUNTER_B2, SCREENS_B2]},
    {id:"5", title:"Culture et vie quotidienne", exercises:[LIBRARY_B2, CANTEEN_B2, ARTS_B2]}
  ]
};

TEXTS.push(...Object.values(SUBJECTS).flatMap(subjects => subjects.slice(1).flatMap(subject => subject.exercises)));
