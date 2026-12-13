# SEGNALE — escape room horror cooperativa (prototipo)

Web app installabile (PWA) per 2–6 giocatori, ognuno col suo telefono.
Pensata per giocare al bar o all'aperto: la "stanza" è dentro i telefoni,
e ogni giocatore vede solo una parte del reparto. Si vince solo parlandosi.

**Stanza 1 — "Reparto 9"** (circa 35–50 minuti): Villa Ermes, 1987. Una bambina scomparsa, una radio e un primario che ha due nomi.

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

1. **Lobby:** l'host crea la partita e condivide il codice di 4 lettere (o il link con 🔗 Invita).
2. **Prologo:** squilla il telefono a tutti. È Agnese: racconta la storia e dà il primo indizio. Poi c'è il briefing (obiettivo, strumenti, regole).
3. **Pronti:** il tempo (50 minuti) parte solo quando tutti hanno premuto "Sono pronto/a", con un conto alla rovescia sincronizzato.
4. **Strumenti divisi in base al numero di giocatori:** 🔦 Torcia UV · 📻 Radio con antenna/bussola · 📁 Archivio · 🗺️ Mappa · 🖥️ Terminale con disco cifrario · 📼 Nastri.
5. **Regola d'oro:** non mostrare il tuo schermo. Descrivi.

Gli enigmi, senza spoiler:
- **Il cancello:** cercare al buio con la luce UV e mettere insieme le informazioni.
- **Il blackout:** gli interruttori sono divisi tra tutti i telefoni e vanno accesi in un ordine preciso entro 12 secondi. Un errore e si ricomincia.
- **Il segnale:** una lettera cifrata da decifrare col disco, e un'antenna da puntare davvero nella direzione giusta, girando su sé stessi col telefono.
- **Il nome:** scritto allo specchio, ma nel reparto ci sono due persone con quel nome. Un errore costa 60 secondi.
- **Il finale:** tutti tengono premuto per 7 secondi, mentre lui prova a convincervi a lasciare.

Ci sono anche i **sussurri**: ogni tanto un giocatore a caso riceve un messaggio privato. Dirlo agli altri o no è una scelta sua.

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
