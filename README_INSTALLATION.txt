V DÉPANNAGE — VERSION 5
Palette : noir / blanc / orange. Page de bienvenue centrée. Accueil resserré avec cartes de diagnostic visibles dès la première partie de la page. Étapes uniquement en texte, sans numéros décoratifs.

FICHIERS À REMPLACER / AJOUTER DANS LE DÉPÔT GITHUB
- index.html
- services.html
- contact.html
- engagement.html
- merci.html
- espace-client.html (nouveau)
- client-dashboard.html (nouveau)
- css/styles.css
- js/site-refresh.js
- js/client-config.js
- js/client-auth.js
- js/client-dashboard.js
- SUPABASE_SETUP.sql (document d'installation)
- robots.txt
- sitemap.xml

À CONSERVER IMPÉRATIVEMENT SANS LES ÉCRASER
- CNAME
- google550f0f8343289b2d.html
- images/ et toutes les images existantes
- favicon/
- js/script.js : script métier actuel, notamment calcul du tarif de diagnostic, formulaire et suggestions de communes.
- tout autre fichier utile au site actuel.

ÉTAPES / NUMÉROTATION
Les numéros décoratifs ont été supprimés des étapes dans l'accueil, la page Nos services et la page Contact. Les nombres utiles restent : téléphone, rayon d'intervention, note/avis et tarifs quand ils seront confirmés.

TARIFS SUR L'ACCUEIL — MONTANTS À CONFIRMER
Les deux offres de diagnostic sont mises en avant dès l'accueil : gros électroménager à domicile et petit électroménager en atelier. Les montants exacts n'ont pas été ajoutés car le fichier js/script.js d'origine, qui calcule le prix selon la commune, n'a pas été fourni. Aucun tarif n'a été inventé. Les boutons conduisent au formulaire / calculateur existant ; les montants exacts pourront être affichés dans les cartes dès réception du script.js original ou du barème de tarifs.

AVIS GOOGLE EN TEMPS RÉEL
La page contient un emplacement dédié au flux d'avis. Elle affiche actuellement le dernier récapitulatif communiqué par le propriétaire (5,0/5 et 3 avis), qui n'est pas une synchronisation en direct. Pour l'actualisation automatique des avis et de la note, créez un widget d'avis relié à la fiche Google V Dépannage (par exemple RepU), puis collez le code d'intégration fourni par ce service dans index.html à l'emplacement commenté près de la section Avis Google. Une fois le widget installé, supprimez/masquez le récapitulatif statique pour éviter un doublon.

ESPACE CLIENT — BACKEND À ACTIVER
Les pages de connexion et de suivi sont préparées avec Supabase. GitHub Pages seul ne gère pas les comptes/mots de passe ou les données privées. La connexion n'est pas active tant que Supabase n'a pas été configuré.
1. Créer un projet Supabase.
2. Dans Settings > API, copier l'URL du projet et la clé publique anon/publishable.
3. Les placer dans js/client-config.js. Ne jamais mettre une clé service_role dans le site.
4. Dans Supabase Auth, créer/inviter les comptes clients (pas d'inscription publique).
5. Exécuter SUPABASE_SETUP.sql dans le SQL Editor.
6. Ajouter les lignes des clients dans public.client_records avec leur user_id. Les règles RLS limitent l'accès à chaque utilisateur connecté.
Le suivi actuellement préparé affiche des demandes/états. L'envoi de documents et les paiements ne sont pas inclus.

INSTALLATION
1. Extraire le ZIP.
2. Copier les fichiers aux emplacements indiqués ci-dessus.
3. Ne pas supprimer CNAME, le fichier de vérification Google, images/, favicon/ ou js/script.js.
4. Commit et attendre la fin de GitHub Pages.
5. Tester le site sur ordinateur et mobile, le menu, la demande de diagnostic et le calcul des tarifs.
6. Brancher le widget d'avis et Supabase seulement après avoir les accès/code d'intégration.
