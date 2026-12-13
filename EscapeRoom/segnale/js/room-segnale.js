/* =========================================================
   SEGNALE — Stanza 1: "Reparto 9"
   Tutti i contenuti della stanza sono DATI: per creare una
   nuova stanza si copia questo file e si cambiano i testi.
   ========================================================= */
window.ROOM = {
  id: 'reparto9',
  title: 'Reparto 9',
  durationMs: 50 * 60 * 1000,
  hintPenaltyMs: 2 * 60 * 1000,
  wrongPenaltyMs: 15 * 1000,
  radioLockMs: 3000,
  holdMs: 7000,
  quadroWindowMs: 12000,
  quadroOrder: ['☥', '☾', '♁', '✦', '☿', '⌘'],
  cipher: { shift: 7, plain: 'PUNTA LANTENNA A SUDOVEST' },
  antenna: { heading: 225, tolerance: 22 },

  intro: [
    'Sono le 3:33. I vostri telefoni si accendono da soli.',
    'Una voce di bambina, tra le interferenze: «Mi chiamo Agnese. Villa Ermes, Reparto 9. Novembre 1987. Non mi hanno mai trovata.»',
    'Qualcosa usa i vostri telefoni come finestre. Ognuno di voi vede solo una parte del reparto.',
    'Avete 50 minuti per spegnere il segnale, prima che lui trovi voi.'
  ],
  /* ---------- PROLOGO: la telefonata (storia + primo indizio) ---------- */
  prologue: {
    caller: 'Numero sconosciuto',
    callerSub: 'Villa Ermes · Reparto 9 · 1987',
    lines: [
      'Pronto…? Pronto, mi sentite?',
      'Mi chiamo Agnese. Agnese Ruo. Ho dodici anni.',
      'È il novembre del 1987… almeno, per me. Per voi no, vero? Le vostre voci arrivano da lontano.',
      'Mi hanno ricoverata a Villa Ermes perché dicevo di sentire voci dalla radio. Ma era lui che parlava. Il Primario.',
      'Una notte mi ha portata nel Reparto 9, oltre il cancello. Nessuno mi ha più trovata.',
      'Il cancello si apre con un codice di quattro cifre. Lui lo scriveva sui muri della mia stanza, la 0417, con un inchiostro che si vede solo con la luce viola.',
      'Ma sul muro i numeri sono in disordine. L’ordine giusto… è quello del mio braccialetto. Lo trovate nella mia cartella.',
      'Ognuno di voi vede solo un pezzo del reparto. Parlatevi. Ma non mostratevi gli schermi: lui guarda attraverso.',
      'Sbrigatevi. Ha sentito squillare il telefono. Sta arrivando…'
    ],
    clue: 'Luce viola sul muro della stanza 0417 + l’ordine del braccialetto di Agnese = il codice del cancello.',
    objective: 'Aprire il cancello del Reparto 9: codice di 4 cifre, da inserire nel Terminale.'
  },

  rules: [
    'Non mostrate il vostro schermo agli altri. Descrivete a voce quello che vedete.',
    'Gli indizi costano 2 minuti; un codice sbagliato costa da 15 a 60 secondi.',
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
      answer: '3719', wrongPenaltyMs: 15000,
      solvedMsg: '🔓 Il cancello si apre… e la corrente salta. BLACKOUT. Aprite la scheda ⚡ Quadro.',
      wrongMsg: 'codice errato al cancello',
      hints: [
        'La luce viola mostra cose che di giorno non si vedono. Chi ha la Torcia deve passarla piano su TUTTO il muro, anche negli angoli.',
        'Ogni simbolo sul muro vale una cifra. L’ordine giusto è quello del braccialetto di Agnese (Archivio). Il ◇ non è sul braccialetto.',
        'Braccialetto: ○ △ □ ✕. Sul muro: ○=3, △=7, □=1, ✕=9. Il codice è 3719.'
      ]
    },
    {
      id: 'p2', title: 'Riattivare il quadro elettrico', requires: 'p1', type: 'quadro',
      solvedMsg: '💡 La corrente torna. Dietro il quadro c’era una lettera cifrata (Archivio).',
      hints: [
        'Nel buio la Torcia mostra numeri accanto a sei simboli: è l’ordine di accensione. Gli interruttori sono divisi tra voi.',
        'Il generatore regge 12 secondi dal primo interruttore: chi ha la Torcia legge l’ordine, gli altri si preparano col dito pronto. Contate ad alta voce.',
        'Ordine: ☥ ☾ ♁ ✦ ☿ ⌘.'
      ]
    },
    {
      id: 'p3', title: 'Agganciare il segnale di Agnese', requires: 'p2',
      solvedMsg: '📻 Il segnale si è agganciato su 97.0. La luce sul muro cambia…',
      hints: [
        'Tre domande: su che frequenza (Nastro 1 + Mappa + nota del Primario)? Verso quale direzione (lettera cifrata)? Con quale chiave si decifra?',
        'La chiave della lettera è il numero dei bambini del reparto (Radio 88.3, Refettorio, i segni sul muro). Il disco è nel Terminale.',
        'Chiave 7. La lettera dice: PUNTA L’ANTENNA A SUDOVEST. Agnese è nelle Docce: stanza 97.',
        'Radio su 97.0, antenna verso Sud-Ovest (225°), ferma per 3 secondi.'
      ]
    },
    {
      id: 'p4', title: 'Scoprire chi è il Primario', requires: 'p3',
      answer: 'VELLA', wrongPenaltyMs: 60000,
      solvedMsg: '🚪 La porta dello studio del Primario si apre. Lui è lì.',
      wrongMsg: 'nome sbagliato alla porta del Primario',
      hints: [
        'Ora la Torcia mostra qualcosa di nuovo, scritto allo specchio. Ma nel reparto ci sono due persone con quel nome.',
        'Sulla porta dello studio (Mappa, stanza 106) ci sono delle iniziali.',
        'Il nome è SANDRO, le iniziali S. V.: il Primario è Sandro Vella. Scrivete VELLA.'
      ]
    },
    {
      id: 'p5', title: 'Spegnere il segnale — TUTTI INSIEME', requires: 'p4', type: 'hold',
      solvedMsg: '🕯️ Il segnale si spegne.',
      hints: ['Tenete premuto tutti insieme per 7 secondi. Lui proverà a convincervi a lasciare: non ascoltatelo.']
    }
  ],

  /* ---------- TORCIA UV: scritte nascoste sul muro ---------- */
  torcia: {
    /* quale scena mostrare in base ai progressi */
    sceneFor: solved => !solved('p1') ? 0 : !solved('p2') ? 1 : !solved('p3') ? 2 : 3,
    scenes: [
      [ // 0 — prima del cancello
        { text: '○ = 3', x: .2, y: .14, size: .075, rot: -8 },
        { text: '△ = 7', x: .82, y: .1, size: .07, rot: 6 },
        { text: '◇ = 5', x: .52, y: .45, size: .06, rot: -3, alpha: .65 },
        { text: '□ = 1', x: .14, y: .76, size: .075, rot: 4 },
        { text: '✕ = 9', x: .86, y: .66, size: .075, rot: -10 },
        { text: 'aiutami', x: .55, y: .93, size: .045, rot: 2, color: '#ff9db0' }
      ],
      [ // 1 — blackout: ordine del quadro, sparso negli angoli
        { text: '3 ♁', x: .13, y: .1, size: .07, rot: -6 },
        { text: '6 ⌘', x: .88, y: .9, size: .065, rot: 8 },
        { text: '1 ☥', x: .78, y: .35, size: .07, rot: 3 },
        { text: '5 ☿', x: .1, y: .88, size: .065, rot: -4 },
        { text: '2 ☾', x: .45, y: .7, size: .065, rot: 10 },
        { text: '4 ✦', x: .55, y: .12, size: .07, rot: -9 },
        { text: 'in fretta', x: .36, y: .43, size: .045, rot: -2, color: '#ff9db0', alpha: .8 }
      ],
      [ // 2 — dopo la corrente: indizio sulla chiave
        { text: '||||  |||', x: .3, y: .25, size: .1, rot: -4 },
        { text: 'eravamo', x: .32, y: .38, size: .05, rot: -2 },
        { text: 'la chiave siamo noi', x: .6, y: .7, size: .05, rot: 3, color: '#ff9db0' }
      ],
      [ // 3 — dopo il segnale
        { text: '||||  |||', x: .3, y: .13, size: .06, alpha: .3, rot: -4 },
        { text: 'SANDRO', x: .5, y: .4, size: .17, mirror: true, bold: true, color: '#ffb3c1', rot: -4 },
        { text: 'lui è ancora qui', x: .5, y: .62, size: .055, rot: 3 },
        { text: 'non dirlo. scrivilo.', x: .48, y: .8, size: .05, rot: -2, color: '#ff9db0' }
      ]
    ]
  },

  /* ---------- RADIO ---------- */
  stations: [
    { f: 88.3, text: '…otto letti… sette bambini… sette… uno non dorme mai… uno non dorme mai…' },
    { f: 91.5, text: 'Radio Valle, 14 novembre 1987. Proseguono le ricerche di Agnese Ruo, 12 anni, scomparsa da Villa Ermes. Il primario della clinica non rilascia dichiarazioni.' },
    {
      f: 97.0, requires: 'p2', solves: 'p3', antenna: true,
      lockedText: '…non c’è corrente… non vi sento…',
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
      html: '<table class="staff"><tr><td>Dott. Sandro Vella</td><td>Giorno</td></tr><tr><td>Dott.ssa Ada Ferri</td><td>Giorno</td></tr><tr><td>Inf. Sandro Lenti</td><td>Notte</td></tr><tr><td>Inf. Nadia Rossi</td><td>Giorno</td></tr><tr><td>Inf. Bruno Sala</td><td>Notte</td></tr><tr><td>Oscar Dinas</td><td>Custode</td></tr></table><p class="note">Il nome del Primario è stato strappato via dall’elenco.</p>'
    },
    {
      id: 'cifrata', requires: 'p2', title: 'Lettera cifrata (trovata dietro il quadro)',
      cipher: true,
      html: '<p class="note">Scritta da Agnese. In fondo: «La chiave è quanti eravamo.»</p>'
    },
    {
      id: 'verbale', requires: 'p4', title: 'Verbale dei Carabinieri — 1988',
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
    { n: 106, name: 'Studio Primario', icon: '🚪', side: 'R', row: 2, desc: 'Porta blindata. Sulla targhetta, quasi cancellata: «Dir. S. V.». La serratura chiede il cognome.', descOpen: 'La porta è aperta. Dentro fa freddo. Molto freddo.' }
  ],

  /* ---------- REGISTRATORE ---------- */
  tapes: [
    {
      id: 't1', requires: 'p1', title: 'Nastro 1 — 3 novembre 1987',
      text: 'Se qualcuno trova questo nastro… mi chiamo Agnese. Non mi tengono più nella mia stanza. Mi hanno spostata dove l’acqua cade sempre, anche quando nessuno apre il rubinetto. Lui mi ascolta da lì. Se volete parlarmi… usate la sua radio.'
    },
    {
      id: 't2', requires: 'p3', title: 'Nastro 2 — senza data',
      text: 'Ora sa che lo state cercando. Non dite il suo nome ad alta voce. Scrivetelo.'
    },
    {
      id: 't3', requires: 'p4', title: 'Nastro 3 — vostra voce?',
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

  /* frasi che appaiono durante il finale per farvi lasciare */
  holdTricks: ['Lascia. Gli altri hanno già lasciato.', 'Ti fa male il dito. Lascia andare.', 'È finita. Puoi lasciare.', 'Hai sentito? Qualcuno ha lasciato.'],

  endings: {
    won: 'Il segnale si spegne. Per un istante, tra le interferenze, una bambina dice: «Grazie.» Poi solo silenzio.',
    lost: 'Le interferenze si fermano di colpo. Sullo schermo, riflesso, c’è un volto che non è il vostro. Vi ha trovati.'
  }
};
