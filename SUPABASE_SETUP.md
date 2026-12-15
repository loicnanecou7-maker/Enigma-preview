# Activation des réponses et de l'administration ENIGMA

La base de données sécurisée est préparée dans `supabase/migrations/202612150001_enigma_members_and_submissions.sql`.

## Ce que crée la migration
- Un profil par compte inscrit, avec rôle `member` ou `admin`.
- Une table `submissions` pour enregistrer les réponses, l'énigme, la date, le statut de traitement et la note privée d'administration.
- Une table `memberships` pour le statut d'abonnement : gratuit, actif, paiement en retard, annulé ou expiré.
- Des règles Row Level Security : un membre ne lit que ses propres réponses et son propre abonnement ; un administrateur peut consulter les réponses et abonnements de tous les membres.
- Les membres ne peuvent pas s'attribuer Premium ni modifier le rôle administrateur.

## Mise en service requise
1. Créer un projet Supabase et exécuter cette migration dans SQL Editor.
2. Configurer `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` dans les variables d'environnement de Vercel.
3. Créer ton compte ENIGMA puis promouvoir ce compte en administrateur depuis SQL Editor :
   `update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'TON_EMAIL');`
4. Connecter le formulaire de dépôt et l'écran d'administration à Supabase Auth et aux tables ci-dessus.
5. Pour les paiements, brancher Stripe Checkout et un webhook serveur vérifiant la signature Stripe avant toute modification de `memberships`.

**Important :** cette migration prépare le stockage et les permissions, mais ne rend pas à elle seule le site connecté. Le formulaire actuel de préparation télécharge encore un fichier local ; il ne transmet pas les réponses au serveur. Ne pas annoncer la collecte réelle avant le raccordement du formulaire, de l'authentification et du tableau d'administration.
