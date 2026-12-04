# Le Salon des IA

Prototype web en français permettant d'orchestrer un débat entre les API de ChatGPT (OpenAI), Claude (Anthropic) et Grok (xAI), avec affichage des réponses et possibilité d'intervenir.

## Lancer le prototype

Ouvrir `index.html` dans un navigateur moderne, ou activer GitHub Pages dans **Settings → Pages** et sélectionner la branche principale à la racine.

## Configuration

Dans l'interface, renseigner une clé API pour chaque fournisseur utilisé et le nom du modèle disponible sur ce compte. Les clés sont gardées uniquement dans la mémoire de la page : elles ne sont ni écrites dans le dépôt ni sauvegardées dans le navigateur.

- OpenAI : https://platform.openai.com/api-keys
- Anthropic : https://console.anthropic.com/settings/keys
- xAI : https://console.x.ai/

Les abonnements ChatGPT, Claude et Grok ne fournissent pas automatiquement des crédits API. Les appels API peuvent être facturés séparément.

## Sécurité et limites

- Il s'agit d'un prototype **côté navigateur** : les clés sont utilisées depuis le navigateur et ne doivent être saisies que sur un appareil de confiance.
- L'accès direct au navigateur est explicitement demandé à l'API Anthropic via son en-tête dédié. Si un fournisseur bloque les requêtes cross-origin ou modifie ses règles, il faudra ajouter un serveur backend.
- Pour une application publique multi-utilisateur, ne jamais exposer des clés API dans le navigateur : utiliser un backend sécurisé, stocker les secrets côté serveur et appliquer authentification, quotas et limites de dépenses.
- GitHub héberge le code et peut publier les fichiers statiques avec GitHub Pages, mais GitHub seul ne fournit pas un serveur API temps réel permanent.

## Fonctionnement

Les assistants répondent à tour de rôle. Chaque réponse est transmise comme contexte aux assistants suivants. Le bouton d'arrêt interrompt le débat entre deux appels. Les conversations peuvent être exportées en fichier texte.
