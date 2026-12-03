V DÉPANNAGE — ESPACE ADMINISTRATEUR (BÊTA À CONFIGURER)
=====================================================

CE QUE CE PACK AJOUTE
---------------------
- Un petit lien « Connexion admin » en bas de la page Espace client.
- Une seule page administration.html : mot de passe, puis code e-mail à 6 chiffres.
- Un panneau privé pour modifier certains textes de l'accueil, de la page Services et de la page Engagement.
- Un réglage pour désactiver les animations, garder des animations discrètes ou activer des lueurs orange discrètes.
- Une galerie : ajout et suppression de photos avec légende et texte alternatif.
- Les contenus sont enregistrés dans Supabase et rechargés sur le site. Les pages gardent leur apparence actuelle par défaut.

IMPORTANT : CE N'EST PAS ENCORE ACTIF
--------------------------------------
Le pack contient le code du site et la partie serveur, mais il ne peut pas être sécurisé ni fonctionner avant la configuration de TON projet Supabase et de l'envoi d'e-mails. Ne considère pas l'administration comme opérationnelle avant d'avoir effectué les étapes ci-dessous et testé une connexion complète.

L'adresse administrateur prévue est : vicenzo.mtln@gmail.com
C'est l'adresse que tu avais indiquée pour ton compte Google. Si tu veux une autre adresse, remplace-la aux trois endroits signalés à la fin de ce guide AVANT d'exécuter le SQL et de déployer la fonction.

1 — CONFIGURER SUPABASE
-----------------------
Si tu n'as pas encore de projet : crée-en un sur https://supabase.com/dashboard

Dans Settings > API, récupère :
- l'URL du projet ;
- la clé publique (anon ou publishable).

Dans ton dépôt, ouvre js/client-config.js. Garde le reste de sa configuration et renseigne-le ainsi :

window.VD_SUPABASE_CONFIG = {
  url: "https://TON-PROJET.supabase.co",
  anonKey: "TA_CLE_PUBLIQUE"
};

Seule la clé publique doit être présente dans ce fichier. NE METS JAMAIS dans le site :
- service_role ou une clé secrète Supabase ;
- la clé API Resend ;
- OTP_PEPPER.

2 — CRÉER LE COMPTE ADMINISTRATEUR UNIQUE
-----------------------------------------
Dans Supabase > Authentication > Users, crée ou invite manuellement l'adresse administrateur définie plus haut.
Définis un mot de passe fort et confirme l'adresse e-mail. Ne crée pas de bouton d'inscription administrateur public : le compte admin doit être créé uniquement depuis le tableau de bord Supabase.

Les clients gardent leur propre inscription dans l'espace client. Seule l'adresse administrateur autorisée par le serveur pourra ouvrir le back-office.

3 — CRÉER LES TABLES ET LES RÈGLES DE SÉCURITÉ
----------------------------------------------
Dans Supabase > SQL Editor, ouvre supabase/admin-setup.sql, colle tout son contenu et exécute-le une seule fois.
Ce script crée :
- la table des textes du site ;
- la table de galerie ;
- le bucket d'images ;
- les tables internes de codes e-mail et de sessions vérifiées ;
- les règles RLS qui interdisent les modifications sans session admin vérifiée.

4 — CONFIGURER L'ENVOI DU CODE PAR E-MAIL
-----------------------------------------
L'envoi du code utilise Resend depuis une Edge Function. Crée un compte sur https://resend.com et vérifie ton domaine d'expédition (idéalement vdepannage.fr) en ajoutant les enregistrements DNS demandés par Resend.

Dans Supabase > Edge Functions > Secrets, ajoute les secrets suivants :
- ADMIN_EMAIL = vicenzo.mtln@gmail.com
- RESEND_API_KEY = ta clé privée Resend
- MAIL_FROM = V Dépannage <securite@vdepannage.fr> (uniquement après vérification de ce domaine dans Resend)
- OTP_PEPPER = une longue valeur aléatoire privée (au moins 32 caractères)

Ne transmets jamais RESEND_API_KEY ou OTP_PEPPER dans le chat et ne les mets pas dans GitHub.

5 — DÉPLOYER LA FONCTION DE VÉRIFICATION
----------------------------------------
Déploie la fonction Supabase nommée exactement « admin-otp » avec le fichier :
supabase/functions/admin-otp/index.ts

Dans les paramètres de cette fonction, laisse la vérification JWT activée (verify_jwt = true). Le fichier supabase/config.toml indique également ce réglage.

Si tu utilises Supabase CLI :
  supabase functions deploy admin-otp

Les variables d'environnement Supabase du projet (URL et clé serveur) sont fournies à l'Edge Function par Supabase. La clé serveur n'est jamais utilisée dans les pages du site.

6 — AJOUTER LES FICHIERS AU DÉPÔT GITHUB
---------------------------------------
Depuis ce pack, copie les fichiers et dossiers en conservant exactement cette structure :

À REMPLACER :
- espace-client.html
- index.html
- services.html
- engagement.html

À AJOUTER :
- administration.html
- css/admin-tools.css
- css/site-cms.css
- js/admin.js
- js/site-cms.js
- supabase/admin-setup.sql (garde-le comme documentation après l'avoir exécuté)
- supabase/config.toml
- supabase/functions/admin-otp/index.ts

À CONSERVER SANS LES ÉCRASER :
- css/styles.css (la feuille de style actuelle du site)
- js/script.js (formulaire de diagnostic et calcul des tarifs)
- js/site-refresh.js
- js/client-config.js (sauf pour y renseigner l'URL et la clé publique)
- js/client-auth.js, js/client-dashboard.js et les pages client déjà utilisées
- images/, favicon/, CNAME, le fichier Google de validation, sitemap.xml, robots.txt
- contact.html et merci.html

Les modifications faites à index.html, services.html et engagement.html ajoutent seulement des repères de texte, le script de lecture des données et un emplacement de galerie masqué par défaut. Sans configuration Supabase, le contenu HTML de base reste visible et la galerie reste masquée.

7 — TESTER AVANT DE COMMUNIQUER L'ACCÈS
---------------------------------------
- Ouvre https://vdepannage.fr/espace-client.html : le lien « Connexion admin » doit apparaître discrètement en bas.
- Clique dessus : la page administration.html doit s'ouvrir.
- Connecte-toi avec l'adresse administrateur et le mot de passe Supabase.
- Le code à 6 chiffres doit arriver sur l'adresse administrateur ; il expire après 5 minutes et le back-office reste autorisé 45 minutes.
- Modifie un texte, enregistre, actualise la page publique et vérifie le changement.
- Active la galerie, ajoute une photo et vérifie son affichage sur l'accueil.
- Teste aussi une connexion avec une autre adresse : elle doit être refusée.

COMMENT L'ADMINISTRATION FONCTIONNE
-----------------------------------
Le back-office permet d'éditer les champs prévus dans le formulaire, le réglage d'animation et la galerie. Il ne s'agit pas d'un éditeur libre de code ni d'un constructeur drag-and-drop : la structure, les couleurs de marque, les tarifs calculés et les éléments non exposés dans le panneau restent ceux du site. Cela évite de casser la mise en page par erreur.

L'authentification est protégée par mot de passe + code e-mail envoyé par une Edge Function. Supabase Auth ne propose pas l'e-mail comme facteur MFA natif dans son API MFA standard (les facteurs natifs documentés sont TOTP et téléphone) ; le code e-mail de ce pack est donc géré côté serveur et vérifié avant d'autoriser toute écriture dans les tables et le stockage.
