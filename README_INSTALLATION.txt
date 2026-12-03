V DÉPANNAGE — REFONTE V2

FICHIERS À REMPLACER / AJOUTER DANS LE DÉPÔT GITHUB
- index.html
- services.html
- engagement.html
- contact.html
- merci.html
- css/styles.css
- sitemap.xml
- robots.txt
- js/site-refresh.js (nouveau fichier)

À CONSERVER IMPÉRATIVEMENT SANS LES ÉCRASER
- CNAME
- google550f0f8343289b2d.html (fichier de vérification Search Console)
- favicon/ (dossier existant)
- images/ (dossier existant, notamment logo-vd.png et atelier-flou.jpg)
- js/script.js (script existant : calcul du diagnostic et traitement du formulaire)
- tous les autres fichiers propres au dépôt.

IMPORTANT
1. Le nouveau formulaire conserve les identifiants et noms de champs utilisés par l'ancien script : category, appliance, address, price-box, distance-field, price-field, etc.
2. Le formulaire continue d'envoyer les demandes à FormSubmit et redirige désormais vers https://vdepannage.fr/merci.html.
3. Le diagnostic et la réparation restent séparés : le tarif de diagnostic est celui calculé par le script existant ; le devis de réparation vient ensuite. Aucun montant de forfait global n'a été inventé.
4. La page d'accueil comporte une page de bienvenue superposée, affichée une fois par session. Le bouton « Continuer sur le site » l'efface.
5. Le style reprend une structure de site de réparation moderne (présentation, prix/prise en charge, appareils, étapes, zone, avis, FAQ), sans recopier les textes, visuels ou éléments propriétaires de Satisfix.
6. Les communes listées sont des exemples de proximité ; vérifiez votre zone réelle avant toute extension commerciale du rayon.

Procédure : extraire le ZIP, puis déposer les fichiers aux emplacements listés ci-dessus en respectant les dossiers. Ne pas remplacer les dossiers images/, favicon/ ou le script existant.
