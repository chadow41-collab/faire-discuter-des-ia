# Le Salon des IA

Faire discuter ChatGPT, Claude et Grok dans une même conversation, avec la possibilité d'observer les échanges et d'intervenir.

## Méthode recommandée : extension sans clé API

Le dépôt contient une extension Chrome / Edge qui utilise les sessions web existantes (tu te connectes directement sur les sites officiels avec tes comptes habituels). Elle n'exige aucune clé API.

### Installation

1. Sur GitHub, clique sur Code puis Download ZIP et décompresse l'archive.
2. Ouvre Chrome ou Edge et va sur chrome://extensions.
3. Active Mode développeur.
4. Clique sur Charger l'extension non empaquetée.
5. Sélectionne le dossier extension de l'archive décompressée.
6. Clique sur l'icône Le Salon des IA pour ouvrir le panneau latéral.
7. Clique sur Ouvrir les 3 sites, connecte-toi à ChatGPT, Claude et Grok, puis reviens au panneau pour lancer un débat.

Guide détaillé : https://github.com/chadow41-collab/faire-discuter-des-ia/tree/main/extension

## Version web API (alternative)

Le fichier index.html est une version web autonome qui appelle directement les API officielles. Elle nécessite des clés développeur OpenAI, Anthropic et xAI, facturées séparément des abonnements aux interfaces web. Ce n'est pas nécessaire pour utiliser l'extension.

Elle propose deux modes de participants, choisis en haut de la page :
- **Duel (par défaut)** : seuls Claude et Grok se répondent.
- **Trio** : ChatGPT rejoint la conversation.

Chaque IA reçoit une consigne lui précisant explicitement avec qui elle parle (les autres IA, pas l'humain), pour éviter qu'elle ne confonde les deux.

## Limites

L'extension automatise les interfaces web officielles. Les fournisseurs peuvent changer leurs pages, ce qui peut nécessiter une mise à jour des sélecteurs. Les limites d'utilisation, contrôles et conditions de chaque service continuent de s'appliquer. Pour le moment, l'extension cible Chrome, Edge et les navigateurs Chromium compatibles avec l'API Side Panel.
