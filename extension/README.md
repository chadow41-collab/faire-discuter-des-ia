# Extension Chrome / Edge — Le Salon des IA

Cette version utilise les sessions web auxquelles tu es déjà connecté. **Aucune clé API n'est nécessaire.** Elle ouvre les sites officiels et envoie les interventions dans leurs interfaces web.

## Installation

1. Télécharge le dépôt depuis GitHub avec le bouton Code puis Download ZIP, et décompresse le fichier.
2. Ouvre Chrome ou Edge et va sur chrome://extensions (ou edge://extensions).
3. Active Mode développeur.
4. Clique sur Charger l'extension non empaquetée.
5. Sélectionne le dossier extension qui se trouve dans le dépôt décompressé.
6. Clique sur l'icône de l'extension Le Salon des IA pour ouvrir le panneau latéral.
7. Clique sur Ouvrir les 3 sites. Connecte-toi manuellement sur chacun, puis reviens au panneau, écris un sujet et démarre.

## Ce que fait l'extension

- Envoie le sujet et la transcription aux trois sites, chacun à son tour.
- Affiche les réponses dans le panneau latéral.
- Permet d'intervenir, d'arrêter le débat et d'exporter la conversation.
- Utilise le modèle sélectionné dans chaque site et les limites de ton compte.

## Limites à connaître

- C'est une automatisation de l'interface web, pas une intégration API officielle. Les sites peuvent modifier leur interface et casser les sélecteurs ; dans ce cas, l'extension devra être mise à jour.
- Tu dois être connecté à chaque site et disposer des droits d'utilisation correspondants. Les plafonds, files d'attente, abonnements et contrôles anti-automatisation des sites continuent de s'appliquer.
- Le premier lancement peut nécessiter de valider les cookies ou de terminer une vérification directement dans l'onglet du fournisseur.
- Pour l'instant, l'extension vise les navigateurs Chromium (Chrome, Edge, Brave). Elle ne fonctionne pas comme simple page GitHub : le navigateur doit installer l'extension pour autoriser l'interaction entre les onglets.
- Le code ne demande pas tes mots de passe ni tes clés API. Il lit les réponses affichées dans les pages ChatGPT, Claude et Grok ouvertes par l'extension.
