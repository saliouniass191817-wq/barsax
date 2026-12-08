# Barça ou Barsakh

Site de sensibilisation sur la migration irrégulière en pirogue du Sénégal vers l'Espagne, pour les jeunes, les parents et le grand public. En français et en wolof.

**Stack :** React 19 + Vite, Tailwind CSS 4, React Router (URL `/fr/...` et `/wo/...`), react-i18next, Supabase (PostgreSQL + stockage des audios).

## Structure

```
barsakh/
├── prototype/index.html      ancienne maquette HTML (référence)
├── supabase/schema.sql       tables + règles de sécurité à exécuter dans Supabase
└── web/                      le site React
    ├── public/images/        ⇐ TES IMAGES (voir LISEZ-MOI.txt dedans)
    └── src/
        ├── locales/fr.json   tous les textes en français
        ├── locales/wo.json   tous les textes en wolof
        ├── lib/images.js     liste des images et légendes de la galerie
        ├── lib/supabase.js   connexion à Supabase
        ├── components/       sections du site
        └── pages/            Accueil, Témoignages
```

## Lancer le site en local

```bash
cd web
npm install
npm run dev
```

Puis ouvrir http://localhost:5173. Le site fonctionne même sans Supabase ; seuls les témoignages affichent un message d'attente.

## Brancher Supabase

1. Créer un projet sur https://supabase.com (gratuit).
2. Dans **SQL Editor**, coller tout le contenu de `supabase/schema.sql` et cliquer sur **Run**.
3. Dans **Project Settings > API**, copier l'URL du projet et la clé `anon` publique.
4. Dans `web/`, copier `.env.example` en `.env.local` et y coller ces deux valeurs.
5. Relancer `npm run dev`.

### Publier un témoignage (modération)

Les témoignages envoyés arrivent avec le statut `en_attente` et ne sont **pas visibles**.
Pour en publier un : Supabase > **Table Editor** > `temoignages` > changer `statut` en `publie`.

Les messages vocaux sont dans un stockage **privé** : un audio ne devient écoutable sur le site qu'une fois son témoignage publié (le site reçoit alors un lien temporaire de 6 h). Pour écouter un audio en attente, passer par Supabase > **Storage** > `temoignages-audio`.

## Modifier les textes

Tout est dans `web/src/locales/fr.json` et `wo.json`. Les deux fichiers ont la même structure : modifie la même clé dans les deux.

⚠️ Les textes en wolof sont une première version : **à faire relire par un locuteur natif** avant la mise en ligne. Les chiffres sont à vérifier et mettre à jour à partir des sources citées.

## Mettre en ligne

```bash
cd web
npm run build      # crée le dossier dist/
```

Le dossier `dist/` peut être hébergé gratuitement (Vercel, Netlify, Cloudflare Pages). Ajouter les deux variables `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` dans les réglages de l'hébergeur, et configurer la redirection de toutes les routes vers `index.html` (déjà prévue dans `web/vercel.json` et `web/public/_redirects`).
