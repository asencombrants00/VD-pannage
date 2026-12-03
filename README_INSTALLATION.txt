V DÉPANNAGE — VERSION 6

MODIFICATIONS
- Tarifs publics ajoutés à l’accueil à partir de la grille interne fournie :
  * Déplacement + diagnostic à domicile : 50 € jusqu’à 15 km ; 60 € de 15 à 30 km ; 70 € de 30 à 50 km ; au-delà sur devis.
  * Petit électroménager en atelier : diagnostic de 10 à 40 € selon l’appareil et la panne ; nettoyage/détartrage de 10 à 20 €.
  * Main-d’œuvre de réparation : simple 40 € ; classique 60 € ; complexe 90 € ; heure supplémentaire 60 €/h.
  * Pièces détachées en supplément si nécessaire. Diagnostic distinct du devis de réparation ; aucune réparation avant l’accord du client.
- Suppression des pictogrammes caractères (⌂ et ⚙) dans Nos services.
- Centrage des textes « Votre demande », « Le diagnostic », « Un devis séparé » et de la synthèse des avis.
- Note présentée sous la forme « 5,0 / 5 » puis « 3 avis Google » (dernière donnée communiquée par le propriétaire ; pas encore synchronisée automatiquement).
- Ajout d'un texte sur les bénéfices environnementaux de la réparation, avec lien vers l’ADEME.
- Espace client plus sobre avec un bouton S’inscrire et formulaire d’inscription.

FICHIERS À REMPLACER / AJOUTER DANS LE DÉPÔT GITHUB
- index.html
- services.html
- engagement.html
- espace-client.html
- css/styles.css
- js/client-auth.js
- README_INSTALLATION.txt

À CONSERVER SANS LES ÉCRASER
- CNAME
- google550f0f8343289b2d.html
- images/ et favicon/
- js/script.js (formulaire de demande, calcul de diagnostic et suggestions de communes)
- js/site-refresh.js
- js/client-config.js
- js/client-dashboard.js
- client-dashboard.html
- contact.html et merci.html (non modifiés dans cette mise à jour)
- SUPABASE_SETUP.sql, sitemap.xml, robots.txt

AVIS GOOGLE EN TEMPS RÉEL
La note 5,0 / 5 et les 3 avis sont les dernières données communiquées par le propriétaire. Elles ne s'actualisent pas encore automatiquement. Pour afficher les nouveaux avis en direct sans recopier manuellement les avis, il faut relier un widget à la fiche Google. Une option annoncée gratuite est RepU : https://www.repu.ai/ . Connecter la fiche Google, choisir un affichage (carrousel/widget), copier le code d’intégration et le fournir pour insertion dans index.html, à l’emplacement du commentaire « Intégration du flux d’avis Google ». Ne pas inventer de témoignages ni de note.

ESPACE CLIENT — INSCRIPTION ET CONNEXION
Le formulaire de connexion et le formulaire d’inscription sont intégrés, mais ils ne fonctionneront qu’après configuration de Supabase :
1. Créer un projet Supabase.
2. Dans Settings > API, copier l’URL du projet et la clé publique anon/publishable dans js/client-config.js.
3. Dans Authentication > URL Configuration, définir https://vdepannage.fr comme site URL et autoriser https://vdepannage.fr/espace-client.html comme URL de redirection.
4. Activer les inscriptions e-mail/mot de passe dans Authentication > Providers, si vous souhaitez autoriser les inscriptions publiques.
5. Exécuter SUPABASE_SETUP.sql dans SQL Editor.
6. Créer les lignes de suivi dans client_records en utilisant le user_id du compte client. Les règles RLS permettent à chaque client de lire uniquement ses propres lignes.
Ne jamais mettre de clé service_role dans le site. Tant que l’URL et la clé publique ne sont pas renseignées, les formulaires affichent un message et n’envoient aucun identifiant.

INSTALLATION
1. Extraire le ZIP.
2. Copier les fichiers indiqués en remplaçant seulement les versions correspondantes.
3. Conserver tous les fichiers et dossiers listés dans « À conserver ».
4. Commit changes dans GitHub et attendre la fin de GitHub Pages.
5. Tester l’accueil, les boutons, le formulaire de diagnostic, le calcul du tarif, les liens d’avis et la navigation mobile.
6. Tester l’inscription uniquement après configuration de Supabase.
