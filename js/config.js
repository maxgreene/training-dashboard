/* config.js — alle Parameter an einem Ort.
 *
 * Was hier steht, steht NUR hier. Wenn ein Wert im Code auftaucht, ist das ein
 * Fehler.
 *
 * FTP und HRmax sind hier nur noch BASISWERTE (Fallback). Beim Start leitet
 * resolveAthlete() in shared.js die AKTUELLEN Werte aus den Daten ab — FTP aus
 * dem juengsten Rampentest (0.75 x MAP), HRmax aus der hoechsten gemessenen HF —
 * und ueberschreibt athlete.ftp/hrmax damit. Ab dann ziehen Zonen, IF, TSS,
 * dp4 und alle Schaetzungen aus dieser EINEN Quelle. Das Backend
 * (scripts/analyze_activities.py) rechnet eine TSS mit seinem eigenen FTP nur
 * noch als Fallback vor; die Anzeige rechnet TSS live aus NP + aktuellem FTP.
 */
const CFG = {

  // ── Athlet ────────────────────────────────────────────────────────────────
  athlete: {
    ftp: 250,          // Basiswert/Fallback — real: juengster Rampentest (s.o.)
    hrmax: 172,        // Basiswert/Fallback — real: hoechste gemessene max_hr
    weight: 81,
    ftpGoal: 300,      // Ziel des laufenden Aufbaus
    ftpGoalDate: '2027-04-30', // Ziel-Rampe Ende April 2027 (Neustart 18.11.2026)
  },

  // ── Zonen ─────────────────────────────────────────────────────────────────
  // Grenzen als Anteil von FTP bzw. HRmax. Frei verstellbar: das Frontend
  // rechnet aus den Histogrammen in activities.json live neu, ohne Reprocess.
  //
  // INDIVIDUALISIERT nach Laktat-Stufentest (mha-sport, 16.10.2020, MLSS 290 W,
  // HRmax ~174). Wolfs HF laeuft niedrig fuer die Leistung: die Labor-Bereiche
  // liegen deutlich unter den Standard-Modellen (Coggan/%HRmax). Gemessen:
  // REKOM 86-106 · GA1 106-129 · GA2 129-146 · EB/Schwelle 146-163 bpm;
  // GA1-Obergrenze Leistung 190 W (= 0.66 x MLSS). Deshalb HF-Z2 endet bei
  // ~0.75 HRmax (nicht 0.83) und Leistungs-Z2 bei ~0.66 FTP (nicht 0.75).
  zones: {
    power: {
      bounds: [0, 0.55, 0.66, 0.87, 1.05],   // Z2-Top 0.66 (Labor GA1 = 190/290)
      names:  ['Z1 Recovery', 'Z2 Grundlage', 'Z3 Tempo', 'Z4 Schwelle', 'Z5 VO2max'],
      colors: ['#3f6b52', '#4a7fb5', '#d4a03c', '#d9673c', '#c0392b'],
    },
    hr: {
      bounds: [0, 0.62, 0.75, 0.85, 0.95],   // Labor: 106 / 129 / 146 / 163 bpm bei HRmax 171
      names:  ['Z1 Recovery', 'Z2 Grundlage', 'Z3 Tempo', 'Z4 Schwelle', 'Z5 VO2max'],
      colors: ['#3f6b52', '#4a7fb5', '#d4a03c', '#d9673c', '#c0392b'],
    },
    // Coasting (0 W) zaehlt als Z1? true = Anteil an der Fahrtzeit,
    // false = Anteil an der Tretzeit. Beides vertretbar, siehe README.
    countCoasting: true,
  },

  // ── Histogramm-Raster (muss zu analyze_activities.py passen) ─────────────
  hist: {
    pStep: 10,      // Watt je Eimer
    pMax: 1000,
    hrMin: 40,      // bpm, erster Eimer
    hrStep: 2,
    hrMax: 200,
  },

  // ── Plan ──────────────────────────────────────────────────────────────────
  plan: {
    start: '2026-07-13',      // Beginn des FTP-300-Blocks
    futureWeeks: 2,           // wie weit nach vorn gezeigt wird
    showKW: true,             // Kalenderwoche neben der Woche

    // Wochen-Template. Der Plan entsteht daraus, nichts wird von Hand getippt.
    // commutes: Anzahl Arbeitswege an dem Tag (0 am Wochenende — Wolf arbeitet
    // nie am Wochenende, deshalb kann hier kein Pflicht-Commute entstehen).
    template: {
      Mo: { commutes: 2, slot: null },
      Di: { commutes: 2, slot: null, commuteQuality: 'ss' }, // 1 Weg als SS-Block
      Mi: { commutes: 2, slot: 'hard' },     // Rolle, die harte Einheit
      Do: { commutes: 2, slot: null, commuteQuality: 'ss' }, // 1 Weg als SS-Block
      Fr: { commutes: 2, slot: null },
      Sa: { commutes: 0, slot: 'long' },     // lang & ruhig …
      So: { commutes: 0, slot: 'long_alt' }, // … Sa ODER So, je nach Kumpels
    },

    // Spaetere Templates ab einem Datum (das juengste mit from <= Tag gilt).
    // Das alte template oben bleibt fuer die Historie stehen, sonst wuerden
    // vergangene Wochen rueckwirkend andere "geplant"-Zeilen zeigen.
    // Phase 0 (Reha + Routine) nach Rueckenproblemen seit 09/2026, Plan v2 im
    // privaten Repo health-notes. Prioritaet: schmerzfrei vor Fitness.
    // CTL-Zielkorridor bis zur Ziel-Rampe (Stützpunkte, dazwischen linear).
    // Herleitung 18.11.2026: FTP 271 bei CTL 57 (22.07.), 283 bei CTL 66 (02.09.),
    // 300 W also realistisch bei CTL ~70-75. Phase 0 halten, dann ~+2-3/Woche,
    // April Taper. Wird nach jedem Rampentest geprüft (FTP-Zuwachs je CTL-Punkt).
    ctlCorridor: [
      { date: '2026-11-18', lo: 32, hi: 40 },
      { date: '2026-12-14', lo: 33, hi: 41 },   // Ende Phase 0
      { date: '2027-01-04', lo: 38, hi: 46 },   // Ende Phase 1
      { date: '2027-02-28', lo: 56, hi: 64 },   // Ende Phase 2
      { date: '2027-04-15', lo: 66, hi: 74 },   // Spitze
      { date: '2027-04-28', lo: 63, hi: 72 },   // Taper, Ziel-Rampe
    ],
    templatePhases: [
      { from: '2026-11-18', template: {
        Mo: { commutes: 2, slot: 'kraft' },
        Di: { commutes: 2, slot: 'rolleZ2' },
        Mi: { commutes: 2, slot: 'yoga' },
        Do: { commutes: 2, slot: 'rolleZ2' },
        Fr: { commutes: 2, slot: 'kraft' },
        Sa: { commutes: 0, slot: 'long_easy' },
        So: { commutes: 0, slot: 'long_alt' },
      } },
      // Phase 1 Fundament (Wochen-Check 13.12.): die zwei Z2-Rollen wurden in
      // Phase 0 praktisch nie gefahren, die Commutes immer. Darum EINE
      // Qualitäts-Rolle (Sweet Spot, der FTP-Hebel) statt zwei lockerer,
      // Kraft 2x (Mo/Do), Soll 380 statt 420 min (−10 %).
      { from: '2026-12-14', template: {
        Mo: { commutes: 2, slot: 'kraft' },
        Di: { commutes: 2, slot: 'yoga' },
        Mi: { commutes: 2, slot: 'rolleSS' },
        Do: { commutes: 2, slot: 'kraft' },
        Fr: { commutes: 2, slot: null },
        Sa: { commutes: 0, slot: 'long_easy' },
        So: { commutes: 0, slot: 'long_alt' },
      } },
    ],

    // Blockstruktur: nach buildWeeks Aufbauwochen eine Entlastungswoche.
    blockLen: 4,
    deloadEvery: 4,

    // Wochen, die vom 4er-Rhythmus abweichen (Schluessel = Montag). Das Raster
    // haette die Entlastung auf KW44 gelegt, genau die Hauptwoche vor
    // Berlin-Luebeck, und in die Rennwoche eine Aufbauwoche. label ersetzt
    // "Entlastung" im Wochenkopf.
    weekPhase: {
      '2026-10-05': { deload: true,  label: 'Erholung nach dem Giro' },
      '2026-10-26': { deload: false, label: 'Hauptwoche · Lübeck-Generalprobe' },
      '2026-11-02': { deload: false, label: 'Verdauen · Volumen −30 %' },
      '2026-11-09': { deload: true,  label: 'Taper Berlin–Lübeck' },
      '2026-11-16': { deload: false, label: 'Phase 0 · Reha + Routine' },
      '2026-11-23': { deload: false, label: 'Phase 0 · Reha + Routine' },
      '2026-11-30': { deload: false, label: 'Phase 0 · Reha + Routine' },
      '2026-12-07': { deload: false, label: 'Phase 0 · Reha + Routine' },
      '2026-12-14': { deload: false, label: 'Phase 1 · Fundament' },
      '2026-12-21': { deload: false, label: 'Phase 1 · Fundament' },
      '2026-12-28': { deload: false, label: 'Phase 1 · Fundament · Rampe Mo' },
    },

    // Intensitaets-Anteile vom AKTUELLEN FTP. Watt wird live gerechnet
    // (Anteil x CFG.athlete.ftp), zieht also nach jedem Rampentest mit.
    // Grund (zeitgeknappt): Dauer ist gedeckelt, also holt Wolf den Reiz ueber
    // Intensitaet in den kurzen Commute-Fenstern. SS = Sweet Spot.
    intensity: {
      ss:  [0.88, 0.94],   // Sweet Spot
      thr: [0.95, 1.05],   // Schwelle
    },

    // Bausteine, auf die das Template zeigt.
    units: {
      // min = Rad-Soll in Minuten (Woche-Seite: Soll/Ist). habit = Haken im
      // Check-in, der die Einheit als erledigt zaehlt (Kraft, Yoga).
      commute:  { title: 'Commute ×2', desc: 'je ~20 min · Z1–Z2 · nichts über Z2', ifMax: 0.65, min: 40 },
      long:     { title: 'Lange Ausfahrt', desc: 'ruhig · IF < 0.68 · Sa oder So', ifMax: 0.68, min: 150 },
      long_alt: { title: 'Lange Ausfahrt (Alternative)', desc: 'falls nicht Sa · sonst frei', ifMax: 0.68, min: 0 },
      rest:     { title: 'Frei', desc: 'kein Rad', min: 0 },
      deload:   { title: 'Rolle locker', desc: '45 min Z2 · keine Intervalle', min: 45 },
      // Phase 0
      kraft:    { type: 'kraft', habit: 'kraft', title: 'Kraft/Rumpf 25 min', desc: '18:15 · nur Physio-freigegebene Übungen · Bridge, Dead Bug, Bird Dog, Seitstütz, Rudern, Hängen' },
      rolleZ2:  { type: 'roll',  min: 50, title: 'Rolle locker 45–60 min', desc: '18:15 · Z2 · HF < 130 · keine Intervalle · schmerzfrei, sonst kürzer' },
      yoga:     { type: 'yoga',  habit: 'yoga', title: 'Yoga 30 min', desc: '18:15 · sanfte Mobilität · keine tiefen Hüft-/Hamstring-Dehnungen' },
      // Phase 1
      rolleSS:  { type: 'roll',  min: 60, title: 'Rolle Sweet Spot 60 min', desc: '18:15 · 2×15 min, ab Woche 2 3×15 min @ 88–94 % FTP · Ampel gelb/rot: nur Z2' },
      long_easy:{ type: 'aus',   min: 120, title: 'Ausfahrt 1,5–2,5 h', desc: 'Sa oder So · Ampel grün: flott bis Sweet Spot · gelb/rot: Z2, HF < 130' },
    },

    // Progression der Mittwochs-Einheit. Index = Aufbauwoche im Block.
    hardProgression: [
      { title: '3×10 min Schwelle', desc: '95–100 % FTP · 5 min Pause' },
      { title: '4×10 min Schwelle', desc: '95–100 % FTP · 5 min Pause' },
      { title: '3×12 min Schwelle', desc: '98–102 % FTP · 6 min Pause' },
      { title: '2×20 min Schwelle', desc: '95–98 % FTP · 8 min Pause' },
      { title: '3×15 min Schwelle', desc: '96–100 % FTP · 6 min Pause' },
    ],

    // Auto-Rampenerkennung (shared.js:autoRampTests). Ein geplanter Test-Tag
    // allein macht aus JEDER Fahrt an dem Tag noch keine Rampe, sonst wird die
    // Morgen-Commute am Testtag faelschlich als Rampe in den FTP-Plot gesetzt.
    // Der datumsgetriggerte Pfad verlangt zusaetzlich: Rolle (indoor) UND lang
    // genug. Eine Fahrt mit "ramp" im Namen bleibt expliziter Override.
    rampDetect: {
      indoorOnly: true,     // Rampe laeuft auf der Rolle, nicht als Commute
      minMovingMin: 18,     // kurzer Spin am Testtag zaehlt nicht
    },

    // Termine, die das Template ueberschreiben. Datum ISO, damit kein Jahr
    // irgendwo hartcodiert werden muss.
    events: [
      { date: '2026-07-22', type: 'test', title: 'Rampentest',
        desc: 'Rolle · Nullpunkt für den FTP-300-Block · Rampe bis zum Abbruch',
        protected: true },
      { date: '2026-09-02', type: 'test', title: 'Rampen-Retest',
        desc: 'Rolle · gleiche Bedingungen wie der Nullpunkt · Rampe bis zum Abbruch',
        protected: true },
      { date: '2026-10-14', type: 'test', title: 'Rampen-Retest',
        desc: 'Rolle · letzter steuerbarer Check vor dem Ziel · gleiche Bedingungen · aus 07.10 nachverlegt (Giro 03.10 zu nah)',
        protected: true },

      // Petersberg-Challenge mit Ingo (Sub-8 auf 2,1 km / 178 Hm / 8,7 %).
      // Ziel-Watt aus Physik: ~371 W (81 kg, leichtes Bergrad), unabhaengig vom
      // FTP. 8 min all-out = VO2max/MAP. Termin ist ein FENSTER 19.-24.09
      // (Wetter/Ingo). RANDBEDINGUNG: Urlaub Texel So 13.09 bis Mi 16.09 (flach,
      // evtl. lockeres Radeln, keine Rolle), deshalb muss alle Qualitaet VOR den
      // 12.09: Baseline-Effort am Berg auf Sa 12.09 vorverlegt (statt 13.09), die
      // fuer 16.09 geplante letzte VO2 entfaellt (Urlaub). Dazu Ruecksicht auf den
      // 328-TSS-Sonntag (06.09): Mo/Di Recovery, Mi-VO2 nur wenn erholt. Danach
      // langer Taper ueber den Urlaub, Oeffner 18.09, Fenster ab 19.09.
      { date: '2026-09-08', type: 'rest', title: 'Recovery locker',
        desc: 'nach dem 328-TSS-Sonntag · Z1-Z2, keine Intervalle · Beine ausrollen (Di-SS entfaellt)',
        protected: true },
      { date: '2026-09-09', type: 'vo2', title: 'Rolle: 5×3 min VO2max',
        desc: '110 % FTP · 3 min Trab · letzte strukturierte Intensitaet vor dem Urlaub · nur wenn nach So erholt (Heute-Feld checken), sonst 4×3',
        protected: true },
      { date: '2026-09-11', type: 'sim', title: 'Locker + Öffner',
        desc: 'Tag vor dem Baseline · 2-3×1 min oeffnen, sonst Z1-Z2 · frische Beine fuer Samstag',
        protected: true },
      { date: '2026-09-12', type: 'sim', title: 'Petersberg Baseline (vorverlegt)',
        desc: 'aus 13.09 vor wegen Urlaub · Anstieg ~8 min zuegig, Zeit + Pacing nehmen · kontrolliert hart, NICHT ganz Vollgas · dein echter Ausgangswert',
        protected: true },
      { date: '2026-09-13', type: 'rest', title: 'Urlaub Texel (bis Mi 16.09)',
        desc: 'flach · wenn Rad, dann locker Z2 (Volumen/Erholung), keine Intervalle · keine Rolle',
        protected: true },
      { date: '2026-09-14', type: 'rest', title: 'Urlaub Texel',
        desc: 'locker Z2 oder frei',
        protected: true },
      { date: '2026-09-15', type: 'rest', title: 'Urlaub Texel',
        desc: 'locker Z2 oder frei',
        protected: true },
      { date: '2026-09-16', type: 'rest', title: 'Urlaub Texel · Rückreise',
        desc: 'locker oder frei · keine harte Einheit (die fuer heute geplante Rolle-VO2 entfaellt)',
        protected: true },
      { date: '2026-09-17', type: 'sim', title: 'Taper: locker',
        desc: 'zurueck · 45 min Z2, keine Intervalle · Beine wecken',
        protected: true },
      { date: '2026-09-18', type: 'sim', title: 'Öffner',
        desc: '3×1-2 min scharf, sonst locker · schaerft nach den ruhigen Urlaubstagen, vor dem Fenster',
        protected: true },
      { date: '2026-09-19', type: 'challenge', title: 'Petersberg-Challenge – Fenster 19.–24.09',
        desc: 'Versuchstag nach Wetter/Ingo · Oeffner 3×1 min, dann gleichmaessig Vollgas ~371 W (leichtes Rad, ~15,8 km/h) · NICHT mit Antritt starten · Sub-8',
        protected: true },
      { date: '2026-09-20', type: 'sim', title: 'Challenge-Fenster: Öffner + locker',
        desc: 'Versuch moeglich · an Nicht-Versuchstagen kurz oeffnen (3×1 min) + locker · Glykogen voll halten · Fenster bis Do 24.09',
        protected: true },

      // NEUAUSRICHTUNG (23.09): Petersberg-Challenge ist durch Hexenschuss
      // (17./18.09) ausgefallen. Neue Ziele: PEAK Muensterland Giro Sa 03.10,
      // danach TOPFORM fuer Fahrt Berlin-Luebeck Fr 13.11. Wiedereinstieg
      // ruecksichtsvoll (Ruecken ~5-6 Tage post-Hexenschuss, wird besser).
      { date: '2026-09-24', type: 'sim', title: 'Petersberg-Segment (Rücken-Check)',
        desc: 'NUR wenn der Ruecken durchs Warmup komplett schmerzfrei ist · dann kontrolliert hart ~8 min (der ausgefallene Baseline), KEIN Vollgas-Antritt aus dem Stand · bei Zwacken sofort abbrechen',
        protected: true },
      { date: '2026-09-25', type: 'rest', title: 'Kurzurlaub Groningen',
        desc: 'kein Rad (25.-27.09) · Rücken erholt sich, Beine frisch für die Giro-Woche',
        protected: true },
      { date: '2026-09-26', type: 'rest', title: 'Kurzurlaub Groningen',
        desc: 'kein Rad · frei',
        protected: true },
      { date: '2026-09-27', type: 'rest', title: 'Kurzurlaub Groningen',
        desc: 'kein Rad · frei',
        protected: true },
      { date: '2026-09-28', type: 'sim', title: 'Wiedereinstieg + Öffner',
        desc: 'nach 3 Tagen Pause: locker + 3×1 min + 2 Sprints, Beine wecken (nicht flach werden lassen)',
        protected: true },
      { date: '2026-09-29', type: 'vo2', title: 'Renn-Schärfe: Surges + Sprints',
        desc: 'flach/schnell wie der Giro: 5-6×30-60 s harte Surges + 4-5 Sprints (10-15 s) · kurz halten (~50 min) · snappy machen, nicht ermuedet · du bist zu frisch, nicht zu muede',
        protected: true },
      { date: '2026-09-30', type: 'vo2', title: 'Giro-Schärfe',
        desc: 'race-spezifisch fuer den flachen/schnellen Giro: 3-4×3 min hart + 4-5 Sprints · nur wenn Ruecken frei',
        protected: true },
      { date: '2026-10-01', type: 'rest', title: 'Taper: locker',
        desc: 'Z1-Z2, keine Intervalle · in den Giro hineinfrischen',
        protected: true },
      { date: '2026-10-02', type: 'sim', title: 'Öffner vor dem Giro',
        desc: '20-30 min locker + 3×1 min scharf + 2 Sprints · Beine wecken',
        protected: true },
      { date: '2026-10-03', type: 'challenge', title: 'Münsterland Giro',
        desc: 'PEAK-Event · flach/schnell · Positionierung vorn, Windschatten, Sprintvorbereitung',
        protected: true },

      // Nach dem Giro: FTP-Aufbau Richtung 15.11 plus Durability fuer
      // Berlin-Luebeck. Mi = Schwelle (Hebel FTP), Sa = lang mit Qualitaet im
      // muden Zustand (Hebel Durability). Commutes laufen ueber das Template.
      { date: '2026-10-07', type: 'vo2', title: 'Rolle: 2×15 min Sweet Spot',
        desc: '88–94 % FTP · 5 min Pause · Wiedereinstieg, nicht testen · nur wenn HRV wieder ~38+',
        protected: true },
      { date: '2026-10-10', type: 'sim', title: 'Lange Ausfahrt 3 h',
        desc: 'Z2 · IF < 0.70 · letzte 30 min Tempo · 60–80 g KH/h üben',
        protected: true },
      { date: '2026-10-13', type: 'rest', title: 'Commutes locker',
        desc: 'kein SS-Block · frisch in die Rampe',
        protected: true },
      { date: '2026-10-17', type: 'sim', title: 'Lange Ausfahrt 3,5 h',
        desc: 'Z2 · in Stunde 3: 2×15 min Sweet Spot (88–94 % FTP) · Qualität auf müden Beinen',
        protected: true },
      { date: '2026-10-21', type: 'vo2', title: 'Rolle: 3×12 min Schwelle',
        desc: '98–102 % FTP (neuer Wert aus 14.10) · 6 min Pause',
        protected: true },
      { date: '2026-10-24', type: 'sim', title: 'Lange Ausfahrt 4 h',
        desc: 'Z2 · Stunde 3–4: 3×12 min Sweet Spot · 60–80 g KH/h',
        protected: true },
      { date: '2026-10-28', type: 'vo2', title: 'Rolle: 2×20 min Schwelle',
        desc: '95–98 % FTP · 8 min Pause · der FTP-Kernreiz',
        protected: true },
      { date: '2026-10-31', type: 'sim', title: 'Lübeck-Generalprobe 4,5–5 h',
        desc: 'Renntempo der Fahrt · Verpflegung genau wie am 13.11 · Material, Licht, Kleidung testen',
        protected: true },
      { date: '2026-11-01', type: 'rest', title: 'Locker 1–1,5 h oder frei',
        desc: 'Z1 · nur Beine bewegen',
        protected: true },
      { date: '2026-11-04', type: 'vo2', title: 'Rolle: 3×10 min Schwelle',
        desc: '98–102 % FTP · 5 min Pause · letzte harte Einheit',
        protected: true },
      { date: '2026-11-05', type: 'rest', title: 'Commutes locker',
        desc: 'kein SS-Block · Volumen runter',
        protected: true },
      { date: '2026-11-07', type: 'sim', title: 'Ausfahrt 2,5 h',
        desc: 'Z2 · 2×10 min Sweet Spot · Volumen runter, Spannung halten',
        protected: true },
      { date: '2026-11-10', type: 'rest', title: 'Commutes locker',
        desc: 'Taper · nichts über Z2',
        protected: true },
      { date: '2026-11-11', type: 'sim', title: 'Öffner: 3×5 min Schwelle',
        desc: '95–100 % FTP · 3 min Pause · 2 Sprints · kurz halten (~45 min)',
        protected: true },
      { date: '2026-11-12', type: 'rest', title: 'Locker oder frei',
        desc: 'max 30 min Z1 · KH auffüllen',
        protected: true },
      { date: '2026-11-13', type: 'challenge', title: 'Fahrt Berlin–Lübeck',
        desc: 'TOPFORM-Ziel · lange Ausdauerfahrt · Durability/CTL, nicht Spitze · Aufbau nach dem Giro darauf ausrichten',
        protected: true },
      { date: '2026-11-14', type: 'rest', title: 'Erholung',
        desc: 'frei oder 30 min Z1',
        protected: true },
      { date: '2026-11-15', type: 'rest', title: 'Erholung · FTP-Zieltermin',
        desc: 'kein Test so kurz nach Lübeck · Stand = Rampe 14.10 + Trainingsdaten',
        protected: true },

      // Neustart 18.11.2026: Rampen als Meilensteine bis zum Ziel Ende April.
      // 16.12. fand nicht statt (nur Commutes), verlegt in die Feiertage (Wochen-Check 20.12.)
      { date: '2026-12-28', type: 'test', min: 45, title: 'Rampentest · Ausgangswert',
        desc: 'Rolle · nur wenn schmerzfrei und Ampel grün · Startpunkt Phase 1', protected: true },
      { date: '2027-01-27', type: 'test', min: 45, title: 'Rampentest',
        desc: 'Rolle · Zwischenstand nach dem ersten Schwellenblock', protected: true },
      { date: '2027-03-31', type: 'test', min: 45, title: 'Rampentest',
        desc: 'Rolle · Zwischenstand vor der Spitze', protected: true },
      { date: '2027-04-28', type: 'test', min: 45, title: 'Rampentest · Ziel 300',
        desc: 'Rolle · Ziel-Rampe FTP 300', protected: true },
    ],
  },

  // ── Gemessene Rollentests (von Hand gepflegt) ────────────────────────────
  // id optional: ist sie gesetzt und ftp fehlt, wird FTP aus power_curve['1200']
  // × 0.95 abgeleitet.
  tests: [
    { date: '2026-05-21', kind: 'ramp', id: '18599770325', ftp: 237, map: 313 },
    // 23.06.: früh abgebrochen (müde Beine), Peak 307 W. MAP = 60s-Bestwert.
    { date: '2026-06-23', kind: 'ramp', id: '19040836155', ftp: 229, map: 305 },
    // 22.07.: Nullpunkt fuer den FTP-300-Block. FTP = 0.75 x MAP (361 W 60s-Best).
    { date: '2026-07-22', kind: 'ramp', id: 'garmin_23694693519', ftp: 271, map: 361 },
  ],

  // ── Leistungsprofil ──────────────────────────────────────────────────────
  // Verlauf-Karte "Leistung seit Neustart": je Anker Bestwert seit dem ersten
  // templatePhases.from gegen den Bestwert seit Trainingsstart.
  profile: {
    since:     '2026-05-04',   // Trainingsstart
    anchors: [                 // Dauer-Anker (Schluessel = Sekunde in power_curve)
      { key: '5',    label: 'NM',       full: 'Neuromuskulaer · Sprint 5 s',  col: '#a855f7' },
      { key: '60',   label: 'AC',       full: 'Anaerobe Kapazitaet · 1 min',  col: '#ef4444' },
      { key: '300',  label: 'MAP',      full: 'Max. aerobe Leistung · 5 min', col: '#f59e0b' },
      { key: '1200', label: 'Schwelle', full: 'Schwelle · 20 min',            col: '#3b82f6' },
    ],
  },

  // ── Health (Morgen-Check) ────────────────────────────────────────────────
  // Daten im PRIVATEN Repo, gelesen/geschrieben per GitHub-API mit einem
  // Token, der nur auf dem Geraet liegt (health.js). Persoenliche Zahlen
  // (Zielgewicht) stehen in der Datendatei, nicht hier: die Config ist
  // oeffentlich.
  health: {
    repo: 'maxgreene/health-notes',
    path: 'data/checkins.json',
    branch: 'main',
    tokenKey: 'health_token',          // localStorage-Schluessel
    habits: [
      { key: 'meditation', lbl: 'Meditation' },
      { key: 'physio',     lbl: 'Physio-Übungen' },
      { key: 'kraft',      lbl: 'Kraft' },
      { key: 'yoga',       lbl: 'Yoga/Dehnen' },
    ],
    weight: {
      height: 210,
      tau: 10,          // Tage, Zeitkonstante des Trends. Tagesschwankung ist Wasser.
      padKg: 0.8,       // Luft ueber und unter den Messpunkten
      backDays: 90,     // Achse: so weit zurueck
      min: 40, max: 150,  // Plausibilitaet bei der Eingabe
      col: '#f59e0b',
      trendCol: '#fbbf24',
    },
    back: { height: 150, days: 60, warn: 3, bad: 6, barPx: 5 },   // 0-10, ab warn gelb, ab bad rot
  },
  // ── Woche (neue Startseite) und Verlauf ──────────────────────────────────
  week: {
    daily: ['meditation', 'physio'],   // Haken, die jeden Tag geplant sind
    doneFrac: 0.7,       // Rad-Tag gilt als erledigt ab 70 % der Soll-Minuten
    onTrackMin: 15,      // so viele Minuten hinter Soll gelten noch als "im Plan"
    extraMaxMin: 60,     // Nachhol-Vorschlag pro Einheit hoechstens so lang
    pastWeeks: 6,        // so viele zurueckliegende Wochen in der Kurzliste
    backBad: 6,          // Rücken Ø 7 ab hier: Körper vor Plan
  },
  trend: {
    weeks: 12,           // Fenster der Trendkarten
    compareDays: 28,     // "vor 4 Wochen"
    height: 70,          // px Sparkline
    hrvCol: '#60a5fa',   // Erholung: HRV-Linie (neutral, nicht gut/schlecht)
    rhrCol: '#f472b6',   // Erholung: Ruhepuls-Linie
    ctlCol: '#60a5fa',   // Fitness: CTL
    atlCol: '#f472b6',   // Fitness: ATL
    tsbCol: '#94a3b8',   // Fitness: Form (TSB)
    aheadDays: 28,       // Fitness-Karte zeigt den CTL-Korridor so weit voraus
    tssCol: '#a78bfa',   // Rad je Woche: TSS-Balken
    smallHeight: 44,     // px Sparkline, wenn mehrere in einer Karte
  },
  map: {
    // OSM-Standardkacheln, kein API-Key (CARTO verlangt seit 11/2026 einen).
    // Dunkel per CSS-Filter (.ridemap .leaflet-tile-pane in index.html).
    tiles: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap',
  },

  ui: {
    p20Goal: null,               // wird aus ftpGoal abgeleitet, s. shared.js
    // 4DP-Benchmarks als Vielfaches der FTP (bei FTP 250: 1200/800/400/250 W)
    dp4: [
      { key: '5',    label: 'NM',  full: 'Sprint 5 s',       mult: 4.8, color: '#a855f7' },
      { key: '60',   label: 'AC',  full: 'Anaerob 1 min',    mult: 3.2, color: '#ef4444' },
      { key: '300',  label: 'MAP', full: 'Max. aerob 5 min', mult: 1.6, color: '#f59e0b' },
      { key: '1200', label: 'FTP', full: 'Schwelle 20 min',  mult: 1.0, color: '#3b82f6' },
    ],
    // Gemeinsame Zeitachse fuer ALLE Zeitreihen-Charts (EF, Belastung,
    // Erholung). Ohne die haette jeder Chart seinen eigenen Nullpunkt und
    // man koennte sie nicht uebereinander lesen.
    timeAxis: {
      start: null,        // null = erste Aktivitaet; sonst 'YYYY-MM-DD'
      padDays: 0,         // Achse endet exakt bei Trainingsstart / heute
      tickStepDays: 14,   // fester Abstand. Ohne den waehlt Chart.js die Ticks
                          // selbst und jeder Chart bekommt ein anderes Raster.
    },

    // Detailplots einer Fahrt: feste Achsen, damit Fahrten vergleichbar sind.
    detail: {
      // MMP: beide Achsen logarithmisch. yMin kann NICHT 0 sein - log(0) ist
      // nicht definiert. 50 W liegt weit unter jedem realen Bestwert.
      mmp: { xMin: 5, xMax: 7200, yMin: 50, yMax: 1000,
             xTicks: [5, 15, 30, 60, 300, 1200, 3600, 7200],
             yTicks: [50, 100, 200, 300, 500, 750, 1000] },
      // HF gegen Leistung, linear. yMax null = HRmax aus athlete.
      // minStable: ab so vielen stabilen Phasen gibt es Trendlinie + R²/%-Kennzahl.
      // Darunter zeigt der Plot nur die blasse Rohwolke (+ die wenigen stabilen
      // Punkte), z. B. bei einer zerhackten Commute.
      scatter: { xMin: 80, xMax: 500, yMin: 80, yMax: null, minStable: 12 },
    },

    // Belastungsmodell
    load: {
      ctlTau: 42, atlTau: 7,   // Zeitkonstanten (Konvention, keine Messung)
      seedCtl: 40, seedAtl: 40, // Startwerte: bei 0 waere TSB wochenlang
                                // rechnerisch negativ, egal wie erholt man ist.
      settleDays: 42,           // solange gilt das Modell als nicht eingeschwungen
    },

    // EF-Trend (Chart.js-Bubble, wie frueher)
    efTrend: {
      height: 340,
      minDurMin: 25,   // kuerzere Fahrten raus: dort hinkt die HF der Leistung
                       // 30-60 s hinterher und taeuscht einen hohen EF vor.
                       // Auf 10 setzen, um wieder alles zu sehen.
      // null = automatisch aus den Daten (mit yPad Luft). Feste Zahlen
      // schneiden Punkte ab, sobald minDurMin sich aendert: bei 60 min liegt
      // der EF zwischen 1.25 und 1.79, bei 15 min zwischen 0.95 und 2.32.
      yMin: 0.9, yMax: 2.3, yPad: 0.06,
      padRight: 16,   // px Luft am rechten Rand, damit die Blase von "heute"
                      // nicht halb abgeschnitten wird
      dotMinR: 3, dotMaxR: 12,      // Punktgroesse nach Fahrtdauer
      dotMinDur: 30, dotMaxDur: 500,
      alpha: 0.5,
      showTrend: true,
      trendTau: 12,       // Tage: Zeit-Konstante des zeit-gewichteten EWMA der
                          // Trendlinie. Groesser = glatter/traeger. Behebt das
                          // Zacken durch ungleich verteilte Fahrten.
      trendAlpha: 0.15,   // Fallback, falls trendTau mal null gesetzt wird
      bandAlpha: 0.1,     // Deckkraft der +-1sigma-Flaeche
    },

    // Status-Ampel
    status: {
      healthWarnDays: 2,   // Health-Daten aelter -> gelb
      healthErrDays: 3,    // -> rot
      fetchWarnH: 2,       // letzter Fetch aelter -> gelb
      fetchErrH: 6,        // -> rot
    },
  },
};
