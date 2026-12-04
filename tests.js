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
  assert.equal(zoekPuzzel("briefje")?.id, "briefje");
  assert.equal(zoekPuzzel("kluis")?.id, "kluis");
  assert.equal(zoekPuzzel("bestaat-niet"), undefined);
});

test("normaliseer maakt invoer hoofdletters zonder spaties of streepjes", () => {
  assert.equal(normaliseer(" 4 97-25 "), "49725");
  assert.equal(normaliseer("achter de kast"), "ACHTERDEKAST");
  assert.equal(normaliseer(null), "");
  assert.equal(normaliseer(undefined), "");
});

test("controleerAntwoord valideert de drie puzzelantwoorden correct", () => {
  assert.equal(controleerAntwoord("laptop", "49725"), true);
  assert.equal(controleerAntwoord("laptop", "49-725"), true);
  assert.equal(controleerAntwoord("laptop", "12345"), false);

  assert.equal(controleerAntwoord("briefje", "ACHTER DE KAST"), true);
  assert.equal(controleerAntwoord("briefje", "achterdekast"), true);
  assert.equal(controleerAntwoord("briefje", "voor de kast"), false);

  assert.equal(controleerAntwoord("kluis", "394"), true);
  assert.equal(controleerAntwoord("kluis", "000"), false);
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
    aantalOpgelost: 3,
    fouteGokken: 0,
    hints: 0,
    speeltijdMs: 3 * 60 * 1000, // 3 minuten (binnen 5 min = volle tijdbonus)
  });
  assert.equal(score, 1000);
});

test("berekenScore geeft 0 tijdbonus na 20 minuten en trekt fouten/hints af", () => {
  const score = berekenScore({
    aantalOpgelost: 3,
    fouteGokken: 2, // -40
    hints: 1, // -40
    speeltijdMs: 25 * 60 * 1000, // na 20 min = 0 bonus
  });
  // 3 * 250 = 750 - 40 - 40 = 670
  assert.equal(score, 670);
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

test("volledige spelflow: volgorde, vergrendeling, hints, opslag en einde", () => {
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

  // Startstaat
  assert.equal(spel.isGestart(), false);
  assert.equal(spel.isBeschikbaar("laptop"), true);
  assert.equal(spel.isBeschikbaar("briefje"), false);
  assert.equal(spel.isBeschikbaar("kluis"), false);

  // Spel starten
  spel.start("Sherlock");
  assert.equal(spel.isGestart(), true);
  assert.equal(spel.resultaat().naam, "Sherlock");

  // Vergrendelde puzzel proberen mag niet
  const geblokkeerd = spel.probeer("briefje", "ACHTER DE KAST");
  assert.equal(geblokkeerd.status, "vergrendeld");

  // Hint opvragen op laptop
  const hint1 = spel.volgendeHint("laptop");
  assert.equal(hint1.nummer, 1);
  assert.equal(hint1.totaal, PUZZELS[0].hints.length);

  // Fout antwoord op laptop
  const fout = spel.probeer("laptop", "00000");
  assert.equal(fout.status, "fout");

  // Puzzel 1 oplossen (na 2 minuten)
  huidigeTijd += 2 * 60 * 1000;
  const stap1 = spel.probeer("laptop", "49725");
  assert.equal(stap1.status, "goed");
  assert.equal(stap1.klaar, false);
  assert.equal(spel.isBeschikbaar("briefje"), true);

  // Puzzel 2 oplossen (na nog 2 minuten)
  huidigeTijd += 2 * 60 * 1000;
  const stap2 = spel.probeer("briefje", "achter de kast");
  assert.equal(stap2.status, "goed");
  assert.equal(spel.isBeschikbaar("kluis"), true);

  // Puzzel 3 oplossen (na nog 30 seconden -> totaal 04:30, dus volle tijdbonus!)
  huidigeTijd += 30 * 1000;
  const stap3 = spel.probeer("kluis", "394");
  assert.equal(stap3.status, "goed");
  assert.equal(stap3.klaar, true);
  assert.equal(spel.isKlaar(), true);

  // Eindresultaat controleren:
  // 750 (puzzels) + 250 (tijdbonus) - 40 (1 hint) - 20 (1 fout) = 940
  const eind = spel.resultaat();
  assert.equal(eind.tijd, "04:30");
  assert.equal(eind.score, 940);

  // Controleren of voortgang bewaard is in opslag
  const herladenSpel = maakSpel({ nu: () => huidigeTijd, opslag: nepOpslag });
  assert.equal(herladenSpel.isKlaar(), true);
  assert.equal(herladenSpel.score(), 940);
});

// ===========================================================================
// SAMENVATTING
// ===========================================================================

console.log(`\n📊 Resultaat: ${geslaagd} geslaagd, ${gefaald} gefaald.\n`);
if (gefaald > 0) process.exit(1);
