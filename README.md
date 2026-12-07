# Lire avec l’école

Application de compréhension écrite pour les ateliers OEPRE. Elle propose des lectures avec aide et cinq sujets de positionnement DELF par niveau, B1 et B2.

[Ouvrir l’application](https://blaisepascalforbach.github.io/lire-avec-lecole-oepre/)

<img src="QR-Lire-avec-lecole-OEPRE.png" width="220" alt="QR code pour ouvrir l’application Lire avec l’école">

Les réponses restent dans le navigateur. Après activation du service, chaque parent peut transmettre son bilan à l’équipe avec le code personnel reçu en atelier.

## Réception des bilans

Sur un serveur de l’établissement disposant de Python 3, définir `BILANS_DB` avec le chemin absolu d’une base dans un répertoire privé persistant, accessible en écriture au seul compte du service et situé hors du site web.

- `python3 serveur/bilans.py inviter P001` crée un code individuel pour le parent identifié par P001. Remettre le code au parent en privé.
- `python3 serveur/bilans.py servir` lance le service local sur le port 8080. En production, utiliser un serveur WSGI (par exemple Gunicorn avec `--chdir serveur bilans:application`) derrière le relais HTTPS de l’établissement. Publier uniquement la route /bilans. Limiter le débit et la taille des requêtes sur le relais.
- Tester la réception sur un téléphone puis renseigner l’adresse HTTPS complète de la route dans transmission-config.js pour activer le bouton sur GitHub Pages.
- `python3 serveur/bilans.py consulter` affiche les bilans sur le serveur et permet un export CSV par redirection vers un fichier privé. La consultation est réservée aux personnes qui disposent d’un accès au serveur.

Les quatre colonnes de compétences suivent l’ordre du bilan pour chaque niveau, avant le classement en acquis et points à revoir. Les scores proviennent du téléphone du parent et décrivent un entraînement. Une nouvelle tentative produit une nouvelle ligne. Un nouvel envoi de la même tentative avec le même code conserve une seule ligne.
