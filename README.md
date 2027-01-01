# Mon organisation

Un organiseur de vie en 3D : tâches, examens, cours, planning, chrono et alarmes. Les données restent dans le navigateur de chaque personne. Un petit serveur (`serveur/`) sert seulement aux services que la personne demande : rappels par mail, lettres, calendriers et synchronisation. La synchronisation est chiffrée de bout en bout.

## Activer Google Agenda et Gmail

1. Sur [Google Cloud](https://console.cloud.google.com/), crée un projet, puis active « Google Calendar API » et « Gmail API ».
2. Dans « Google Auth Platform », remplis le nom du site et ajoute ton adresse dans les utilisateurs de test.
3. Crée un client OAuth de type « Application Web ». Dans « Origines JavaScript autorisées », mets l'adresse exacte du site, par exemple `https://organisation.exemple.fr`.
4. Copie l'identifiant client (il finit par `.apps.googleusercontent.com`) dans `config.js`. Cet identifiant est public. N'ajoute jamais le « code secret » dans ce dépôt.

Tant que Google n'a pas validé l'application, seuls les utilisateurs de test (100 au maximum) peuvent se connecter.

## Essayer sur son ordinateur

```
python -m http.server 8000
```

## Crédits

Voix française : Siwis (CC BY 4.0, https://datashare.is.ed.ac.uk/handle/10283/2353) avec Piper (MIT), téléchargée par le navigateur depuis Hugging Face quand la personne le demande.

Personnages : VALID avatars, licence MIT (`perso/licence.txt`). 3D : three.js, licence MIT.
