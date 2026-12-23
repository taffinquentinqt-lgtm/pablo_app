# Modèle d'accès et de sécurité Pablo

## Principes

- Un compte Firebase Auth identifie une personne.
- Un compte propriétaire utilise l'espace personnel et ses propres données.
- Pablo Pro est un espace à rôle : la présence d'un bouton ou d'un champ côté navigateur ne confère jamais le rôle.
- Pablo Connect est une fonctionnalité de découverte et de partage qui doit rester distincte des droits d'administration de Pablo Pro.
- Les données d'un animal ne sont partagées qu'avec un consentement explicite, limité et révocable.

## Accès à Pablo Pro

1. Un utilisateur connecté soumet une demande dans `breeder_access_requests/{uid}`.
2. Firestore autorise uniquement la création d'une demande `pending` appartenant à l'utilisateur authentifié. Le client ne peut ni modifier ni supprimer la demande.
3. Un opérateur autorisé vérifie les éléments hors du client et attribue le rôle via un environnement administratif de confiance (Firebase Admin SDK / console projet).
4. Le rôle effectif est `users/{uid}.breederAccess === true`.
5. Les règles Firestore vérifient ce rôle côté serveur pour les opérations réservées aux éleveurs.

Le navigateur ne doit jamais pouvoir créer, modifier ou supprimer `breederAccess`, `accountRole` ou `role`. L'interface masque les fonctions professionnelles pour l'expérience utilisateur, mais la règle Firestore est la véritable barrière de sécurité.

## Cessions de chiots

- La création d'un passeport de cession est réservée à un compte éleveur vérifié.
- Un acheteur connecté peut lire un passeport non réclamé pour récupérer le carnet.
- La récupération utilise une transaction Firestore : deux comptes ne peuvent pas revendiquer simultanément le même passeport.
- L'import local utilise un identifiant déterministe basé sur la cession afin qu'une nouvelle tentative ne crée pas de doublon.
- Après revendication, le client ne peut modifier que `claimed`, `claimedBy` et `claimedAt`, pas les informations du chiot ou de l'éleveur.

## Publication

Les règles présentes dans ce dépôt sont des règles préparées pour revue. Un commit Git ne les publie pas dans Firebase. Avant toute publication :
- tester les scénarios propriétaire, éleveur vérifié, demande en attente, acheteur et compte non connecté dans l'émulateur Firestore ;
- vérifier les anciennes données de `users`, `cessions` et `shared_profiles` ;
- confirmer le flux de validation des demandes éleveur ;
- publier les règles dans un changement séparé et surveillé.

## Limites actuelles connues

- L'approbation des demandes n'est pas encore automatisée dans l'application : elle nécessite une action d'administration de confiance.
- Les anciens comptes éleveurs devront recevoir le champ `breederAccess: true` via un processus administratif de confiance avant l'ouverture de Pablo Pro.
- Les données métier Pro par animal sont encore synchronisées comme champs du document propriétaire `users/{uid}`. Elles restent privées au propriétaire, mais les règles actuelles ne séparent pas chaque champ Pro dans une ressource dédiée. Une migration vers une sous-collection professionnelle est nécessaire avant de prétendre à une isolation Firestore complète de toutes les données Pro.
- L'application n'expose pas encore de journal d'audit des décisions d'approbation.
- Les règles de partage de profil existantes doivent être revues avec le parcours réel de consultation avant de modifier leur portée.
- La détection d'un rôle dans l'interface ne remplace jamais les règles Firestore ni la validation des API serveur.
- L'audit npm du 23 décembre 2026 signale 10 vulnérabilités dans l'arbre installé (1 modérée, 7 élevées, 2 critiques). Certaines corrections sont disponibles via des mises à jour mineures, mais Firebase demande un passage majeur vers 13.x. Ne pas appliquer une mise à niveau majeure sans vérifier les parcours Auth, Firestore, Messaging et le build. Dependabot est activé pour proposer les mises à jour.
