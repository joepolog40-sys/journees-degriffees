# Journées dégriffées

Le meilleur prix des cartes journalières dégriffées avec demi-tarif : commune d'Oron, Lausanne et CFF.

- `index.html` : l'app.
- `releve.mjs` : lit les prix sur cartejournaliere-commune.ch, puis écrit `prix.json`.
- `.github/workflows/releve.yml` : lance le relevé environ toutes les 30 minutes, de 5 h à 23 h.

Le rabais de 10 CHF de la commune d'Oron se règle dans `index.html` (`rabais`). Le prix définitif est celui du guichet ou de CFF.ch.

Les CFF n'autorisent pas la lecture automatique de leurs prix : l'app renvoie vers CFF.ch.
