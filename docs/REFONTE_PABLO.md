# Refonte Pablo — vision produit et plan d'exécution

Version : 1.0  
Branche : `refonte/pablo-ecosystem`  
Statut : cadrage initial — aucune donnée utilisateur ni fonctionnalité de production modifiée.

## 1. Vision

Pablo devient une plateforme unique dédiée à la vie de l'animal, de son quotidien à son suivi professionnel.

La plateforme s'organise autour d'un compte, d'un dossier animal partagé selon les autorisations et de trois espaces complémentaires :

- **Pablo** : espace propriétaire.
- **Pablo Pro** : espace éleveur et professionnel animalier.
- **Pablo Connect** : services et échanges entre propriétaires et professionnels.

Principe directeur : une seule source de vérité pour chaque animal, des vues adaptées à chaque rôle, et des permissions explicites.

## 2. Publics et propositions de valeur

### Propriétaires
- Centraliser identité, documents et informations importantes de chaque animal.
- Suivre santé, poids, alimentation, activité, éducation et dépenses.
- Recevoir des rappels configurables et conserver un historique exportable.
- Utiliser Hey Pablo pour obtenir des informations générales prudentes, sans diagnostic ni prescription vétérinaire.

### Éleveurs
- Gérer élevage, reproducteurs, portées et chiots.
- Suivre poids, soins, documents et étapes de développement.
- Préparer les dossiers de départ et transmettre un carnet au nouveau propriétaire.
- Contrôler précisément les informations partagées après une cession.

### Professionnels animaliers
- Disposer d'une fiche professionnelle vérifiable.
- Présenter les services, zones d'intervention et disponibilités.
- Recevoir des demandes de contact consenties.
- Accéder uniquement aux informations qu'un propriétaire a explicitement partagées.

## 3. Architecture fonctionnelle cible

### Socle commun
- Authentification et gestion du compte.
- Profils et rôles : propriétaire, éleveur, professionnel, administrateur.
- Dossier animal et documents.
- Centre de notifications et rappels.
- Gestion des consentements, invitations et partages.
- Historique des actions sensibles.

### Espace propriétaire
- Tableau de bord : prochaines échéances, résumé santé, actions rapides.
- Mes animaux : profil, documents, personnes autorisées.
- Santé : événements, traitements saisis par l'utilisateur, allergies déclarées, vétérinaire, urgences.
- Bien-être : poids, alimentation, activité et éducation.
- Budget : dépenses et exports.
- Hey Pablo : assistant spécialisé, limites vétérinaires visibles.

### Espace Pablo Pro
- Vue élevage et établissements.
- Fiches reproducteurs.
- Portées et suivi individuel des jeunes animaux.
- Registre, événements et documents.
- Cessions et transfert sécurisé du dossier.
- Gestion des collaborateurs et niveaux d'accès à prévoir.

### Espace Connect
- Annuaire de professionnels.
- Fiches détaillées et services.
- Demandes de contact et suivi des échanges.
- Partage temporaire ou révocable d'un dossier animal.
- À terme : rendez-vous, partenaires et services complémentaires, après validation du modèle économique et des obligations applicables.

## 4. Navigation cible

Navigation principale proposée :
1. Vue d'ensemble
2. Mes animaux
3. Santé & bien-être
4. Hey Pablo
5. Pablo Pro (visible selon le rôle)
6. Connect
7. Documents
8. Paramètres

Sur mobile, conserver les actions les plus fréquentes dans une barre de navigation basse et placer les actions secondaires dans des vues dédiées.

## 5. Direction artistique

- Identité chaleureuse, premium et accessible ; éviter l'esthétique clinique froide.
- Palette de base : ivoire / sable, charbon doux et accent ambre ou cuivre.
- Typographie très lisible ; réserver une police éditoriale aux titres.
- Cartes sobres, hiérarchie visuelle forte, espaces généreux.
- États explicites : à jour, à prévoir, en retard, partagé.
- Priorité absolue à la lisibilité mobile et à l'accessibilité.
- Le logo et les éléments de marque existants sont conservés provisoirement jusqu'à validation d'une nouvelle identité.

## 6. Principes techniques

L'application actuelle est une PWA Vite avec Firebase Auth, Firestore, API Vercel, Hey Pablo via Groq et génération d'avatar via OpenAI.

La refonte doit préserver cette base tant qu'un audit n'a pas démontré la nécessité de la remplacer.

Cible de structuration :
- `src/app/` : initialisation et composition.
- `src/auth/` : session, rôles et accès.
- `src/domain/pets/` : modèle et règles du dossier animal.
- `src/domain/health/` : santé et rappels.
- `src/domain/breeding/` : élevage, portées et cessions.
- `src/domain/sharing/` : invitations, consentements et révocation.
- `src/services/` : Firebase, API, notifications et stockage.
- `src/features/` : écrans métier.
- `src/ui/` : composants et design system.

Ne pas déplacer massivement le code avant d'avoir des tests de caractérisation des parcours existants. L'ancien stockage local et les documents Firestore doivent rester lisibles pendant la transition.

## 7. Sécurité, confidentialité et confiance

- Refuser par défaut tout accès inter-utilisateur.
- Vérifier les droits côté serveur et dans les règles Firestore ; masquer un bouton ne constitue pas une autorisation.
- Partage limité à un animal, à des données définies et à une durée explicite.
- Révocation possible par le propriétaire.
- Ne pas exposer les clés Groq ou OpenAI dans le navigateur.
- Journaliser les actions sensibles sans enregistrer inutilement de données médicales.
- Distinguer clairement information générale et conseil vétérinaire ; ne jamais présenter Hey Pablo comme un vétérinaire.
- Prévoir export, suppression et gestion du consentement.

## 8. Plan de livraison

### Phase 0 — Audit et sécurisation
- Cartographier les écrans, fonctions, collections Firestore et clés localStorage.
- Vérifier les règles Firestore, les API et les flux de cession/partage.
- Établir des tests de non-régression et un état de référence build/test.
- Identifier les données et fonctionnalités à préserver.

**Critère de sortie :** inventaire validé et aucun parcours critique inconnu.

### Phase 1 — Fondations UX et design system
- Définir tokens, typographie, boutons, champs, cartes, navigation et responsive.
- Reconcevoir le shell applicatif et le tableau de bord.
- Tester les parcours principaux sur mobile et desktop.

**Critère de sortie :** navigation cohérente, accessible et utilisable sans régression métier.

### Phase 2 — Espace propriétaire
- Recomposer animaux, santé, bien-être, documents et Hey Pablo.
- Simplifier les saisies et les rappels.
- Préserver les données existantes et les exports.

### Phase 3 — Pablo Pro
- Recomposer élevage, reproducteurs, portées, suivi individuel et cessions.
- Clarifier les documents et le transfert au propriétaire.

### Phase 4 — Pablo Connect
- Construire annuaire, profils professionnels et demandes de contact.
- Ajouter partage de dossier avec consentement granulaire et révocation.
- Reporter les fonctions transactionnelles jusqu'à validation juridique et opérationnelle.

### Phase 5 — Qualité et lancement
- Tests fonctionnels, sécurité, accessibilité et performance.
- Vérification PWA, SEO, analytics et observabilité.
- Déploiement progressif avec possibilité de retour arrière.

## 9. Garde-fous de réalisation

- Travailler exclusivement sur la branche de refonte jusqu'à validation.
- Ne jamais écraser la production ni migrer des données réelles sans sauvegarde et plan de retour arrière.
- Ne pas inventer de données de santé ou de pedigrees.
- Ne pas annoncer une fonctionnalité Connect comme disponible avant sa livraison.
- Chaque lot doit passer les contrôles qualité, tests et build.
- Documenter les changements de schéma et prévoir la compatibilité ascendante.

## 10. Première tranche à réaliser

1. Établir l'inventaire des écrans et de leurs dépendances JavaScript.
2. Ajouter des tests de caractérisation des parcours de connexion, création/sélection d'animal, carnet, chat, élevage et cession.
3. Définir le design system sous forme de tokens CSS sans changer encore les comportements.
4. Construire le nouveau shell de navigation dans une vue isolée.
5. Migrer un écran à la fois, en commençant par le tableau de bord.
