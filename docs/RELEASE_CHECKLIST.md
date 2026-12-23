# Checklist de mise en production Pablo

Ne pas fusionner ni publier les règles Firebase avant validation de chaque point.

## Avant toute mise en ligne

- [ ] Confirmer que la PR a passé `npm test` et `npm run build` sur son dernier commit.
- [ ] Tester le parcours propriétaire : création de compte, connexion, création d'un animal, carnet, poids, actes médicaux, export et synchronisation.
- [ ] Tester le parcours éleveur vérifié : navigation Pablo Pro, sauvegarde des informations, création d'une portée, ajout d'un chiot et création d'un passeport.
- [ ] Tester le parcours demandeur : formulaire, demande existante, statut en attente, refus et nouvelle demande.
- [ ] Tester la cession sur deux comptes différents et vérifier qu'un seul peut la récupérer.
- [ ] Tester la reprise après interruption pendant l'import d'une cession.
- [ ] Tester les modes déconnecté / reconnexion et les données locales.
- [ ] Tester les tailles mobile et desktop ainsi que le thème clair/sombre.

## Préparation Firebase

- [ ] Vérifier les documents utilisateurs existants et les champs historiques.
- [ ] Identifier les comptes éleveurs existants et prévoir leur attribution de rôle par un canal administratif de confiance.
- [ ] Tester les règles dans l'émulateur Firebase avant publication.
- [ ] Vérifier les règles des collections `users`, `breeder_access_requests`, `cessions`, `shared_profiles` et `fiches_publiques`.
- [ ] Confirmer que les demandes éleveur sont examinées par une personne autorisée.
- [ ] Prévoir un retour arrière des règles si un parcours légitime est bloqué.

## Dette technique à traiter avant ouverture large

- [ ] Isoler les données Pablo Pro dans une ressource Firestore professionnelle dédiée.
- [ ] Construire un écran d'administration ou un processus d'approbation auditable.
- [ ] Traiter les vulnérabilités npm : audit courant à 10 vulnérabilités, dont 2 critiques ; la mise à niveau Firebase vers 13.x est majeure.
- [ ] Découper progressivement le bundle principal de plus de 500 kB.
- [ ] Vérifier les journaux d'erreurs et les métriques après déploiement.

## Règle de publication

Un déploiement Preview n'est pas une publication Production. La fusion de la PR, le déploiement du code et la publication des règles Firestore sont trois opérations distinctes. Elles doivent être validées séparément.
