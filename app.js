/**
 * Mystery Box – app.js
 * Dossier 001: Het verdwenen prototype
 *
 * Verantwoordelijke: Product
 *
 * Dit bestand bevat ALLE spellogica:
 *   1. Spelgegevens      – de drie puzzels, antwoorden, hints en bewijsstukken
 *   2. Hulpfuncties      – antwoorden controleren, Caesar-code ontcijferen, tijd en score
 *   3. Het spel          – voortgang, puzzels ontgrendelen, pogingen, hints, opslaan
 *   4. Koppeling met HTML – knoppen en formulieren in index.html laten werken
 *
 * Laden in index.html (let op type="module"):
 *   <script type="module" src="app.js"></script>
 *
 * ---------------------------------------------------------------------------
 * AFSPRAKEN MET MARKETING (index.html)
 * app.js zoekt elementen via data-attributen, dus id's en classes zijn vrij te kiezen.
 *
 *   Schermen (alleen het actieve scherm is zichtbaar):
 *     <section data-scherm="start">   startscherm
 *     <section data-scherm="kamer">   de interactieve kamer
 *     <section data-scherm="laptop">  puzzel 1
 *     <section data-scherm="briefje"> puzzel 2
 *     <section data-scherm="kluis">   puzzel 3
 *     <section data-scherm="einde">   eindscherm / certificaat
 *
 *   Startscherm:
 *     <input data-spelernaam>                       (optioneel) naam van de speler
 *     <button data-actie="start">Open het dossier</button>
 *
 *   Kamer:
 *     <button data-open="laptop">, <button data-open="briefje">, <button data-open="kluis">
 *       → krijgen automatisch de class "vergrendeld" of "opgelost" (handig voor CSS)
 *     <p data-kamer-melding></p>                    melding als iets nog op slot zit
 *     <span data-timer>00:00</span>                 (mag op elk scherm staan)
 *
 *   In elk puzzelscherm:
 *     <form data-puzzel-form="laptop">
 *       <input name="antwoord">
 *       <button type="submit">Controleer</button>
 *     </form>
 *     <p data-feedback></p>                         goed/fout-melding (class "goed" of "fout")
 *     <button data-hint="laptop">Hint</button>
 *     <p data-hint-tekst></p>
 *     <div data-bewijsstuk hidden></div>            verschijnt na het oplossen
 *     <button data-actie="terug">Terug naar de kamer</button>
 *
 *   Eindscherm:
 *     <span data-eind-naam>, <span data-eind-tijd>, <span data-eind-score>, <span data-eind-datum>
 *     <button data-actie="opnieuw">Opnieuw spelen</button>
 * ---------------------------------------------------------------------------
 */

// ===========================================================================
// 1. SPELGEGEVENS
// ===========================================================================

export const DOSSIER = {
  nummer: "001",
  titel: "Het verdwenen prototype",
};

export const PUZZELS = [
  {
    id: "laptop",
    titel: "De beveiligingsbeelden",
    antwoord: "4972",
    vereist: null, // eerste puzzel, meteen beschikbaar
    hints: [
      "Kijk eerst naar de tijdstippen, niet naar de cijfers.",
      "De vroegste gebeurtenis was om 20:13.",
      "De code begint met een 4.",
    ],
    bewijsstuk:
      "Toegang verleend! Op het bureaublad staat een bestand met een vreemd bericht: NDVW. " +
      "Daaronder staat: 'Iedere letter is drie plaatsen vooruitgeschoven.'",
  },
  {
    id: "briefje",
    titel: "Het geheime briefje",
    antwoord: "KAST",
    vereist: "laptop",
    hints: [
      "Schuif elke letter drie plaatsen terug in het alfabet.",
      "De N wordt een K.",
      "Het is iets waar je spullen in opbergt.",
    ],
    bewijsstuk:
      "In de kast staat een kluis met een cijferslot. Er plakt een briefje op: " +
      "'Gebruik 2, 5 en 8 allemaal één keer. De 8 staat direct links van de 2. De 5 staat niet achteraan.'",
  },
  {
    id: "kluis",
    titel: "De laatste kluis",
    antwoord: "582",
    vereist: "briefje",
    hints: [
      "De 8 en de 2 staan naast elkaar: eerst de 8, dan de 2.",
      "Er zijn maar twee codes mogelijk waarin '82' voorkomt.",
      "De 5 mag niet achteraan staan.",
    ],
    bewijsstuk:
      "De kluis gaat open. Daar ligt het prototype, met een briefje van de beheerder: " +
      "'Er was een lekkage in het lab. Ik heb het prototype hier veilig opgeborgen. Sorry voor de schrik!'",
  },
];

// Puntentelling (maximaal 1000 punten)
export const PUNTEN = {
  perPuzzel: 250, // 3 puzzels = 750
  aftrekFouteGok: 20, // per fout antwoord
  aftrekHint: 40, // per gebruikte hint
  maxTijdbonus: 250, // volle bonus als je snel bent
  volleBonusTot: 5 * 60 * 1000, // binnen 5 minuten: volle bonus
  geenBonusNa: 20 * 60 * 1000, // na 20 minuten: geen bonus meer
};

const OPSLAG_SLEUTEL = "mysterybox-dossier-" + DOSSIER.nummer;

// ===========================================================================
// 2. HULPFUNCTIES (los te testen in tests.js)
// ===========================================================================

/** Zoekt een puzzel op id. Geeft undefined als hij niet bestaat. */
export function zoekPuzzel(id) {
  return PUZZELS.find((p) => p.id === id);
}

/** Maakt invoer gelijk: hoofdletters, zonder spaties of streepjes. " 4 97-2 " → "4972" */
export function normaliseer(invoer) {
  if (invoer === null || invoer === undefined) return "";
  return String(invoer).toUpperCase().replace(/[\s-]/g, "");
}

/** Controleert of een antwoord klopt. Geeft true of false. */
export function controleerAntwoord(id, invoer) {
  const puzzel = zoekPuzzel(id);
  if (!puzzel) return false;
  return normaliseer(invoer) === normaliseer(puzzel.antwoord);
}

/**
 * Ontcijfert een Caesar-code door elke letter terug te schuiven.
 * ontcijferCaesar("NDVW", 3) → "KAST"
 * Handig als Marketing een 'decoder'-hulpmiddel in het spel wil zetten.
 */
export function ontcijferCaesar(tekst, verschuiving = 3) {
  return String(tekst)
    .toUpperCase()
    .replace(/[A-Z]/g, (letter) => {
      const positie = letter.charCodeAt(0) - 65; // A = 0, B = 1, ...
      const nieuw = (((positie - verschuiving) % 26) + 26) % 26; // blijft tussen 0 en 25
      return String.fromCharCode(65 + nieuw);
    });
}

/** Zet milliseconden om naar "mm:ss". 125000 → "02:05" */
export function formatTijd(ms) {
  const totaalSeconden = Math.max(0, Math.floor(ms / 1000));
  const minuten = Math.floor(totaalSeconden / 60);
  const seconden = totaalSeconden % 60;
  return String(minuten).padStart(2, "0") + ":" + String(seconden).padStart(2, "0");
}

/** Berekent de score. Nooit lager dan 0. */
export function berekenScore({ aantalOpgelost, fouteGokken, hints, speeltijdMs }) {
  let score = aantalOpgelost * PUNTEN.perPuzzel;
  score -= fouteGokken * PUNTEN.aftrekFouteGok;
  score -= hints * PUNTEN.aftrekHint;

  // Tijdbonus alleen als het hele mysterie is opgelost
  if (aantalOpgelost === PUZZELS.length) {
    if (speeltijdMs <= PUNTEN.volleBonusTot) {
      score += PUNTEN.maxTijdbonus;
    } else if (speeltijdMs < PUNTEN.geenBonusNa) {
      const deel =
        (PUNTEN.geenBonusNa - speeltijdMs) / (PUNTEN.geenBonusNa - PUNTEN.volleBonusTot);
      score += Math.round(PUNTEN.maxTijdbonus * deel);
    }
  }

  return Math.max(0, score);
}

// ===========================================================================
// 3. HET SPEL
// ===========================================================================

function legeStaat() {
  const perPuzzel = (waarde) => Object.fromEntries(PUZZELS.map((p) => [p.id, waarde]));
  return {
    spelernaam: "",
    startTijd: null,
    eindTijd: null,
    opgelost: [], // ids van opgeloste puzzels
    fouteGokken: perPuzzel(0),
    hintsGebruikt: perPuzzel(0),
  };
}

/**
 * Maakt een nieuw spel.
 * opties.nu     – functie die de huidige tijd geeft (handig voor tests)
 * opties.opslag – bijvoorbeeld window.localStorage, zodat voortgang bewaard blijft bij verversen
 */
export function maakSpel(opties = {}) {
  const nu = opties.nu || (() => Date.now());
  const opslag = opties.opslag || null;
  let staat = laad() || legeStaat();

  function laad() {
    if (!opslag) return null;
    try {
      const tekst = opslag.getItem(OPSLAG_SLEUTEL);
      return tekst ? JSON.parse(tekst) : null;
    } catch {
      return null;
    }
  }

  function bewaar() {
    if (!opslag) return;
    try {
      opslag.setItem(OPSLAG_SLEUTEL, JSON.stringify(staat));
    } catch {
      // Opslaan lukt niet (bijv. privévenster): spel werkt gewoon verder
    }
  }

  const spel = {
    start(naam = "") {
      staat = legeStaat();
      staat.spelernaam = String(naam).trim() || "Detective";
      staat.startTijd = nu();
      bewaar();
    },

    isGestart() {
      return staat.startTijd !== null;
    },

    isOpgelost(id) {
      return staat.opgelost.includes(id);
    },

    /** Een puzzel is beschikbaar als de vorige puzzel is opgelost. */
    isBeschikbaar(id) {
      const puzzel = zoekPuzzel(id);
      if (!puzzel) return false;
      return puzzel.vereist === null || spel.isOpgelost(puzzel.vereist);
    },

    isKlaar() {
      return staat.opgelost.length === PUZZELS.length;
    },

    /**
     * Probeert een antwoord. Geeft een object terug:
     *   { status, bericht, bewijsstuk?, klaar? }
     * status is: "goed", "fout", "leeg", "vergrendeld", "al-opgelost" of "onbekend"
     */
    probeer(id, invoer) {
      const puzzel = zoekPuzzel(id);
      if (!puzzel) {
        return { status: "onbekend", bericht: "Deze puzzel bestaat niet." };
      }
      if (!spel.isGestart()) spel.start();

      if (spel.isOpgelost(id)) {
        return { status: "al-opgelost", bericht: "Deze puzzel heb je al opgelost.", bewijsstuk: puzzel.bewijsstuk };
      }
      if (!spel.isBeschikbaar(id)) {
        const vorige = zoekPuzzel(puzzel.vereist);
        return { status: "vergrendeld", bericht: `Los eerst "${vorige.titel}" op.` };
      }
      if (normaliseer(invoer) === "") {
        return { status: "leeg", bericht: "Vul eerst een antwoord in." };
      }

      if (controleerAntwoord(id, invoer)) {
        staat.opgelost.push(id);
        if (spel.isKlaar()) staat.eindTijd = nu();
        bewaar();
        return {
          status: "goed",
          bericht: "Goed zo! Je hebt een nieuw bewijsstuk gevonden.",
          bewijsstuk: puzzel.bewijsstuk,
          klaar: spel.isKlaar(),
        };
      }

      staat.fouteGokken[id] += 1;
      bewaar();
      return {
        status: "fout",
        bericht: `Helaas, dat klopt niet. (poging ${staat.fouteGokken[id]})`,
      };
    },

    /** Geeft de volgende hint, of null als er geen hints meer zijn. */
    volgendeHint(id) {
      const puzzel = zoekPuzzel(id);
      if (!puzzel || spel.isOpgelost(id)) return null;
      const gebruikt = staat.hintsGebruikt[id];
      if (gebruikt >= puzzel.hints.length) return null;
      staat.hintsGebruikt[id] += 1;
      bewaar();
      return {
        tekst: puzzel.hints[gebruikt],
        nummer: gebruikt + 1,
        totaal: puzzel.hints.length,
      };
    },

    /** Speeltijd in milliseconden (stopt als het mysterie is opgelost). */
    speeltijd() {
      if (!spel.isGestart()) return 0;
      const einde = staat.eindTijd !== null ? staat.eindTijd : nu();
      return einde - staat.startTijd;
    },

    score() {
      const optellen = (obj) => Object.values(obj).reduce((a, b) => a + b, 0);
      return berekenScore({
        aantalOpgelost: staat.opgelost.length,
        fouteGokken: optellen(staat.fouteGokken),
        hints: optellen(staat.hintsGebruikt),
        speeltijdMs: spel.speeltijd(),
      });
    },

    /** Alles wat het eindscherm nodig heeft. */
    resultaat() {
      return {
        naam: staat.spelernaam,
        dossier: `Dossier ${DOSSIER.nummer} – ${DOSSIER.titel}`,
        tijd: formatTijd(spel.speeltijd()),
        score: spel.score(),
        datum: new Date(staat.eindTijd !== null ? staat.eindTijd : nu()).toLocaleDateString("nl-NL"),
      };
    },

    reset() {
      staat = legeStaat();
      bewaar();
    },

    /** Kopie van de staat (alleen lezen, handig om te debuggen). */
    get staat() {
      return JSON.parse(JSON.stringify(staat));
    },
  };

  return spel;
}

// ===========================================================================
// 4. KOPPELING MET DE HTML
// ===========================================================================

export function koppelAanPagina(spel, doc = document) {
  let timer = null;

  const alle = (selector, binnen = doc) => Array.from(binnen.querySelectorAll(selector));
  const zet = (selector, tekst, binnen = doc) =>
    alle(selector, binnen).forEach((el) => (el.textContent = tekst));

  function toonScherm(naam) {
    alle("[data-scherm]").forEach((scherm) => {
      scherm.hidden = scherm.dataset.scherm !== naam;
    });
    if (naam === "kamer") werkKamerBij();
    if (zoekPuzzel(naam)) vulPuzzelScherm(naam);
    if (naam === "einde") vulEindscherm();
  }

  function werkKamerBij() {
    alle("[data-open]").forEach((knop) => {
      const id = knop.dataset.open;
      const opgelost = spel.isOpgelost(id);
      const opSlot = !spel.isBeschikbaar(id);
      knop.classList.toggle("opgelost", opgelost);
      knop.classList.toggle("vergrendeld", opSlot);
      knop.setAttribute("aria-disabled", opSlot ? "true" : "false");
    });
    zet("[data-kamer-melding]", "");
  }

  function vulPuzzelScherm(id) {
    const scherm = doc.querySelector(`[data-scherm="${id}"]`);
    if (!scherm) return;
    const opgelost = spel.isOpgelost(id);

    zet("[data-feedback]", "", scherm);
    zet("[data-hint-tekst]", "", scherm);

    const invoer = scherm.querySelector("[data-puzzel-form] input");
    if (invoer) {
      invoer.disabled = opgelost;
      if (!opgelost) {
        invoer.value = "";
        invoer.focus();
      }
    }
    toonBewijsstuk(scherm, opgelost ? zoekPuzzel(id).bewijsstuk : null);
  }

  function toonBewijsstuk(scherm, tekst) {
    alle("[data-bewijsstuk]", scherm).forEach((el) => {
      el.textContent = tekst || "";
      el.hidden = !tekst;
    });
  }

  function vulEindscherm() {
    stopTimer();
    const r = spel.resultaat();
    zet("[data-eind-naam]", r.naam);
    zet("[data-eind-tijd]", r.tijd);
    zet("[data-eind-score]", String(r.score));
    zet("[data-eind-datum]", r.datum);
    zet("[data-timer]", r.tijd);
  }

  function startTimer() {
    stopTimer();
    const tik = () => zet("[data-timer]", formatTijd(spel.speeltijd()));
    tik();
    timer = setInterval(tik, 1000);
  }

  function stopTimer() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  // --- Klikken (één luisteraar voor de hele pagina) ---
  doc.addEventListener("click", (event) => {
    const el = event.target.closest("[data-actie], [data-open], [data-hint]");
    if (!el) return;

    if (el.dataset.actie === "start") {
      const naamVeld = doc.querySelector("[data-spelernaam]");
      spel.start(naamVeld ? naamVeld.value : "");
      startTimer();
      toonScherm("kamer");
    } else if (el.dataset.actie === "terug") {
      toonScherm("kamer");
    } else if (el.dataset.actie === "opnieuw") {
      spel.reset();
      stopTimer();
      zet("[data-timer]", "00:00");
      toonScherm("start");
    } else if (el.dataset.open) {
      const id = el.dataset.open;
      if (spel.isBeschikbaar(id)) {
        toonScherm(id);
      } else {
        const vorige = zoekPuzzel(zoekPuzzel(id)?.vereist);
        zet("[data-kamer-melding]", vorige ? `Dit zit nog op slot. Los eerst "${vorige.titel}" op.` : "");
      }
    } else if (el.dataset.hint) {
      const scherm = el.closest("[data-scherm]") || doc;
      const hint = spel.volgendeHint(el.dataset.hint);
      zet(
        "[data-hint-tekst]",
        hint ? `Hint ${hint.nummer}/${hint.totaal}: ${hint.tekst}` : "Er zijn geen hints meer.",
        scherm
      );
    }
  });

  // --- Antwoorden versturen ---
  doc.addEventListener("submit", (event) => {
    const form = event.target.closest("[data-puzzel-form]");
    if (!form) return;
    event.preventDefault();

    const id = form.dataset.puzzelForm;
    const invoer = form.querySelector("input");
    const scherm = form.closest("[data-scherm]") || form;
    const uitkomst = spel.probeer(id, invoer ? invoer.value : "");

    alle("[data-feedback]", scherm).forEach((el) => {
      el.textContent = uitkomst.bericht;
      el.classList.toggle("goed", uitkomst.status === "goed");
      el.classList.toggle("fout", uitkomst.status === "fout");
    });

    if (uitkomst.status === "goed") {
      if (invoer) invoer.disabled = true;
      toonBewijsstuk(scherm, uitkomst.bewijsstuk);
      werkKamerBij();
      if (uitkomst.klaar) {
        setTimeout(() => toonScherm("einde"), 2500); // even tijd om het laatste bewijsstuk te lezen
      }
    } else if (invoer) {
      invoer.select();
    }
  });

  // --- Beginscherm kiezen (verder spelen na verversen van de pagina) ---
  if (spel.isKlaar()) {
    toonScherm("einde");
  } else if (spel.isGestart()) {
    startTimer();
    toonScherm("kamer");
  } else {
    toonScherm("start");
  }
}

// ===========================================================================
// AUTOMATISCH STARTEN IN DE BROWSER
// ===========================================================================

export let spel = null;

if (typeof document !== "undefined" && document.querySelector) {
  let opslag = null;
  try {
    opslag = window.localStorage;
  } catch {
    opslag = null;
  }
  spel = maakSpel({ opslag });
  window.mysteryBox = spel; // in de console te gebruiken, bijv. mysteryBox.staat

  const begin = () => {
    // Alleen koppelen als er spelschermen op de pagina staan (niet op een testpagina)
    if (document.querySelector("[data-scherm]")) koppelAanPagina(spel);
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", begin);
  } else {
    begin();
  }
}
