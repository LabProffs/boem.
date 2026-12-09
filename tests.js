/**
 * Mystery Box – tests.js
 * Geautomatiseerde tests voor app.js
 *
 * Uitvoeren in de terminal met Node.js:
 *   node tests.js
 *
 * (Zorg dat "type": "module" in package.json staat, of hernoem dit bestand naar tests.mjs)
 */

import assert from "node:assert/strict";
import {
  DOSSIER,
  PUZZELS,
  PUNTEN,
  MAX_LENGTE,
  zoekPuzzel,
  normaliseer,
  controleerAntwoord,
  ontcijferCaesar,
  formatTijd,
  berekenScore,
  leesPersonalisatie,
  maakPersoonlijkeLink,
  maakSpel,
} from "./app.js";

let geslaagd = 0;
let gefaald = 0;

function test(naam, fn) {
  try {
    fn();
    console.log(`✅ ${naam}`);
    geslaagd++;
  } catch (err) {
    console.error(`❌ ${naam}`);
    console.error(`   ${err.message}`);
    gefaald++;
  }
}

console.log(`\n🧪 Start tests voor ${DOSSIER.titel} (Dossier ${DOSSIER.nummer})...\n`);

// ===========================================================================
// 1. HULPFUNCTIES
// ===========================================================================

test("zoekPuzzel vindt bestaande puzzels en geeft undefined bij onbekende", () => {
  assert.equal(zoekPuzzel("laptop")?.id, "laptop");
  assert.equal(zoekPuzzel("la")?.id, "la");
  assert.equal(zoekPuzzel("kluis")?.id, "kluis");
  assert.equal(zoekPuzzel("dader")?.id, "dader");
  assert.equal(zoekPuzzel("briefje"), undefined); // bestaat niet meer sinds Dossier 001 één kamer is
  assert.equal(zoekPuzzel("bestaat-niet"), undefined);
});

test("normaliseer maakt invoer hoofdletters zonder spaties of streepjes", () => {
  assert.equal(normaliseer(" 4 97-25 "), "49725");
  assert.equal(normaliseer("achter de kast"), "ACHTERDEKAST");
  assert.equal(normaliseer(null), "");
  assert.equal(normaliseer(undefined), "");
});

test("controleerAntwoord valideert de vier puzzelantwoorden correct", () => {
  assert.equal(controleerAntwoord("laptop", "49725"), true);
  assert.equal(controleerAntwoord("laptop", "49-725"), true);
  assert.equal(controleerAntwoord("laptop", "4972"), false); // oude code
  assert.equal(controleerAntwoord("laptop", "12345"), false);

  assert.equal(controleerAntwoord("la", "VOLT"), true);
  assert.equal(controleerAntwoord("la", " volt "), true);
  assert.equal(controleerAntwoord("la", "ATQY"), false); // nog versleuteld

  assert.equal(controleerAntwoord("kluis", "394"), true);
  assert.equal(controleerAntwoord("kluis", "582"), false); // oude code

  assert.equal(controleerAntwoord("dader", "beheerder"), true);
  assert.equal(controleerAntwoord("dader", "stagiair"), false);
  assert.equal(controleerAntwoord("onbekend", "394"), false);
});

test("ontcijferCaesar schuift letters correct terug in het alfabet", () => {
  assert.equal(ontcijferCaesar("NDVW", 3), "KAST");
  // De echte puzzelcode uit index.html met sleutel 5:
  assert.equal(ontcijferCaesar("FHMYJW IJ PFXY", 5), "ACHTER DE KAST");
  // Wrap-around testen (A terug naar Z)
  assert.equal(ontcijferCaesar("ABC", 3), "XYZ");
});

test("formatTijd zet milliseconden netjes om naar mm:ss", () => {
  assert.equal(formatTijd(0), "00:00");
  assert.equal(formatTijd(5000), "00:05");
  assert.equal(formatTijd(125000), "02:05");
  assert.equal(formatTijd(-1000), "00:00");
});

// ===========================================================================
// 2. PUNTENTELLING
// ===========================================================================

test("berekenScore geeft maximale score (1000) bij foutloze snelle run", () => {
  const score = berekenScore({
    aantalOpgelost: 4,
    fouteGokken: 0,
    fouteBeschuldigingen: 0,
    hints: 0,
    speeltijdMs: 8 * 60 * 1000, // 8 minuten (binnen 10 min = volle tijdbonus)
  });
  // 4 * 180 = 720 + 280 tijdbonus = 1000
  assert.equal(score, 1000);
});

test("berekenScore geeft 0 tijdbonus na 30 minuten en trekt fouten, beschuldigingen en hints af", () => {
  const score = berekenScore({
    aantalOpgelost: 4,
    fouteGokken: 2, // -40
    fouteBeschuldigingen: 1, // -100
    hints: 1, // -40
    speeltijdMs: 35 * 60 * 1000, // na 30 min = 0 bonus
  });
  // 4 * 180 = 720 - 40 - 100 - 40 = 540
  assert.equal(score, 540);
});

test("berekenScore komt nooit onder de 0 uit", () => {
  const score = berekenScore({
    aantalOpgelost: 0,
    fouteGokken: 10,
    hints: 5,
    speeltijdMs: 1000,
  });
  assert.equal(score, 0);
});

// ===========================================================================
// 3. PERSOONLIJKE MYSTERY BOX (LINKS & PARAMETERS)
// ===========================================================================

test("maakPersoonlijkeLink en leesPersonalisatie werken samen", () => {
  const link = maakPersoonlijkeLink("https://example.com/index.html", {
    voor: "Lisa",
    van: "Sam en Noor",
    bericht: "Gefeliciteerd met je verjaardag!",
  });

  const url = new URL(link);
  const gelezen = leesPersonalisatie(url.search);

  assert.deepEqual(gelezen, {
    voor: "Lisa",
    van: "Sam en Noor",
    bericht: "Gefeliciteerd met je verjaardag!",
  });
});

test("leesPersonalisatie geeft null bij lege parameters en kapt te lange tekst af", () => {
  assert.equal(leesPersonalisatie(""), null);
  assert.equal(leesPersonalisatie("?van=AlleenVanZonderVoorOfBericht"), null);

  const teLangeNaam = "A".repeat(50);
  const gelezen = leesPersonalisatie(`?voor=${teLangeNaam}`);
  assert.equal(gelezen.voor.length, MAX_LENGTE.voor);
});

// ===========================================================================
// 4. VOLLEDIGE SPELFLOW (END-TO-END LOGICA)
// ===========================================================================

test("volledige spelflow: vergrendeling, inventaris, hints, beschuldiging, opslag en einde", () => {
  // Nep-klok en nep-localStorage voor voorspelbare tests
  let huidigeTijd = 1_000_000;
  const geheugen = new Map();
  const nepOpslag = {
    getItem: (k) => geheugen.get(k) ?? null,
    setItem: (k, v) => geheugen.set(k, v),
  };

  const spel = maakSpel({
    nu: () => huidigeTijd,
    opslag: nepOpslag,
  });

  // Startstaat: alles te bekijken, alleen het prikbord (dader) zit op slot
  assert.equal(spel.isGestart(), false);
  assert.equal(spel.isBeschikbaar("laptop"), true);
  assert.equal(spel.isBeschikbaar("la"), true);
  assert.equal(spel.isBeschikbaar("kluis"), true);
  assert.equal(spel.isBeschikbaar("dader"), false);
  assert.equal(spel.status("prikbord"), "vergrendeld");

  // Spel starten
  spel.start("Sherlock");
  assert.equal(spel.isGestart(), true);
  assert.equal(spel.resultaat().naam, "Sherlock");
  assert.equal(spel.notitieboek().length, 1); // de opdracht

  // Te vroeg beschuldigen mag niet
  assert.equal(spel.probeer("dader", "beheerder").status, "vergrendeld");

  // Hint opvragen en een fout antwoord op de laptop
  const hint1 = spel.volgendeHint("laptop");
  assert.equal(hint1.nummer, 1);
  assert.equal(hint1.totaal, PUZZELS[0].hints.length);
  assert.equal(spel.probeer("laptop", "00000").status, "fout");

  // Laptop oplossen (na 2 minuten)
  huidigeTijd += 2 * 60 * 1000;
  const stap1 = spel.probeer("laptop", "49725");
  assert.equal(stap1.status, "goed");
  assert.equal(stap1.klaar, false);

  // Prullenbak doorzoeken: briefje in de inventaris
  assert.equal(spel.doorzoek("prullenbak").status, "gevonden");
  assert.equal(spel.heeftVoorwerp("briefje"), true);

  // Bureaula oplossen (na nog 2 minuten): UV-lamp in de inventaris
  huidigeTijd += 2 * 60 * 1000;
  assert.equal(spel.probeer("la", "volt").status, "goed");
  assert.equal(spel.heeftVoorwerp("uvlamp"), true);

  // Voorwerp op de verkeerde plek gebruiken telt niet als fout, op het whiteboard werkt het wel
  assert.equal(spel.gebruikVoorwerp("uvlamp", "kluis").status, "fout");
  assert.equal(spel.gebruikVoorwerp("uvlamp", "whiteboard").status, "goed");
  assert.equal(spel.status("whiteboard"), "onthuld");

  // Kluis oplossen (na nog 2 minuten): nu mag je beschuldigen
  huidigeTijd += 2 * 60 * 1000;
  assert.equal(spel.probeer("kluis", "394").status, "goed");
  assert.equal(spel.isBeschikbaar("dader"), true);

  // Verkeerde verdachte, daarna de juiste (na nog 30 seconden -> totaal 06:30)
  const fouteKeuze = spel.probeer("dader", "stagiair");
  assert.equal(fouteKeuze.status, "fout");
  assert.ok(fouteKeuze.bericht.includes("19:42"));
  huidigeTijd += 30 * 1000;
  const stap4 = spel.probeer("dader", "beheerder");
  assert.equal(stap4.status, "goed");
  assert.equal(stap4.klaar, true);
  assert.equal(spel.isKlaar(), true);
  assert.equal(spel.notitieboek().length, 7);

  // Eindresultaat controleren:
  // 720 (4 puzzels) + 280 (tijdbonus) - 40 (1 hint) - 20 (1 fout) - 100 (1 foute beschuldiging) = 840
  const eind = spel.resultaat();
  assert.equal(eind.tijd, "06:30");
  assert.equal(eind.score, 840);

  // Controleren of voortgang bewaard is in opslag
  const herladenSpel = maakSpel({ nu: () => huidigeTijd, opslag: nepOpslag });
  assert.equal(herladenSpel.isKlaar(), true);
  assert.equal(herladenSpel.score(), 840);
});

// ===========================================================================
// 5. KERNFUNCTIE: DE GEHEIME BOODSCHAP STAAT OP HET CERTIFICAAT
// ---------------------------------------------------------------------------
// Een klant maakt een persoonlijke Mystery Box, de ontvanger opent de link en
// speelt het dossier uit, en daarna staat de geheime boodschap op het certificaat.
// Deze tests draaien na ELKE wijziging. Faalt er één, dan is de kernfunctie stuk.
// ===========================================================================

const KLANT = { voor: "Lisa", van: "Sam", bericht: "Je cadeau ligt onder je bed!" };
const SITE = "https://labproffs.github.io/boem./";

/** Nep-klok en nep-localStorage, zodat de tests voorspelbaar zijn. */
function maakTestOmgeving() {
  let tijd = 1_000_000;
  const geheugen = new Map();
  return {
    nu: () => tijd,
    verder: (ms) => (tijd += ms),
    opslag: { getItem: (k) => geheugen.get(k) ?? null, setItem: (k, v) => geheugen.set(k, v) },
  };
}

/** Wat er gebeurt als de ontvanger de link opent (zoals koppelAanPagina in app.js doet). */
function openLink(spel, link) {
  const gegevens = leesPersonalisatie(new URL(link).search);
  spel.zetPersoonlijk(gegevens);
  return gegevens;
}

/** Speelt het hele dossier uit, in de volgorde van de puzzels. */
function speelUit(spel) {
  spel.doorzoek("prullenbak");
  assert.equal(spel.probeer("laptop", "49725").status, "goed");
  assert.equal(spel.probeer("la", "VOLT").status, "goed");
  assert.equal(spel.gebruikVoorwerp("uvlamp", "whiteboard").status, "goed");
  assert.equal(spel.probeer("kluis", "394").status, "goed");
  assert.equal(spel.probeer("dader", "beheerder").status, "goed");
  assert.equal(spel.isKlaar(), true);
}

test("Kernfunctie (gewoon): na het uitspelen staat de geheime boodschap op het certificaat", () => {
  const link = maakPersoonlijkeLink(SITE, KLANT);
  const omgeving = maakTestOmgeving();
  const spel = maakSpel(omgeving);

  openLink(spel, link);
  spel.start(""); // naamveld leeg: de naam uit de link wordt gebruikt
  speelUit(spel);

  const certificaat = spel.resultaat();
  assert.equal(certificaat.bericht, KLANT.bericht);
  assert.equal(certificaat.van, KLANT.van);
  assert.equal(certificaat.naam, KLANT.voor);
});

test("Kernfunctie (lastig): de geheime boodschap is niet leesbaar in de link", () => {
  const link = maakPersoonlijkeLink(SITE, KLANT);
  assert.ok(link.includes("?box="), "link gebruikt ?box=");
  assert.ok(!link.includes("cadeau"), "boodschap mag niet leesbaar zijn");
  assert.ok(!link.includes("bericht="), "geen leesbare bericht-parameter");
  assert.ok(!link.includes("Lisa"), "naam mag niet leesbaar zijn");
});

test("Kernfunctie (lastig): na verversen halverwege staat de boodschap er aan het eind nog", () => {
  const link = maakPersoonlijkeLink(SITE, KLANT);
  const omgeving = maakTestOmgeving();

  const voorVerversen = maakSpel(omgeving);
  openLink(voorVerversen, link);
  voorVerversen.start("");
  voorVerversen.doorzoek("prullenbak");
  voorVerversen.probeer("laptop", "49725");
  voorVerversen.probeer("la", "VOLT");

  // Pagina verversen: nieuw spel met dezelfde opslag, en dezelfde link wordt opnieuw gelezen
  const naVerversen = maakSpel(omgeving);
  openLink(naVerversen, link);
  assert.equal(naVerversen.isOpgelost("la"), true, "voortgang mag niet verdwijnen");
  assert.equal(naVerversen.persoonlijk().bericht, KLANT.bericht);

  naVerversen.gebruikVoorwerp("uvlamp", "whiteboard");
  naVerversen.probeer("kluis", "394");
  naVerversen.probeer("dader", "beheerder");
  assert.equal(naVerversen.resultaat().bericht, KLANT.bericht);
});

test("Kernfunctie (lastig): speciale tekens en HTML blijven precies gelijk, te lang wordt afgekapt", () => {
  const speciaal = "<b>Café</b> & taart voor Zoë 🎉";
  const spel1 = maakSpel(maakTestOmgeving());
  openLink(spel1, maakPersoonlijkeLink(SITE, { voor: "Zoë", bericht: speciaal }));
  spel1.start("");
  speelUit(spel1);
  assert.equal(spel1.resultaat().bericht, speciaal);

  const teLang = "x".repeat(250);
  const spel2 = maakSpel(maakTestOmgeving());
  openLink(spel2, maakPersoonlijkeLink(SITE, { voor: "Lisa", bericht: teLang }));
  spel2.start("");
  speelUit(spel2);
  assert.equal(spel2.resultaat().bericht.length, MAX_LENGTE.bericht);
});

test("Kernfunctie (lastig): een kapotte link geeft gewoon een normale Mystery Box", () => {
  assert.equal(leesPersonalisatie("?box=dit-is-kapot!!"), null);

  const spel = maakSpel(maakTestOmgeving());
  openLink(spel, SITE + "?box=dit-is-kapot!!");
  assert.equal(spel.persoonlijk(), null);
  spel.start("");
  speelUit(spel);
  assert.equal(spel.resultaat().bericht, "");
});

test("Kernfunctie (lastig): na Opnieuw spelen staat de boodschap er weer", () => {
  const spel = maakSpel(maakTestOmgeving());
  openLink(spel, maakPersoonlijkeLink(SITE, KLANT));
  spel.start("");
  speelUit(spel);

  spel.reset(); // knop "Opnieuw spelen"
  assert.equal(spel.isKlaar(), false);
  assert.equal(spel.persoonlijk().bericht, KLANT.bericht);
  spel.start("");
  speelUit(spel);
  assert.equal(spel.resultaat().bericht, KLANT.bericht);
});

// ===========================================================================
// SAMENVATTING
// ===========================================================================

console.log(`\n📊 Resultaat: ${geslaagd} geslaagd, ${gefaald} gefaald.\n`);
if (gefaald > 0) process.exit(1);
