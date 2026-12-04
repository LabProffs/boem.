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
 *     <section data-scherm="home">    startscherm met alle dossiers
 *     <section data-scherm="maker">   persoonlijke Mystery Box maken (link voor een klant)
 *     <section data-scherm="start">   intro van Dossier 001
 *     <section data-scherm="kamer">   de interactieve kamer
 *     <section data-scherm="laptop">  puzzel 1
 *     <section data-scherm="briefje"> puzzel 2
 *     <section data-scherm="kluis">   puzzel 3
 *     <section data-scherm="einde">   eindscherm / certificaat
 *
 *   Navigatie:
 *     <button data-actie="home">           naar het startscherm
 *     <button data-actie="kies-dossier">   Dossier 001 spelen (of verder waar je was)
 *     <button data-actie="maker">          naar de maker van persoonlijke Mystery Boxen
 *
 *   Maker (persoonlijke Mystery Box):
 *     <form data-maker-form> met <input name="voor">, <input name="van">, <textarea name="bericht">
 *     <input data-maker-link readonly>              hier verschijnt de link
 *     <button data-actie="kopieer-link">, <button data-actie="probeer-persoonlijk">
 *     <p data-maker-melding></p>
 *     <div data-voorbeeld hidden> ... <button data-actie="stop-voorbeeld"> </div>
 *
 *   Persoonlijke teksten (worden automatisch gevuld of verborgen):
 *     data-persoonlijk       alleen zichtbaar bij een persoonlijke box
 *     data-niet-persoonlijk  alleen zichtbaar bij een gewone box
 *     data-p-voor, data-p-van, data-p-bericht        tekst uit de link
 *     data-p-van-regel, data-p-bericht-blok          verborgen als dat veld leeg is
 *
 *   Intro van het dossier:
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
    titel: "Het beveiligingslogboek",
    antwoord: "49725",
    vereist: null, // eerste puzzel, meteen beschikbaar
    hints: [
      "Niet elke gebeurtenis vond plaats in het LAB.",
      "Let op de tijdnotatie: 8:13 PM is hetzelfde als 20:13.",
      "Je hebt vijf cijfers nodig. De code begint met 49.",
    ],
    bewijsstuk:
      "Toegang verleend! Op het bureaublad staat een notitie: 'Het briefje op tafel is versleuteld. " +
      "De sleutel is het laatste cijfer van deze toegangscode.'",
  },
  {
    id: "briefje",
    titel: "Het versleutelde briefje",
    antwoord: "ACHTER DE KAST", // spaties tellen niet mee, dus "achterdekast" is ook goed
    vereist: "laptop",
    hints: [
      "De sleutel is 5: schuif elke letter 5 plaatsen terug in het alfabet.",
      "F wordt A, H wordt C en M wordt H.",
      "Het eerste woord is ACHTER.",
    ],
    bewijsstuk:
      "Achter de kast staat een kluis met een cijferslot van drie cijfers. Er plakt een geel briefje op " +
      "met codes die iemand eerder heeft geprobeerd, en wat het slot daarvan vond.",
  },
  {
    id: "kluis",
    titel: "De laatste kluis",
    antwoord: "394",
    vereist: "briefje",
    hints: [
      "Begin bij 186: geen van die cijfers zit in de code.",
      "Uit 013, 906 en 039 volgt: de 9 en de 3 zitten erin, de 0 niet.",
      "De 3 staat vooraan.",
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

// Persoonlijke Mystery Box: velden in de link en hun maximale lengte
// Voorbeeld: index.html?voor=Lisa&van=Sam&bericht=Gefeliciteerd!
export const MAX_LENGTE = { voor: 30, van: 30, bericht: 200 };

// "-v2": nieuwe, moeilijkere puzzels, dus oude voortgang wordt niet meer gebruikt
const OPSLAG_SLEUTEL = "mysterybox-dossier-" + DOSSIER.nummer + "-v2";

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

/**
 * Leest de persoonlijke gegevens uit het stukje na het vraagteken in de link.
 * leesPersonalisatie("?voor=Lisa&bericht=Hoera") → { voor: "Lisa", van: "", bericht: "Hoera" }
 * Geeft null als er geen naam én geen boodschap in staat (dan is het een gewone Mystery Box).
 * Te lange tekst wordt afgekapt.
 */
export function leesPersonalisatie(zoektekst) {
  const params = new URLSearchParams(zoektekst || "");
  const gegevens = {};
  for (const veld of Object.keys(MAX_LENGTE)) {
    gegevens[veld] = (params.get(veld) || "").trim().slice(0, MAX_LENGTE[veld]);
  }
  return gegevens.voor || gegevens.bericht ? gegevens : null;
}

/**
 * Maakt de link die je naar een klant stuurt.
 * maakPersoonlijkeLink("https://site.nl/index.html", { voor: "Lisa" }) → "https://site.nl/index.html?voor=Lisa"
 */
export function maakPersoonlijkeLink(basisUrl, gegevens) {
  const url = new URL(basisUrl);
  url.search = "";
  url.hash = "";
  for (const veld of Object.keys(MAX_LENGTE)) {
    const waarde = String(gegevens[veld] || "").trim().slice(0, MAX_LENGTE[veld]);
    if (waarde) url.searchParams.set(veld, waarde);
  }
  return url.toString();
}

// ===========================================================================
// 3. HET SPEL
// ===========================================================================

function legeStaat(persoonlijk = null) {
  const perPuzzel = (waarde) => Object.fromEntries(PUZZELS.map((p) => [p.id, waarde]));
  return {
    persoonlijk, // null of { voor, van, bericht }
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
      if (!tekst) return null;
      const geladen = JSON.parse(tekst);
      if (!("persoonlijk" in geladen)) geladen.persoonlijk = null; // oude opslag
      return geladen;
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
      const persoonlijk = staat.persoonlijk;
      staat = legeStaat(persoonlijk);
      staat.spelernaam =
        String(naam).trim() || (persoonlijk && persoonlijk.voor) || "Detective";
      staat.startTijd = nu();
      bewaar();
    },

    /**
     * Maakt van dit spel een persoonlijke Mystery Box (of weer een gewone met null).
     * Als de gegevens veranderen, begint het spel opnieuw.
     */
    zetPersoonlijk(gegevens) {
      const nieuw = gegevens || null;
      if (JSON.stringify(nieuw) === JSON.stringify(staat.persoonlijk)) return false;
      staat = legeStaat(nieuw);
      bewaar();
      return true;
    },

    /** De persoonlijke gegevens, of null bij een gewone Mystery Box. */
    persoonlijk() {
      return staat.persoonlijk ? { ...staat.persoonlijk } : null;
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
        bericht: staat.persoonlijk ? staat.persoonlijk.bericht : "",
        van: staat.persoonlijk ? staat.persoonlijk.van : "",
      };
    },

    /** Opnieuw spelen. Een persoonlijke Mystery Box blijft persoonlijk. */
    reset() {
      staat = legeStaat(staat.persoonlijk);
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

/**
 * opties.zoektekst – het stukje na het vraagteken in de link (location.search)
 * opties.basisUrl  – adres van de pagina, nodig om persoonlijke links te maken
 */
export function koppelAanPagina(spel, doc = document, opties = {}) {
  let timer = null;
  let voorbeeldModus = false; // true als de maker een persoonlijke box test

  const alle = (selector, binnen = doc) => Array.from(binnen.querySelectorAll(selector));
  const zet = (selector, tekst, binnen = doc) =>
    alle(selector, binnen).forEach((el) => (el.textContent = tekst));
  const verberg = (selector, verbergen) =>
    alle(selector).forEach((el) => (el.hidden = verbergen));

  function toonScherm(naam) {
    alle("[data-scherm]").forEach((scherm) => {
      scherm.hidden = scherm.dataset.scherm !== naam;
    });
    if (naam === "kamer") werkKamerBij();
    if (zoekPuzzel(naam)) vulPuzzelScherm(naam);
    if (naam === "einde") vulEindscherm();
    if (naam === "maker") werkLinkBij();
    if (typeof window !== "undefined" && window.scrollTo) {
      try { window.scrollTo(0, 0); } catch { /* niet belangrijk */ }
    }
  }

  /** Naar het dossier: verder waar de speler was. */
  function naarDossier() {
    if (spel.isKlaar()) toonScherm("einde");
    else if (spel.isGestart()) toonScherm("kamer");
    else toonScherm("start");
  }

  /** Laat de persoonlijke teksten zien of verbergt ze. */
  function pasPersoonlijkToe() {
    const p = spel.persoonlijk();
    verberg("[data-persoonlijk]", !p);
    verberg("[data-niet-persoonlijk]", !!p);
    verberg("[data-p-van-regel]", !(p && p.van));
    verberg("[data-p-bericht-blok]", !(p && p.bericht));
    verberg("[data-voorbeeld]", !voorbeeldModus);
    zet("[data-p-voor]", p ? p.voor : "");
    zet("[data-p-van]", p ? p.van : "");
    zet("[data-p-bericht]", p ? p.bericht : "");

    const naamVeld = doc.querySelector("[data-spelernaam]");
    if (naamVeld) naamVeld.value = p && p.voor ? p.voor : "";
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
    pasPersoonlijkToe();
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

  // --- Maker van persoonlijke Mystery Boxen ---
  function makerGegevens() {
    const form = doc.querySelector("[data-maker-form]");
    const gegevens = {};
    for (const veld of Object.keys(MAX_LENGTE)) {
      const el = form ? form.querySelector(`[name="${veld}"]`) : null;
      gegevens[veld] = el ? el.value : "";
    }
    return gegevens;
  }

  function huidigeLink() {
    const basis = opties.basisUrl || "https://jullie-site.github.io/mystery-box/index.html";
    return maakPersoonlijkeLink(basis, makerGegevens());
  }

  function werkLinkBij() {
    const p = leesPersonalisatie(new URL(huidigeLink()).search);
    alle("[data-maker-link]").forEach((el) => {
      el.value = p ? huidigeLink() : "";
      el.placeholder = "Vul een naam of boodschap in";
    });
    zet("[data-maker-melding]", "");
  }

  async function kopieerLink() {
    const veld = doc.querySelector("[data-maker-link]");
    if (!veld || !veld.value) {
      zet("[data-maker-melding]", "Vul eerst een naam of boodschap in.");
      return;
    }
    try {
      await navigator.clipboard.writeText(veld.value);
      zet("[data-maker-melding]", "Link gekopieerd! Stuur hem naar de klant.");
    } catch {
      veld.select();
      zet("[data-maker-melding]", "Kopiëren lukte niet automatisch: de link is geselecteerd, druk op Ctrl+C.");
    }
  }

  function probeerVoorbeeld() {
    const p = leesPersonalisatie(new URL(huidigeLink()).search);
    if (!p) {
      zet("[data-maker-melding]", "Vul minstens een naam of een geheime boodschap in.");
      return;
    }
    voorbeeldModus = true;
    spel.zetPersoonlijk(p);
    spel.reset();
    stopTimer();
    zet("[data-timer]", "00:00");
    pasPersoonlijkToe();
    toonScherm("start");
  }

  function stopVoorbeeld() {
    voorbeeldModus = false;
    spel.zetPersoonlijk(null);
    stopTimer();
    zet("[data-timer]", "00:00");
    pasPersoonlijkToe();
  }

  // --- Klikken (één luisteraar voor de hele pagina) ---
  doc.addEventListener("click", (event) => {
    const el = event.target.closest("[data-actie], [data-open], [data-hint]");
    if (!el) return;
    const actie = el.dataset.actie;

    if (actie === "start") {
      const naamVeld = doc.querySelector("[data-spelernaam]");
      spel.start(naamVeld ? naamVeld.value : "");
      startTimer();
      toonScherm("kamer");
    } else if (actie === "home") {
      if (spel.persoonlijk() && !voorbeeldModus) {
        naarDossier(); // een klant met een persoonlijke link ziet geen winkel
      } else {
        if (voorbeeldModus) stopVoorbeeld();
        toonScherm("home");
      }
    } else if (actie === "kies-dossier") {
      naarDossier();
    } else if (actie === "maker") {
      toonScherm("maker");
    } else if (actie === "kopieer-link") {
      kopieerLink();
    } else if (actie === "probeer-persoonlijk") {
      probeerVoorbeeld();
    } else if (actie === "stop-voorbeeld") {
      stopVoorbeeld();
      toonScherm("maker");
    } else if (actie === "terug") {
      toonScherm("kamer");
    } else if (actie === "opnieuw") {
      spel.reset();
      stopTimer();
      zet("[data-timer]", "00:00");
      pasPersoonlijkToe();
      toonScherm(spel.persoonlijk() ? "start" : "home");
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

  // --- Live de link bijwerken tijdens het typen in de maker ---
  doc.addEventListener("input", (event) => {
    if (event.target.closest("[data-maker-form]")) werkLinkBij();
  });

  // --- Antwoorden versturen ---
  doc.addEventListener("submit", (event) => {
    if (event.target.closest("[data-maker-form]")) {
      event.preventDefault();
      probeerVoorbeeld();
      return;
    }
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

  // --- Beginscherm kiezen ---
  const uitLink = leesPersonalisatie(opties.zoektekst || "");
  if (uitLink) {
    spel.zetPersoonlijk(uitLink); // begint alleen opnieuw als het een andere link is
  } else if (spel.persoonlijk()) {
    spel.zetPersoonlijk(null); // geen persoonlijke link meer: gewone Mystery Box
  }
  pasPersoonlijkToe();

  if (spel.isKlaar()) {
    toonScherm("einde");
  } else if (spel.isGestart()) {
    startTimer();
    toonScherm("kamer");
  } else {
    toonScherm(uitLink ? "start" : "home");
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
    if (document.querySelector("[data-scherm]")) {
      koppelAanPagina(spel, document, {
        zoektekst: window.location.search,
        basisUrl: window.location.href,
      });
    }
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", begin);
  } else {
    begin();
  }
}
