# SEGNALE — escape room horror cooperativa (prototipo)

Web app installabile (PWA) per 2–6 giocatori, ognuno col suo telefono.
Pensata per giocare al bar o all'aperto: la "stanza" è dentro i telefoni,
e ogni giocatore vede solo una parte del reparto. Si vince solo parlandosi.

**Stanza 1 — "Reparto 9"** (circa 25–40 minuti): Villa Ermes, 1987. Una bambina scomparsa, una radio e un primario che ha due nomi.

## 1. Provarla subito sul computer (2 minuti, senza account)

```bash
cd segnale
npx serve .            # oppure: python -m http.server 8000
```
Apri l'indirizzo in **più schede dello stesso browser**: ogni scheda è un giocatore.
Finché `js/config.js` è vuoto l'app gira in *modalità test locale* (BroadcastChannel, niente internet).

> ⚠️ Non contiene spoiler qui sotto, ma le soluzioni sono in `js/room-segnale.js`: non aprirlo se vuoi giocarla anche tu!

## 2. Giocare da telefoni diversi (gratis: Firebase Spark)

1. Vai su <https://console.firebase.google.com> → **Aggiungi progetto** (Analytics non serve).
2. Menu **Build → Realtime Database → Crea database** (scegli `europe-west1`), avvia in *modalità bloccata*.
3. Tab **Regole**, incolla e pubblica:
   ```json
   { "rules": { "rooms": { "$code": { ".read": true, ".write": true } } } }
   ```
   (Va bene per giocare tra amici. Per una versione pubblica andrà aggiunta l'autenticazione anonima.)
4. **Impostazioni progetto → Le tue app → icona Web `</>`** → registra l'app e copia l'oggetto `firebaseConfig`.
5. Incolla i valori in `js/config.js` (serve anche `databaseURL`, lo trovi in cima alla pagina del Realtime Database).

## 3. Pubblicarla (gratis: GitHub Pages)

1. Crea un repository su GitHub e carica il contenuto di questa cartella.
2. **Settings → Pages → Deploy from a branch → `main` / root**.
3. Dopo un minuto avrai un link `https://<utente>.github.io/<repo>/`, in HTTPS: è obbligatorio per i sensori su iPhone.

## 4. Installarla sul telefono

- **iPhone:** apri il link in **Safari** → Condividi → **Aggiungi alla schermata Home**.
- **Android:** apri in Chrome → menu ⋮ → **Installa app**.

Prima di iniziare, nella lobby ognuno tocca **🎧 Attiva audio e sensori** (su iPhone serve per l'inclinazione della torcia).

## Come si gioca

- L'host crea la partita e condivide il codice di 4 lettere (o il link con 🔗 Invita).
- Gli strumenti vengono divisi automaticamente in base al numero di giocatori:
  🔦 Torcia UV · 📻 Radio · 📁 Archivio · 🗺️ Mappa · 🖥️ Terminale · 📼 Nastri.
- **Regola d'oro:** non mostrare il tuo schermo. Descrivi.
- 💡 Indizi a scalini (−2 min), codice sbagliato −15 s, timer 40 minuti.
- **Sussurri:** ogni tanto un giocatore a caso riceve un messaggio privato inquietante. Dirlo o no agli altri è una scelta sua.
- **Finale:** tutti devono tenere premuto lo stesso pulsante per 5 secondi.

## Struttura

```
index.html            shell + meta PWA/iOS
css/style.css         tema horror
js/config.js          config Firebase (vuota = test locale)
js/transport.js       rete: stessa API in locale e su Firebase
js/room-segnale.js    TUTTI i contenuti della stanza (testi, enigmi, soluzioni)
js/tools.js           i 6 strumenti
js/fx.js              audio sintetizzato, vibrazione, sensori
js/app.js             home, lobby, partita, finale, arbitro (telefono dell'host)
```

Per creare una nuova stanza: duplica `room-segnale.js` e cambia testi, enigmi e distribuzione degli strumenti.

## Limiti noti del prototipo

- Il telefono dell'host fa da "arbitro" (timer, finale, sussurri): se l'host chiude l'app, il timer non scade finché non rientra.
- Se un giocatore esce a metà partita, il finale (tutti premuti) si blocca finché non rientra con "↩ Rientra nella partita".
- La vibrazione non esiste su iPhone (limite di Safari); audio e torcia sì.
