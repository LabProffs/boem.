/**
 * Mystery Box – app.js
 * Dossier 001: Het verdwenen prototype
 *
 * Verantwoordelijke: Product
 *
 * Opbouw van dit bestand:
 *   1. Spelgegevens       – voorwerpen in de kamer, puzzels, inventaris, bewijs, verdachten
 *   2. Hulpfuncties       – antwoorden controleren, Caesar-code, tijd, score, persoonlijke links
 *   3. Het spel           – voortgang, inventaris, notitieboek, voorwerpen gebruiken
 *   4. Koppeling met HTML – knoppen, formulieren en schermen in index.html laten werken
 *
 * HOE DE PUZZELS SAMENHANGEN
 *
 *   Laptop (logboek, 49725) ─► e-mail met de sleutel: "schuif 5 terug" ──┐
 *   Prullenbak (doorzoeken) ─► versleuteld briefje in je inventaris ─────┴─► Bureaula (VOLT)
 *   Bureaula ─► UV-lamp in je inventaris
 *   UV-lamp gebruiken op het whiteboard ─► kraakpogingen voor de kluis
 *   Kluis (394) ─► foto van het prototype, ondertekend "B.B."
 *   Alle bewijs in het notitieboek ─► Prikbord: wie heeft het prototype weggehaald?
 *
 * De laptop, de prullenbak, de bureaula, het whiteboard en de kluis zijn vanaf het begin
 * te bekijken: de speler moet zelf uitzoeken welke informatie waar hoort.
 * Alleen de beschuldiging op het prikbord kan pas als de kluis open is.
 *
 * ---------------------------------------------------------------------------
 * AFSPRAKEN MET MARKETING (index.html)
 * app.js zoekt elementen via data-attributen, dus id's en classes zijn vrij te kiezen.
 *
 *   Schermen (alleen het actieve scherm is zichtbaar):
 *     data-scherm="home"         startscherm met alle dossiers
 *     data-scherm="maker"        persoonlijke Mystery Box maken
 *     data-scherm="start"        intro van Dossier 001
 *     data-scherm="kamer"        de kamer met alle voorwerpen
 *     data-scherm="<object-id>"  één scherm per voorwerp: laptop, prullenbak, la, whiteboard, kluis, prikbord
 *     data-scherm="notitieboek"  al het verzamelde bewijs
 *     data-scherm="einde"        certificaat
 *
 *   Kamer (één tekening met klikbare plekken eroverheen):
 *     <div data-midden>                    scrollvak; begint op een smal scherm in het midden
 *     <button data-open="laptop"> ... <span data-status></span></button>   één knop per voorwerp
 *       → krijgt de class "vergrendeld" of "opgelost"; data-status wordt gevuld met tekst
 *     <p data-kamer-melding>
 *
 *   Spelbalk (inventaris + notitieboek, zichtbaar tijdens het spelen):
 *     <div data-spelbalk>, <div data-inventaris>, <p data-voorwerp-info>
 *     <button data-actie="notitieboek"> met <span data-notitie-aantal>
 *     <ol data-notitieboek-lijst>                    in het notitieboekscherm
 *
 *   In een puzzelscherm:
 *     <form data-puzzel-form="laptop"><input name="antwoord"><button type="submit"></form>
 *     <p data-feedback>, <button data-hint="laptop">, <p data-hint-tekst>, <div data-bewijsstuk hidden>
 *     <div data-gebruik-opties data-doel="laptop">   knoppen om een voorwerp hier te gebruiken
 *     <p data-gebruik-melding>
 *
 *   Whiteboard: <div data-donker> (voor de UV-lamp) en <div data-licht hidden> (erna)
 *   Prullenbak: <p data-vondst-melding>
 *   Prikbord:   <button data-beschuldig="stagiair|beheerder|concurrent">
 *
 *   Navigatie: data-actie="home" | "kies-dossier" | "maker" | "start" | "terug" | "opnieuw" | "notitieboek"
 *   Maker:     data-maker-form, data-maker-link, data-maker-melding, data-actie="kopieer-link" | "probeer-persoonlijk"
 *   Persoonlijk: data-persoonlijk, data-niet-persoonlijk, data-p-voor, data-p-van, data-p-bericht,
 *                data-p-van-regel, data-p-bericht-blok, data-voorbeeld, data-actie="stop-voorbeeld"
 *   Eindscherm: data-eind-naam, data-eind-tijd, data-eind-score, data-eind-datum
 * ---------------------------------------------------------------------------
 */

// ===========================================================================
// 1. SPELGEGEVENS
// ===========================================================================

export const DOSSIER = {
  nummer: "001",
  titel: "Het verdwenen prototype",
};

/** De drie verdachten op het prikbord. */
export const VERDACHTEN = {
  stagiair: { naam: "Bo Brouwer", rol: "Stagiair" },
  beheerder: { naam: "Bas Bakker", rol: "Beheerder van het lab" },
  concurrent: { naam: "Dr. Vera Vos", rol: "Uitvinder bij het concurrerende team" },
};

/** Voorwerpen die in de inventaris kunnen komen. */
export const VOORWERPEN = {
  briefje: {
    naam: "Verfrommeld briefje",
    beschrijving: "In hoofdletters staat er: HTIJ QFIJ NX ATQY",
  },
  uvlamp: {
    naam: "UV-lamp",
    beschrijving: "Een kleine lamp met paars licht. Daarmee zie je onzichtbare inkt.",
  },
};

/** Alles wat in het notitieboek kan komen. */
export const BEWIJS = {
  opdracht: {
    titel: "De opdracht",
    tekst:
      "Het prototype verdween vanavond uit het lab. Drie mensen hebben een sleutel: " +
      "stagiair Bo Brouwer, beheerder Bas Bakker en Dr. Vera Vos van het concurrerende team.",
  },
  logboek: {
    titel: "Beveiligingslogboek",
    tekst: "Om 20:13 viel de camera in het lab uit. Om 20:38 werd er in het lab een kast verschoven.",
  },
  email: {
    titel: "E-mail op de laptop",
    tekst:
      "Van Bas Bakker (beheerder), 20:12: 'Er lekt water bij de kast in het lab! Ik ga er nu heen " +
      "en breng alles in veiligheid.' Onderaan staat: 'Briefjes versleutel ik zoals altijd: schuif " +
      "elke letter terug met het laatste cijfer van de toegangscode.'",
  },
  treinkaartje: {
    titel: "Treinkaartje uit de prullenbak",
    tekst: "Op naam van B. Brouwer. Ingecheckt om 19:42 op station Science Park.",
  },
  visitekaartje: {
    titel: "Visitekaartje uit de bureaula",
    tekst:
      "Dr. Vera Vos. Op de achterkant: 'Tot volgende week! Ik sta tot zondag op de beurs in Berlijn. – Vera'",
  },
  pogingen: {
    titel: "Kraakpogingen op het whiteboard (UV-inkt)",
    tekst:
      "186: geen enkel cijfer klopt · 013: één cijfer klopt, maar op de verkeerde plek · " +
      "906: één cijfer klopt, maar op de verkeerde plek · 039: twee cijfers kloppen, allebei op de " +
      "verkeerde plek · 824: één cijfer klopt en staat op de goede plek",
  },
  foto: {
    titel: "Foto uit de kluis",
    tekst:
      "Het prototype ligt op een plank in opslagruimte B. Op de achterkant: " +
      "'In veiligheid gebracht vanwege de lekkage. – B.B.'",
  },
};

/** Alle voorwerpen in de kamer en wat ze doen. */
export const OBJECTEN = {
  laptop: { naam: "Laptop", soort: "puzzel", puzzel: "laptop" },
  prullenbak: {
    naam: "Prullenbak",
    soort: "zoeken",
    vondst: { voorwerpen: ["briefje"], bewijs: ["treinkaartje"] },
  },
  la: { naam: "Bureaula", soort: "puzzel", puzzel: "la" },
  whiteboard: {
    naam: "Whiteboard",
    soort: "gebruiken",
    nodig: "uvlamp",
    vondst: { bewijs: ["pogingen"] },
    goedBericht:
      "Onder het paarse licht verschijnt onzichtbare inkt: iemand heeft hier kraakpogingen voor de kluis opgeschreven!",
  },
  kluis: { naam: "Kluis", soort: "puzzel", puzzel: "kluis" },
  prikbord: { naam: "Prikbord", soort: "puzzel", puzzel: "dader" },
  plant: {
    naam: "Plant",
    soort: "decor",
    tekst: "Gewoon een plant. Er zit niets in, onder of achter. Hij kan wel wat water gebruiken.",
  },
};

export const PUZZELS = [
  {
    id: "laptop",
    titel: "Het beveiligingslogboek",
    antwoord: "49725",
    vereist: [],
    hints: [
      "Niet elke gebeurtenis vond plaats in het LAB.",
      "Let op de tijdnotatie: 8:13 PM is hetzelfde als 20:13.",
      "Je hebt vijf cijfers nodig. De code begint met 49.",
    ],
    beloning: { bewijs: ["logboek", "email"] },
    bewijsstuk: "Toegang verleend! In de inbox staat een e-mail. " + BEWIJS.email.tekst,
  },
  {
    id: "la",
    titel: "De bureaula",
    antwoord: "VOLT",
    vereist: [],
    hints: [
      "De code van de la staat versleuteld op het briefje uit de prullenbak.",
      "De sleutel staat in de e-mail op de laptop: schuif elke letter 5 plaatsen terug.",
      "Ontcijferd staat er: CODE LADE IS ....",
    ],
    beloning: { voorwerpen: ["uvlamp"], bewijs: ["visitekaartje"] },
    bewijsstuk:
      "Klik! De la schuift open. Erin liggen een UV-lamp en een visitekaartje. " +
      "De lamp zit nu in je inventaris, het kaartje in je notitieboek.",
  },
  {
    id: "kluis",
    titel: "De kluis",
    antwoord: "394",
    vereist: [],
    hints: [
      "Sommige aanwijzingen zie je alleen met UV-licht. Kijk eens goed naar het whiteboard.",
      "Uit 013, 906 en 039 volgt: de 9 en de 3 zitten erin, de 0 niet.",
      "De 3 staat vooraan.",
    ],
    beloning: { bewijs: ["foto"] },
    bewijsstuk: "De kluis gaat open. Geen prototype, wel een foto. " + BEWIJS.foto.tekst,
  },
  {
    id: "dader",
    titel: "Wie heeft het prototype weggehaald?",
    antwoord: "BEHEERDER",
    vereist: ["kluis"],
    slotBericht: "Je hebt nog niet genoeg bewijs. Open eerst de kluis.",
    foutBerichten: {
      STAGIAIR:
        "Bo Brouwer checkte om 19:42 al in op het station, nog vóór de lekkage. Zij kan het niet zijn.",
      CONCURRENT: "Vera Vos staat deze week op een beurs in Berlijn. Zij kan het niet zijn.",
    },
    hints: [
      "Twee verdachten hebben de initialen B.B. Wie van hen was er vanavond niet?",
      "Vergelijk de tijden in je notitieboek: wanneer vertrok de stagiair en wanneer begon de lekkage?",
      "Wie wist er van de lekkage?",
    ],
    beloning: {},
    bewijsstuk:
      "Juist! Om 20:12 ontdekte beheerder Bas Bakker een lekkage bij de kast. Door het water viel de " +
      "camera uit. Bas schoof de kast opzij en bracht het prototype naar opslagruimte B, maar vergat " +
      "in de haast iedereen te vertellen waar het lag. Het prototype is veilig: de wedstrijd gaat morgen gewoon door!",
  },
];

// Puntentelling (maximaal 1000 punten)
export const PUNTEN = {
  perPuzzel: 180, // 4 puzzels = 720
  aftrekFouteGok: 20, // per fout antwoord
  aftrekFouteBeschuldiging: 100, // per verkeerde verdachte
  aftrekHint: 40, // per gebruikte hint
  maxTijdbonus: 280,
  volleBonusTot: 10 * 60 * 1000, // binnen 10 minuten: volle bonus
  geenBonusNa: 30 * 60 * 1000, // na 30 minuten: geen bonus meer
};

// Persoonlijke Mystery Box: velden in de link en hun maximale lengte
// De link wordt index.html?box=... ; oude links als index.html?voor=Lisa&bericht=Hoera blijven werken
export const MAX_LENGTE = { voor: 30, van: 30, bericht: 200 };

// "-v3": nieuwe opbouw van het dossier, oude voortgang wordt niet meer gebruikt
const OPSLAG_SLEUTEL = "mysterybox-dossier-" + DOSSIER.nummer + "-v3";

// ===========================================================================
// 2. HULPFUNCTIES (los te testen in tests.js)
// ===========================================================================

/** Zoekt een puzzel op id. Geeft undefined als hij niet bestaat. */
export function zoekPuzzel(id) {
  return PUZZELS.find((p) => p.id === id);
}

/** Maakt invoer gelijk: hoofdletters, zonder spaties of streepjes. " 4 97-25 " → "49725" */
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
 * ontcijferCaesar("HTIJ QFIJ NX ATQY", 5) → "CODE LADE IS VOLT"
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
export function berekenScore({
  aantalOpgelost,
  fouteGokken = 0,
  fouteBeschuldigingen = 0,
  hints = 0,
  speeltijdMs = 0,
}) {
  let score = aantalOpgelost * PUNTEN.perPuzzel;
  score -= fouteGokken * PUNTEN.aftrekFouteGok;
  score -= fouteBeschuldigingen * PUNTEN.aftrekFouteBeschuldiging;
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
 * Maakt van tekst een code die je niet meer gewoon kunt lezen (Base64url).
 * Zo staat de geheime boodschap niet leesbaar in de adresbalk.
 * Let op: dit is verbergen, geen beveiliging. Wie de code bewust ontcijfert, kan de tekst nog lezen.
 * codeerGegevens('{"voor":"Lisa"}') → "eyJ2b29yIjoiTGlzYSJ9"
 */
export function codeerGegevens(tekst) {
  const bytes = new TextEncoder().encode(String(tekst)); // ook é, ë en emoji werken
  let binair = "";
  for (const byte of bytes) binair += String.fromCharCode(byte);
  return btoa(binair).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Zet een code van codeerGegevens weer om naar tekst. Geeft null bij een kapotte code. */
export function decodeerGegevens(code) {
  try {
    let base64 = String(code).replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4) base64 += "=";
    const binair = atob(base64);
    const bytes = Uint8Array.from(binair, (teken) => teken.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

/** Maakt de velden schoon: alleen tekst, zonder spaties aan de randen, niet te lang. */
function schoonPersoonlijk(bron) {
  const gegevens = {};
  for (const veld of Object.keys(MAX_LENGTE)) {
    const waarde = bron && typeof bron[veld] === "string" ? bron[veld] : "";
    gegevens[veld] = waarde.trim().slice(0, MAX_LENGTE[veld]);
  }
  return gegevens.voor || gegevens.bericht ? gegevens : null;
}

/**
 * Leest de persoonlijke gegevens uit het stukje na het vraagteken in de link.
 *   Nieuwe links: ?box=<code>                       → de gegevens zijn niet leesbaar in de adresbalk
 *   Oude links:   ?voor=Lisa&van=Sam&bericht=Hoera  → blijven werken
 * Geeft null als er geen naam én geen boodschap in staat, of als de code kapot is
 * (dan wordt het gewoon een normale Mystery Box). Te lange tekst wordt afgekapt.
 */
export function leesPersonalisatie(zoektekst) {
  const params = new URLSearchParams(zoektekst || "");
  if (params.has("box")) {
    const tekst = decodeerGegevens(params.get("box"));
    if (tekst === null) return null;
    try {
      return schoonPersoonlijk(JSON.parse(tekst));
    } catch {
      return null;
    }
  }
  const oud = {};
  for (const veld of Object.keys(MAX_LENGTE)) oud[veld] = params.get(veld) || "";
  return schoonPersoonlijk(oud);
}

/**
 * Maakt de link die je naar een klant stuurt. De gegevens staan gecodeerd in ?box=...
 * maakPersoonlijkeLink("https://site.nl/index.html", { voor: "Lisa" }) → "https://site.nl/index.html?box=eyJ2b29yIjoiTGlzYSJ9"
 */
export function maakPersoonlijkeLink(basisUrl, gegevens) {
  const url = new URL(basisUrl);
  url.search = "";
  url.hash = "";
  const schoon = schoonPersoonlijk(gegevens);
  if (schoon) {
    const alleenGevuld = Object.fromEntries(Object.entries(schoon).filter(([, waarde]) => waarde));
    url.searchParams.set("box", codeerGegevens(JSON.stringify(alleenGevuld)));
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
    doorzocht: [], // ids van doorzochte voorwerpen (bijv. prullenbak)
    onthuld: [], // ids van voorwerpen waarop iets is gebruikt (bijv. whiteboard)
    inventaris: [], // ids uit VOORWERPEN
    notitieboek: [], // ids uit BEWIJS, in de volgorde waarin ze gevonden zijn
    fouteGokken: perPuzzel(0),
    hintsGebruikt: perPuzzel(0),
  };
}

/**
 * Maakt een nieuw spel.
 * opties.nu     – functie die de huidige tijd geeft (handig voor tests)
 * opties.opslag – bijvoorbeeld window.localStorage, zodat voortgang bewaard blijft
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
      return { ...legeStaat(), ...JSON.parse(tekst) };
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

  /** Voegt voorwerpen en bewijs toe. Geeft terug wat echt nieuw was. */
  function geefBeloning(beloning = {}) {
    const nieuw = { voorwerpen: [], bewijs: [] };
    for (const id of beloning.voorwerpen || []) {
      if (!staat.inventaris.includes(id)) {
        staat.inventaris.push(id);
        nieuw.voorwerpen.push(id);
      }
    }
    for (const id of beloning.bewijs || []) {
      if (!staat.notitieboek.includes(id)) {
        staat.notitieboek.push(id);
        nieuw.bewijs.push(id);
      }
    }
    return nieuw;
  }

  const spel = {
    start(naam = "") {
      const persoonlijk = staat.persoonlijk;
      staat = legeStaat(persoonlijk);
      staat.spelernaam =
        String(naam).trim() || (persoonlijk && persoonlijk.voor) || "Detective";
      staat.startTijd = nu();
      geefBeloning({ bewijs: ["opdracht"] });
      bewaar();
    },

    isGestart() {
      return staat.startTijd !== null;
    },

    isOpgelost(id) {
      return staat.opgelost.includes(id);
    },

    /** Een puzzel is beschikbaar als alle puzzels in 'vereist' zijn opgelost. */
    isBeschikbaar(id) {
      const puzzel = zoekPuzzel(id);
      if (!puzzel) return false;
      return puzzel.vereist.every((v) => spel.isOpgelost(v));
    },

    isKlaar() {
      return staat.opgelost.length === PUZZELS.length;
    },

    /**
     * Probeert een antwoord. Geeft een object terug:
     *   { status, bericht, bewijsstuk?, nieuw?, klaar? }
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
        const vorige = zoekPuzzel(puzzel.vereist.find((v) => !spel.isOpgelost(v)));
        return {
          status: "vergrendeld",
          bericht: puzzel.slotBericht || `Los eerst "${vorige.titel}" op.`,
        };
      }
      if (normaliseer(invoer) === "") {
        return { status: "leeg", bericht: "Vul eerst een antwoord in." };
      }

      if (controleerAntwoord(id, invoer)) {
        staat.opgelost.push(id);
        const nieuw = geefBeloning(puzzel.beloning);
        if (spel.isKlaar()) staat.eindTijd = nu();
        bewaar();
        return {
          status: "goed",
          bericht: "Goed zo!",
          bewijsstuk: puzzel.bewijsstuk,
          nieuw,
          klaar: spel.isKlaar(),
        };
      }

      staat.fouteGokken[id] += 1;
      bewaar();
      const eigenBericht = puzzel.foutBerichten && puzzel.foutBerichten[normaliseer(invoer)];
      return {
        status: "fout",
        bericht: eigenBericht || `Helaas, dat klopt niet. (poging ${staat.fouteGokken[id]})`,
      };
    },

    /** Doorzoekt een voorwerp (zoals de prullenbak). Alleen de eerste keer vind je iets. */
    doorzoek(objectId) {
      const object = OBJECTEN[objectId];
      if (!object || object.soort !== "zoeken") return { status: "onbekend", nieuw: null };
      if (!spel.isGestart()) spel.start();
      if (staat.doorzocht.includes(objectId)) return { status: "al-doorzocht", nieuw: null };
      staat.doorzocht.push(objectId);
      const nieuw = geefBeloning(object.vondst);
      bewaar();
      return { status: "gevonden", nieuw };
    },

    isDoorzocht(objectId) {
      return staat.doorzocht.includes(objectId);
    },

    isOnthuld(objectId) {
      return staat.onthuld.includes(objectId);
    },

    heeftVoorwerp(voorwerpId) {
      return staat.inventaris.includes(voorwerpId);
    },

    /**
     * Gebruikt een voorwerp uit de inventaris op een voorwerp in de kamer.
     * status: "goed", "al-gedaan", "fout" of "geen-voorwerp". Een fout telt niet als foute gok.
     */
    gebruikVoorwerp(voorwerpId, objectId) {
      if (!spel.heeftVoorwerp(voorwerpId)) {
        return { status: "geen-voorwerp", bericht: "Dat voorwerp heb je niet." };
      }
      const object = OBJECTEN[objectId];
      const voorwerp = VOORWERPEN[voorwerpId];
      if (object && object.soort === "gebruiken" && object.nodig === voorwerpId) {
        if (spel.isOnthuld(objectId)) {
          return { status: "al-gedaan", bericht: "Dat heb je hier al gedaan." };
        }
        staat.onthuld.push(objectId);
        const nieuw = geefBeloning(object.vondst);
        bewaar();
        return { status: "goed", bericht: object.goedBericht, nieuw };
      }
      return {
        status: "fout",
        bericht: `Je probeert de ${voorwerp.naam.toLowerCase()} bij de ${(object ? object.naam : "?").toLowerCase()}, maar er gebeurt niets.`,
      };
    },

    /** De inventaris als lijst met { id, naam, beschrijving }. */
    inventaris() {
      return staat.inventaris.map((id) => ({ id, ...VOORWERPEN[id] }));
    },

    /** Het notitieboek als lijst met { id, titel, tekst }. */
    notitieboek() {
      return staat.notitieboek.map((id) => ({ id, ...BEWIJS[id] }));
    },

    /** Status van een voorwerp in de kamer: "open", "vergrendeld", "opgelost", "doorzocht", "onthuld" of "decor". */
    status(objectId) {
      const object = OBJECTEN[objectId];
      if (!object) return "onbekend";
      if (object.soort === "decor") return "decor";
      if (object.soort === "zoeken") return spel.isDoorzocht(objectId) ? "doorzocht" : "open";
      if (object.soort === "gebruiken") return spel.isOnthuld(objectId) ? "onthuld" : "open";
      if (spel.isOpgelost(object.puzzel)) return "opgelost";
      return spel.isBeschikbaar(object.puzzel) ? "open" : "vergrendeld";
    },

    /** Geeft de volgende hint, of null als er geen hints meer zijn. */
    volgendeHint(id) {
      const puzzel = zoekPuzzel(id);
      if (!puzzel || spel.isOpgelost(id)) return null;
      const gebruikt = staat.hintsGebruikt[id];
      if (gebruikt >= puzzel.hints.length) return null;
      staat.hintsGebruikt[id] += 1;
      bewaar();
      return { tekst: puzzel.hints[gebruikt], nummer: gebruikt + 1, totaal: puzzel.hints.length };
    },

    /** Speeltijd in milliseconden (stopt als het mysterie is opgelost). */
    speeltijd() {
      if (!spel.isGestart()) return 0;
      const einde = staat.eindTijd !== null ? staat.eindTijd : nu();
      return einde - staat.startTijd;
    },

    score() {
      const optellen = (obj) => Object.values(obj).reduce((a, b) => a + b, 0);
      const fouteBeschuldigingen = staat.fouteGokken.dader || 0;
      return berekenScore({
        aantalOpgelost: staat.opgelost.length,
        fouteGokken: optellen(staat.fouteGokken) - fouteBeschuldigingen,
        fouteBeschuldigingen,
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

    /** Maakt van dit spel een persoonlijke Mystery Box (of weer een gewone met null). */
    zetPersoonlijk(gegevens) {
      const nieuw = gegevens || null;
      if (JSON.stringify(nieuw) === JSON.stringify(staat.persoonlijk)) return false;
      staat = legeStaat(nieuw);
      bewaar();
      return true;
    },

    persoonlijk() {
      return staat.persoonlijk ? { ...staat.persoonlijk } : null;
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

const SPEELSCHERMEN = ["kamer", "notitieboek", ...Object.keys(OBJECTEN)];

const STATUS_TEKST = {
  open: "Bekijk",
  vergrendeld: "Op slot",
  opgelost: "Opgelost ✓",
  doorzocht: "Doorzocht ✓",
  onthuld: "Onthuld ✓",
  decor: "Bekijk",
};

/**
 * opties.zoektekst – het stukje na het vraagteken in de link (location.search)
 * opties.basisUrl  – adres van de pagina, nodig om persoonlijke links te maken
 */
export function koppelAanPagina(spel, doc = document, opties = {}) {
  let timer = null;
  let voorbeeldModus = false; // true als de maker een persoonlijke box test
  let huidigScherm = null;
  let vorigScherm = "kamer";

  const alle = (selector, binnen = doc) => Array.from(binnen.querySelectorAll(selector));
  const zet = (selector, tekst, binnen = doc) =>
    alle(selector, binnen).forEach((el) => (el.textContent = tekst));
  const verberg = (selector, verbergen, binnen = doc) =>
    alle(selector, binnen).forEach((el) => (el.hidden = verbergen));
  const maak = (tag, klasse, tekst) => {
    const el = doc.createElement(tag);
    if (klasse) el.className = klasse;
    if (tekst !== undefined) el.textContent = tekst;
    return el;
  };

  function toonScherm(naam) {
    if (huidigScherm && huidigScherm !== "notitieboek") vorigScherm = huidigScherm;
    huidigScherm = naam;
    alle("[data-scherm]").forEach((scherm) => {
      scherm.hidden = scherm.dataset.scherm !== naam;
    });
    verberg("[data-spelbalk]", !SPEELSCHERMEN.includes(naam));
    zet("[data-voorwerp-info]", "");
    werkSpelbalkBij();

    if (naam === "kamer") werkKamerBij();
    if (OBJECTEN[naam]) vulObjectScherm(naam);
    if (naam === "notitieboek") vulNotitieboek();
    if (naam === "einde") vulEindscherm();
    if (naam === "maker") werkLinkBij();
    if (typeof window !== "undefined" && window.scrollTo) {
      try { window.scrollTo(0, 0); } catch { /* niet belangrijk */ }
    }
  }

  function naarDossier() {
    if (spel.isKlaar()) toonScherm("einde");
    else if (spel.isGestart()) toonScherm("kamer");
    else toonScherm("start");
  }

  // --- Persoonlijke teksten ---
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

  // --- Spelbalk: inventaris en notitieboek ---
  function werkSpelbalkBij() {
    alle("[data-inventaris]").forEach((vak) => {
      vak.replaceChildren();
      const items = spel.inventaris();
      if (items.length === 0) {
        vak.append(maak("span", "leeg", "Nog niets gevonden"));
      }
      for (const item of items) {
        const knop = maak("button", "voorwerp", item.naam);
        knop.type = "button";
        knop.dataset.voorwerp = item.id;
        vak.append(knop);
      }
    });
    zet("[data-notitie-aantal]", String(spel.notitieboek().length));
  }

  function vulNotitieboek() {
    alle("[data-notitieboek-lijst]").forEach((lijst) => {
      lijst.replaceChildren();
      for (const notitie of spel.notitieboek()) {
        const li = maak("li");
        li.append(maak("strong", "", notitie.titel), maak("p", "", notitie.tekst));
        lijst.append(li);
      }
    });
  }

  function vondstTekst(nieuw) {
    if (!nieuw) return "";
    const delen = [];
    if (nieuw.voorwerpen.length) {
      delen.push("In je inventaris: " + nieuw.voorwerpen.map((id) => VOORWERPEN[id].naam).join(", ") + ".");
    }
    if (nieuw.bewijs.length) {
      delen.push("In je notitieboek: " + nieuw.bewijs.map((id) => BEWIJS[id].titel).join(", ") + ".");
    }
    return delen.join(" ");
  }

  // --- Kamer ---
  let kamerGecentreerd = false;
  function werkKamerBij() {
    // Op een smal scherm de kamer de eerste keer in het midden laten beginnen
    if (!kamerGecentreerd) {
      alle("[data-midden]").forEach((el) => (el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2));
      kamerGecentreerd = true;
    }
    alle("[data-open]").forEach((knop) => {
      const id = knop.dataset.open;
      const status = spel.status(id);
      knop.classList.toggle("opgelost", ["opgelost", "doorzocht", "onthuld"].includes(status));
      knop.classList.toggle("vergrendeld", status === "vergrendeld");
      zet("[data-status]", STATUS_TEKST[status] || "", knop);
    });
    zet("[data-kamer-melding]", "");
  }

  // --- Schermen per voorwerp ---
  function vulObjectScherm(id) {
    const scherm = doc.querySelector(`[data-scherm="${id}"]`);
    if (!scherm) return;
    const object = OBJECTEN[id];

    zet("[data-feedback]", "", scherm);
    zet("[data-hint-tekst]", "", scherm);
    zet("[data-gebruik-melding]", "", scherm);

    if (object.soort === "zoeken") {
      const uitkomst = spel.doorzoek(id);
      zet(
        "[data-vondst-melding]",
        uitkomst.status === "gevonden" ? vondstTekst(uitkomst.nieuw) : "Je hebt hier alles al gevonden.",
        scherm
      );
      werkSpelbalkBij();
    }

    if (object.soort === "gebruiken") {
      const onthuld = spel.isOnthuld(id);
      verberg("[data-donker]", onthuld, scherm);
      verberg("[data-licht]", !onthuld, scherm);
    }

    if (object.soort === "puzzel") {
      const puzzelId = object.puzzel;
      const opgelost = spel.isOpgelost(puzzelId);
      const invoer = scherm.querySelector("[data-puzzel-form] input");
      if (invoer) {
        invoer.disabled = opgelost;
        if (!opgelost) {
          invoer.value = "";
          invoer.focus();
        }
      }
      alle("[data-beschuldig]", scherm).forEach((knop) => (knop.disabled = opgelost));
      toonBewijsstuk(scherm, opgelost ? zoekPuzzel(puzzelId).bewijsstuk : null);
    }

    vulGebruikOpties(scherm);
  }

  /** Knoppen om een voorwerp uit je inventaris op dit voorwerp te gebruiken. */
  function vulGebruikOpties(scherm) {
    alle("[data-gebruik-opties]", scherm).forEach((vak) => {
      vak.replaceChildren();
      const doel = vak.dataset.doel;
      const items = spel.inventaris();
      const klaar = OBJECTEN[doel] && OBJECTEN[doel].soort === "gebruiken" && spel.isOnthuld(doel);
      vak.hidden = items.length === 0 || klaar;
      for (const item of items) {
        const knop = maak("button", "knop stil klein", "Gebruik " + item.naam.toLowerCase());
        knop.type = "button";
        knop.dataset.gebruik = item.id;
        knop.dataset.doel = doel;
        vak.append(knop);
      }
    });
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

  /** Verwerkt een antwoord (formulier of beschuldiging) en toont de uitkomst. */
  function verwerkAntwoord(puzzelId, invoerTekst, scherm, invoerVeld) {
    const uitkomst = spel.probeer(puzzelId, invoerTekst);

    alle("[data-feedback]", scherm).forEach((el) => {
      el.textContent =
        uitkomst.status === "goed"
          ? [uitkomst.bericht, vondstTekst(uitkomst.nieuw)].filter(Boolean).join(" ")
          : uitkomst.bericht;
      el.classList.toggle("goed", uitkomst.status === "goed");
      el.classList.toggle("fout", uitkomst.status === "fout" || uitkomst.status === "vergrendeld");
    });

    if (uitkomst.status === "goed") {
      if (invoerVeld) invoerVeld.disabled = true;
      alle("[data-beschuldig]", scherm).forEach((knop) => (knop.disabled = true));
      toonBewijsstuk(scherm, uitkomst.bewijsstuk);
      werkSpelbalkBij();
      vulGebruikOpties(scherm);
      if (uitkomst.klaar) {
        setTimeout(() => toonScherm("einde"), 4000); // tijd om de ontknoping te lezen
      }
    } else if (invoerVeld) {
      invoerVeld.select();
    }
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
    const el = event.target.closest(
      "[data-actie], [data-open], [data-hint], [data-voorwerp], [data-gebruik], [data-beschuldig]"
    );
    if (!el || el.disabled) return;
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
    } else if (actie === "notitieboek") {
      if (huidigScherm === "notitieboek") toonScherm(vorigScherm);
      else toonScherm("notitieboek");
    } else if (actie === "sluit-notitieboek") {
      toonScherm(vorigScherm);
    } else if (actie === "opnieuw") {
      spel.reset();
      stopTimer();
      zet("[data-timer]", "00:00");
      pasPersoonlijkToe();
      toonScherm(spel.persoonlijk() ? "start" : "home");
    } else if (el.dataset.open) {
      const id = el.dataset.open;
      const object = OBJECTEN[id];
      if (object && object.soort === "decor") {
        zet("[data-kamer-melding]", object.tekst);
      } else {
        toonScherm(id);
      }
    } else if (el.dataset.voorwerp) {
      const item = VOORWERPEN[el.dataset.voorwerp];
      if (item) zet("[data-voorwerp-info]", `${item.naam}: ${item.beschrijving}`);
    } else if (el.dataset.gebruik) {
      const scherm = el.closest("[data-scherm]") || doc;
      const uitkomst = spel.gebruikVoorwerp(el.dataset.gebruik, el.dataset.doel);
      const tekst = [uitkomst.bericht, vondstTekst(uitkomst.nieuw)].filter(Boolean).join(" ");
      if (uitkomst.status === "goed") {
        vulObjectScherm(el.dataset.doel);
        werkSpelbalkBij();
      }
      zet("[data-gebruik-melding]", tekst, scherm);
    } else if (el.dataset.beschuldig) {
      const scherm = el.closest("[data-scherm]") || doc;
      verwerkAntwoord("dader", el.dataset.beschuldig, scherm, null);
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

  // --- Formulieren ---
  doc.addEventListener("submit", (event) => {
    if (event.target.closest("[data-maker-form]")) {
      event.preventDefault();
      probeerVoorbeeld();
      return;
    }
    const form = event.target.closest("[data-puzzel-form]");
    if (!form) return;
    event.preventDefault();
    const invoer = form.querySelector("input");
    const scherm = form.closest("[data-scherm]") || form;
    verwerkAntwoord(form.dataset.puzzelForm, invoer ? invoer.value : "", scherm, invoer);
  });

  // --- Beginscherm kiezen ---
  const uitLink = leesPersonalisatie(opties.zoektekst || "");
  if (uitLink) {
    spel.zetPersoonlijk(uitLink); // begint alleen opnieuw als het een andere link is
  } else if (spel.persoonlijk()) {
    spel.zetPersoonlijk(null);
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
  window.mysteryBox = spel; // in de console te gebruiken, bijv. mysteryBox.staat of mysteryBox.reset()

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
