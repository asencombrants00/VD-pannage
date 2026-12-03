V DÉPANNAGE — REFONTE V3 (NOIR / BLANC / ORANGE)

FICHIERS À REMPLACER / AJOUTER DANS LE DÉPÔT GITHUB
- index.html
- services.html
- engagement.html
- contact.html
- merci.html
- css/styles.css
- js/site-refresh.js (nouveau fichier)
- robots.txt
- sitemap.xml

À CONSERVER IMPÉRATIVEMENT SANS LES ÉCRASER
- CNAME
- google550f0f8343289b2d.html (vérification Search Console)
- images/ (logo-vd.png et images existantes)
- favicon/ (favicons existants)
- js/script.js (script métier actuel : formulaire, calcul du diagnostic, suggestions de commune)
- tous les autres fichiers propres au dépôt.

CE QUI CHANGE
- Page de bienvenue courte, centrée, affichée une fois par session.
- Site compact et centré : noir, blanc et orange uniquement.
- Cartes de diagnostic, appareils, fonctionnement, zone d’intervention, avis Google et FAQ.
- Navigation responsive et animations discrètes d’apparition / survol.
- Formulaire conservé avec ses identifiants, champs et endpoint FormSubmit.

TARIFS
Les montants exacts du diagnostic ne sont pas inscrits en dur : le formulaire conserve le calcul existant par commune / type d’appareil. Les cartes de la page d’accueil renvoient vers le formulaire pour afficher le tarif applicable avant l’envoi. Ne remplacez pas js/script.js.

AVIS GOOGLE AUTOMATIQUES
La section Avis Google est préparée mais le flux automatique n’est pas encore connecté. Pour rester à 0 €, créez un widget gratuit RepU (https://www.repu.ai/), connectez-le à la fiche Google V Dépannage, choisissez un carrousel en thème sombre puis copiez le code d’intégration fourni. Collez le script dans index.html à l’emplacement commenté près de </body>. Le forfait gratuit affiche jusqu’aux 30 derniers avis, s’actualise automatiquement et conserve la mention « Powered by RepU » selon les informations de son éditeur.

FORMULAIRE
Le formulaire conserve le script js/script.js et ses identifiants de champ : category, appliance, address, price-box, distance-field, price-field, etc. Le retour après envoi pointe sur https://vdepannage.fr/merci.html.

INSTALLATION
1. Extraire le ZIP.
2. Copier les fichiers aux emplacements listés ci-dessus en respectant les dossiers css/ et js/.
3. Ne pas supprimer ni remplacer images/, favicon/, CNAME, le fichier de validation Google ou js/script.js.
4. Commit puis attendre la fin de GitHub Pages.
5. Tester le site sur ordinateur et mobile, ainsi que l’envoi d’une demande de diagnostic.

IMPORTANT
Les communes sont des exemples proches dans un rayon d’environ 25 km, à confirmer selon vos conditions réelles d’intervention. Aucun délai 24/48h, garantie d’un an, agrément ou tarif fixe n’est revendiqué sans confirmation explicite.
