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
5. Relier le projet et déployer la fonction de témoignage :
   ```bash
   supabase link --project-ref <reference-du-projet>
   supabase functions deploy testimonial
   ```
   La fonction utilise `SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY` fournis par Supabase. Ne mets jamais la clé `service_role` dans le site web.
6. Relancer `npm run dev`.

### Modérer les témoignages

Les témoignages envoyés passent par une fonction Supabase limitée à cinq envois par adresse IP et par heure. Ils arrivent avec le statut `en_attente` et ne sont **pas visibles**.

Si Supabase est déjà configuré, exécuter à nouveau `supabase/schema.sql` dans le SQL Editor pour installer les droits et fonctions d'administration.

1. Créer ou inviter un compte dans **Supabase > Authentication > Users**.
2. Copier son identifiant (UUID), puis l'autoriser dans **SQL Editor** :
   ```sql
   insert into public.temoignage_admins (user_id)
   values ('UUID-DU-COMPTE-AUTORISÉ');
   ```
3. Ouvrir `/fr/admin` ou `/wo/admin` et se connecter avec ce compte.


Seuls les comptes ajoutés à `temoignage_admins` peuvent consulter les témoignages privés, écouter leurs audios et les publier ou refuser. Ne partage pas les identifiants du compte administrateur.

Les messages vocaux sont dans un stockage **privé** : un audio ne devient écoutable sur le site qu'une fois son témoignage publié (le site reçoit alors un lien temporaire de 6 h). Un échec d'enregistrement supprime le fichier audio envoyé.

Après l'envoi, la personne reçoit un code de retrait à conserver. Elle peut le saisir sous le formulaire pour supprimer son témoignage et son audio. Le code n'est pas récupérable s'il est perdu ; un administrateur peut aussi supprimer l'entrée depuis Supabase. Les noms et lieux ne sont pas demandés ni exposés publiquement.

## Modifier les textes

Tout est dans `web/src/locales/fr.json` et `wo.json`. Les deux fichiers ont la même structure : modifie la même clé dans les deux.

⚠️ Les textes en wolof sont une première version : **à faire relire par un locuteur natif** avant la mise en ligne. Les chiffres sont à vérifier et mettre à jour à partir des sources citées.

## Mettre en ligne

```bash
cd web
npm run build      # crée le dossier dist/
```

Le dossier `dist/` peut être hébergé gratuitement (Vercel, Netlify, Cloudflare Pages). Ajouter les deux variables `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` dans les réglages de l'hébergeur, et configurer la redirection de toutes les routes vers `index.html` (déjà prévue dans `web/vercel.json` et `web/public/_redirects`).
