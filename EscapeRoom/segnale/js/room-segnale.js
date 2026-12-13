/* =========================================================
   SEGNALE — Stanza 1: "Reparto 9"
   Tutti i contenuti della stanza sono DATI: per creare una
   nuova stanza si copia questo file e si cambiano i testi.
   ========================================================= */
window.ROOM = {
  id: 'reparto9',
  title: 'Reparto 9',
  durationMs: 40 * 60 * 1000,
  hintPenaltyMs: 2 * 60 * 1000,
  wrongPenaltyMs: 15 * 1000,
  radioLockMs: 3000,
  holdMs: 5000,

  intro: [
    'Sono le 3:33. I vostri telefoni si accendono da soli.',
    'Una voce di bambina, tra le interferenze: «Mi chiamo Agnese. Villa Ermes, Reparto 9. Novembre 1987. Non mi hanno mai trovata.»',
    'Qualcosa usa i vostri telefoni come finestre. Ognuno di voi vede solo una parte del reparto.',
    'Avete 40 minuti per spegnere il segnale, prima che lui trovi voi.'
  ],
  rules: [
    'Non mostrate il vostro schermo agli altri. Descrivete a voce quello che vedete.',
    'Gli indizi costano 2 minuti; un codice sbagliato costa 15 secondi.',
    'Se il telefono vi sussurra qualcosa in privato, decidete voi se dirlo agli altri.'
  ],

  /* Strumenti assegnati in base al numero di giocatori (2–6).
     Studiato perché chi trova un indizio non sia quasi mai chi lo inserisce. */
  distribution: {
    2: [['torcia', 'archivio', 'registratore'], ['radio', 'mappa', 'terminale']],
    3: [['torcia', 'registratore'], ['radio', 'terminale'], ['archivio', 'mappa']],
    4: [['torcia'], ['radio', 'terminale'], ['archivio'], ['mappa', 'registratore']],
    5: [['torcia'], ['radio'], ['archivio'], ['mappa', 'registratore'], ['terminale']],
    6: [['torcia'], ['radio'], ['archivio'], ['mappa'], ['terminale'], ['registratore']]
  },

  puzzles: [
    {
      id: 'p1', title: 'Aprire il cancello del Reparto 9', requires: null,
      answer: '3719',
      solvedMsg: '🔓 Il cancello del Reparto 9 si apre cigolando.',
      wrongMsg: 'codice errato al cancello',
      hints: [
        'La luce viola mostra cose che di giorno non si vedono. Chi ha la Torcia deve passarla piano su tutto il muro.',
        'Ogni simbolo sul muro vale una cifra. L’ordine giusto è quello del braccialetto di Agnese (Archivio).',
        'Braccialetto: ○ △ □ ✕. Sul muro: ○=3, △=7, □=1, ✕=9. Il codice è 3719.'
      ]
    },
    {
      id: 'p2', title: 'Agganciare il segnale di Agnese', requires: 'p1',
      solvedMsg: '📻 Il segnale si è agganciato su 97.0. La luce sul muro cambia…',
      hints: [
        'Ascoltate il primo nastro del Registratore: dove tengono Agnese adesso?',
        'Una nota nell’Archivio dice che le stanze hanno i numeri delle frequenze. Cercate sulla Mappa la stanza dove l’acqua cade sempre.',
        'Le Docce sono la stanza 97. Chi ha la Radio deve sintonizzarsi su 97.0 e restarci 3 secondi.'
      ]
    },
    {
      id: 'p3', title: 'Scoprire chi è il Primario', requires: 'p2',
      answer: 'VELLA',
      solvedMsg: '🚪 La porta dello studio del Primario si apre. Lui è lì.',
      wrongMsg: 'nome sbagliato alla porta del Primario',
      hints: [
        'Ora la Torcia mostra qualcosa di nuovo. È scritto allo specchio: leggetelo al contrario.',
        'Il nome allo specchio è un nome di battesimo. Nell’Archivio c’è l’organico del reparto con i cognomi.',
        'Il nome è SANDRO: il Primario è il Dott. Sandro Vella. Al Terminale scrivete VELLA.'
      ]
    },
    {
      id: 'p4', title: 'Spegnere il segnale — TUTTI INSIEME', requires: 'p3', type: 'hold',
      solvedMsg: '🕯️ Il segnale si spegne.',
      hints: ['Tenete premuto il pulsante tutti nello stesso momento per 5 secondi. Contate ad alta voce: 3, 2, 1!']
    }
  ],

  /* ---------- TORCIA UV: scritte nascoste sul muro ---------- */
  torcia: {
    scenes: [
      [ // prima del segnale
        { text: '○ = 3', x: .23, y: .19, size: .085, rot: -8 },
        { text: '△ = 7', x: .74, y: .14, size: .08, rot: 6 },
        { text: '◇ = 5', x: .52, y: .43, size: .06, rot: -3, alpha: .65 },
        { text: '□ = 1', x: .27, y: .69, size: .09, rot: 4 },
        { text: '✕ = 9', x: .77, y: .61, size: .085, rot: -10 },
        { text: 'aiutami', x: .55, y: .9, size: .05, rot: 2, color: '#ff9db0' }
      ],
      [ // dopo il segnale
        { text: '○3 △7 □1 ✕9', x: .5, y: .14, size: .055, alpha: .3, rot: -2 },
        { text: 'SANDRO', x: .5, y: .4, size: .17, mirror: true, bold: true, color: '#ffb3c1', rot: -4 },
        { text: 'lui è ancora qui', x: .5, y: .62, size: .055, rot: 3 },
        { text: 'non dirlo. scrivilo.', x: .48, y: .8, size: .05, rot: -2, color: '#ff9db0' }
      ]
    ]
  },

  /* ---------- RADIO ---------- */
  stations: [
    { f: 88.3, text: '…otto letti… sette bambini… uno non dorme mai… uno non dorme mai…' },
    { f: 91.5, text: 'Radio Valle, 14 novembre 1987. Proseguono le ricerche di Agnese Ruo, 12 anni, scomparsa da Villa Ermes. Il primario della clinica non rilascia dichiarazioni.' },
    {
      f: 97.0, requires: 'p1', solves: 'p2',
      lockedText: '…il cancello… è ancora chiuso… non vi sento…',
      text: 'Sono Agnese. Mi sentite? Lui ha due nomi: quello che tutti usano… e quello che scrive allo specchio. Ora la luce viola ve lo mostrerà. Trovate chi è. E chiudete la sua porta.'
    },
    { f: 102.2, text: '…non guardate lo schermo degli altri… lui guarda attraverso… attraverso…' },
    { f: 106.6, text: '(una ninna nanna, cantata al contrario. Poi, vicinissima: «Ti ho trovato.»)' }
  ],

  /* ---------- ARCHIVIO ---------- */
  docs: [
    {
      id: 'cartella', title: 'Cartella clinica n. 0417 — Agnese Ruo',
      html: '<p><b>Età:</b> 12 anni. <b>Ricovero:</b> 2 settembre 1987.</p><p><b>Diagnosi:</b> «La paziente sostiene di sentire voci dalla radio del reparto.»</p><p><b>Braccialetto identificativo:</b></p><p class="big-symbols">○ △ □ ✕</p><p class="note">Sequenza assegnata dal Primario. Non rimuovere.</p>'
    },
    {
      id: 'diario', title: 'Diario dell’infermiera A. Ferri',
      html: '<p><i>20 ottobre.</i> Ho comprato una lampada a luce viola. Sui muri della stanza 0417 ci sono segni che di giorno non si vedono.</p><p>Il Primario dice che sono solo graffi. Agnese dice che sono numeri.</p>'
    },
    {
      id: 'nota', title: 'Nota del Primario (strappata)',
      html: '<p class="hand">…ho numerato le stanze come le frequenze della mia radio. Così, di notte, posso ascoltarli tutti. Ogni stanza ha la sua voce…</p>'
    },
    {
      id: 'organico', title: 'Organico del Reparto 9 — 1987',
      html: '<table class="staff"><tr><td>Dott. Sandro Vella</td><td>Primario</td></tr><tr><td>Dott.ssa Ada Ferri</td><td>Psichiatra</td></tr><tr><td>Inf. Mario Lenti</td><td>Notte</td></tr><tr><td>Inf. Nadia Rossi</td><td>Giorno</td></tr><tr><td>Inf. Bruno Sala</td><td>Notte</td></tr><tr><td>Oscar Dinas</td><td>Custode</td></tr></table>'
    },
    {
      id: 'verbale', requires: 'p3', title: 'Verbale dei Carabinieri — 1988',
      html: '<p>Lo studio del Dott. Vella è stato trovato chiuso dall’interno. Dentro, solo una radio accesa sintonizzata su 97.0. Del dottore nessuna traccia.</p>'
    }
  ],

  /* ---------- MAPPA ---------- */
  map: [
    { n: 88, name: 'Refettorio', icon: '🍽️', side: 'L', row: 0, desc: 'Tavoli rovesciati. Otto sedie, sette piatti.' },
    { n: 91, name: 'Lavanderia', icon: '🧺', side: 'L', row: 1, desc: 'Le lavatrici sono ferme dal 1987. Tutto asciutto, polvere ovunque.' },
    { n: 94, name: 'Dormitorio', icon: '🛏️', side: 'L', row: 2, desc: 'Letti di ferro. Su uno c’è inciso: 0417.' },
    { n: 97, name: 'Docce', icon: '💧', side: 'R', row: 0, desc: 'Un rubinetto gocciola. Da quarant’anni, dicono. Nessuno l’ha mai aperto.' },
    { n: 102, name: 'Ambulatorio', icon: '🩺', side: 'R', row: 1, desc: 'Una sedia con le cinghie. Sul tavolo, il posto vuoto di una radio.' },
    { n: 106, name: 'Studio Primario', icon: '🚪', side: 'R', row: 2, desc: 'Porta blindata. La serratura chiede il nome del proprietario.', descOpen: 'La porta è aperta. Dentro fa freddo. Molto freddo.' }
  ],

  /* ---------- REGISTRATORE ---------- */
  tapes: [
    {
      id: 't1', requires: 'p1', title: 'Nastro 1 — 3 novembre 1987',
      text: 'Se qualcuno trova questo nastro… mi chiamo Agnese. Non mi tengono più nella mia stanza. Mi hanno spostata dove l’acqua cade sempre, anche quando nessuno apre il rubinetto. Lui mi ascolta da lì. Se volete parlarmi… usate la sua radio.'
    },
    {
      id: 't2', requires: 'p2', title: 'Nastro 2 — senza data',
      text: 'Ora sa che lo state cercando. Non dite il suo nome ad alta voce. Scrivetelo.'
    },
    {
      id: 't3', requires: 'p3', title: 'Nastro 3 — vostra voce?',
      text: 'Questo nastro… ha le vostre voci. Ma voi non l’avete mai registrato.'
    }
  ],

  /* ---------- SUSSURRI PRIVATI (paranoia) ---------- */
  whispers: {
    firstDelayMs: [90e3, 150e3],
    everyMs: [150e3, 260e3],
    texts: [
      'Si è girato verso di te.',
      'Ha sentito la tua voce. Parla più piano.',
      'Non dire agli altri di questo messaggio.',
      'È in piedi dietro chi ti sta a sinistra.',
      'Ti conosce, ora.',
      'Uno di voi ha già visto il suo volto.'
    ]
  },

  endings: {
    won: 'Il segnale si spegne. Per un istante, tra le interferenze, una bambina dice: «Grazie.» Poi solo silenzio.',
    lost: 'Le interferenze si fermano di colpo. Sullo schermo, riflesso, c’è un volto che non è il vostro. Vi ha trovati.'
  }
};
