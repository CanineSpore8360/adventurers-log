# Mise en production — Adventurer's Log

## Architecture retenue

- Application web statique (React/Vite) distribuée en HTTPS.
- PWA installable sur Android et iOS, avec cache hors connexion.
- Données métier conservées dans IndexedDB sur chaque appareil.
- Aucune synchronisation entre appareils et aucun compte requis.
- Les fichiers de l'application peuvent être hébergés sur un hébergement statique gratuit ; cet hébergement ne reçoit pas la base IndexedDB du navigateur.

## Important : confidentialité et limites

Les données restent dans le profil du navigateur de l'appareil. Une sauvegarde JSON est nécessaire pour déplacer manuellement une progression d'un appareil à l'autre. Le navigateur peut effacer ses données dans certains cas (navigation privée, effacement des données du site, pression de stockage ou réinitialisation) : conserver régulièrement une sauvegarde exportée hors du navigateur. La demande `navigator.storage.persist()` est faite au démarrage lorsqu'elle est prise en charge, mais le navigateur peut la refuser.

La PWA doit être servie en HTTPS (ou localhost en développement). Un hébergement statique public peut voir les requêtes HTTP de chargement et les adresses IP, mais ne reçoit pas le contenu IndexedDB. Pour une confidentialité maximale, ne pas ajouter d'analytics, de télémétrie, de polices distantes, de CDN applicatif ni de synchronisation cloud.

## Hébergement gratuit

Déployer le contenu du dossier `dist/` sur un hébergeur statique proposant HTTPS et un plan gratuit (par exemple GitHub Pages ou Cloudflare Pages). Aucun backend n'est nécessaire. Vérifier le chemin de base si le site est publié dans un sous-répertoire.

## Construire

```bash
npm ci
npm run typecheck
npm run lint
npm run build
```

Le dossier `dist/` contient le site à publier.

## Installation mobile

1. Ouvrir l'URL HTTPS publiée dans Safari (iPhone) ou Chrome (Android).
2. iPhone : Partager → Sur l'écran d'accueil.
3. Android : menu ⋮ → Installer l'application / Ajouter à l'écran d'accueil.
4. Lancer l'icône installée. Après le premier chargement complet, l'application peut fonctionner hors connexion selon le cache du navigateur.

## Sauvegarde

Dans Paramètres, exporter régulièrement un fichier JSON. Pour restaurer sur le même appareil ou importer manuellement sur un autre, utiliser Importer une sauvegarde. L'import remplace les données locales de l'appareil cible.
