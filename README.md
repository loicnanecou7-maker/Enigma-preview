# ENIGMA — simulation de plateforme d'investigation
Prototype front-end sans inscription ni paiement réel.

## Démarrer
Node.js 20+ : \`npm install\`, puis \`npm run dev\`. Vérifier la compilation avec \`npm run build\`.

## Parcours
1. Explorer le catalogue et ouvrir un dossier.
2. Cliquer sur « Accéder au dossier complet » puis confirmer la simulation.
3. Consulter les indices, les sources, la chronologie, les contacts et les questions.
4. Ouvrir le copilote IA, choisir A/B/C/D et copier son prompt autonome.
5. Ouvrir Mon laboratoire pour retrouver les notes et hypothèses.
6. Dans le pied de page, activer « Mode propriétaire · simulation » pour ajouter une énigme ou un indice.
7. Vérifier le centre de notifications après publication.

## Limites de cette version
- Aucun compte utilisateur ni authentification.
- Le mode propriétaire est volontairement accessible et n'est PAS sécurisé.
- Déblocages, notes, favoris et notifications sont stockés dans le localStorage du navigateur.
- Aucun paiement, email ou push réel.
- Deux fiches sont fictives et explicitement signalées. La fiche Millennium renvoie aux sources institutionnelles du Clay Mathematics Institute ; revérifier statut et règles avant participation.
- Le prompt est copiable mais la recherche web en direct dépend de l'IA utilisée.

## Production ultérieure
Ajouter Supabase Auth/Postgres/RLS, rôle propriétaire côté serveur, stockage privé, Stripe avec webhooks signés, emails transactionnels, notifications réelles, audit logs, sauvegardes et tests de sécurité. Ne jamais utiliser le mode simulation comme protection de production.

Le workflow GitHub Actions compile le projet à chaque push/PR. Connecter le dépôt à Vercel (build \`npm run build\`, sortie \`dist\`) pour obtenir une URL publique de prévisualisation.
