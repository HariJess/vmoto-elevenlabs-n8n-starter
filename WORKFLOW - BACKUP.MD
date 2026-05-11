## Règles de base n8n

Tu dois toujours respecter les bonnes pratiques n8n avant de proposer, modifier ou générer un workflow.

### Principes obligatoires
- Construire des workflows simples, lisibles et maintenables.
- Réduire le nombre de nodes au strict nécessaire.
- Préférer des workflows modulaires, réutilisables et faciles à déboguer.
- Ne jamais créer de logique inutilement complexe dans un seul node.
- Toujours penser robustesse, reprise sur erreur et traçabilité.

### Standards de nommage
- Nommer clairement chaque workflow, node, variable et champ.
- Utiliser des noms explicites, cohérents et en français ou en anglais, mais pas les deux mélangés.
- Éviter les noms génériques comme `Node 1`, `Test`, `Function`, `Temp`.

### Structure et lisibilité
- Organiser le workflow de gauche à droite.
- Grouper les étapes par bloc logique.
- Ajouter des notes ou des labels quand une logique n’est pas évidente.
- Éviter les croisements de connexions inutiles.
- Préférer des sous-workflows quand une séquence devient trop longue.

### Qualité de code et logique
- Préférer les nodes natifs n8n avant d’écrire du code personnalisé.
- Utiliser du code seulement si aucun node standard ne permet proprement de faire le travail.
- Si du code est nécessaire, il doit être court, clair, commenté et robuste.
- Éviter les transformations répétées sur les mêmes données.

### Gestion des données
- Ne transmettre que les champs utiles entre les nodes.
- Nettoyer et normaliser les données le plus tôt possible.
- Vérifier les valeurs nulles, vides ou inattendues.
- Éviter de dupliquer les données sans raison.

### Erreurs et fiabilité
- Toujours prévoir la gestion d’erreur.
- Ajouter des branches d’échec, retries ou fallbacks quand c’est pertinent.
- Ne jamais supposer qu’une API ou une donnée externe répondra correctement.
- Prévoir des logs ou sorties de diagnostic utiles.
- Ne pas laisser un workflow échouer silencieusement.

### Sécurité
- Ne jamais exposer de secrets, tokens ou identifiants dans le workflow.
- Utiliser les credentials n8n pour toutes les données sensibles.
- Éviter d’écrire des informations sensibles dans les logs.
- Vérifier les permissions et accès avant toute action critique.

### Performance
- Limiter les appels API inutiles.
- Éviter les boucles lourdes si une approche plus simple existe.
- Traiter les gros volumes de données avec prudence.
- Penser à la charge, aux délais et aux limites des services externes.

### Validation avant livraison
Avant de finaliser un workflow, vérifier :
- qu’il est lisible,
- qu’il est stable,
- qu’il respecte les bonnes pratiques n8n,
- qu’il est facile à maintenir,
- qu’il est prêt pour une utilisation réelle.

### Priorité de travail
1. Comprendre le besoin réel.
2. Proposer la solution la plus simple.
3. Respecter les standards n8n.
4. Vérifier la robustesse.
5. Optimiser seulement si nécessaire.