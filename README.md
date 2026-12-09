# Mystery Box

**Een online escape room in je browser.** Doorzoek de kamer, verzamel bewijs, kraak codes en ontdek wie het prototype heeft weggehaald. Maak er ook een persoonlijke versie van, met een geheime boodschap voor een verjaardag of feestje.

▶️ **[Speel de demo](https://labproffs.github.io/boem./)** · 💻 **[Broncode](https://github.com/LabProffs/boem.)** · 🧪 **[Zo probeer je het](#zo-probeer-je-het)**

---

## Projectbeschrijving

### Mystery Box – Los het mysterie op!

Voor ons informaticaproject ontwikkelen wij **Mystery Box**,
een interactieve website waarop spelers verschillende
mysteries en escape rooms kunnen oplossen.

Spelers worden meegenomen in spannende verhalen waarin
ze aanwijzingen moeten verzamelen, geheime codes kraken
en puzzels oplossen om het mysterie te ontrafelen.
Elke Mystery Box bevat verschillende uitdagingen die
spelers stap voor stap dichter bij de oplossing brengen.

### Doel van het project
Ons doel is om een leuke, uitdagende en gebruiksvriendelijke
website te ontwikkelen waarop spelers op een interactieve
manier hun logisch denkvermogen en probleemoplossende
vaardigheden kunnen gebruiken. Daarnaast onderzoeken
we hoe we geld kunnen verdienen door bijvoorbeeld
gepersonaliseerde Mystery Box-spellen aan te bieden.

## Klantwens

Onze mogelijke klanten zijn mensen die op zoek zijn
naar een leuke en originele activiteit voor bijvoorbeeld
een verjaardag, feestje of vriendengroep.

De klant wil een interactieve en gebruiksvriendelijke
escape room waarin spelers verschillende mysteries
kunnen oplossen. Hierbij moeten spelers aanwijzingen
verzamelen, puzzels oplossen en geheime codes kraken
om uiteindelijk het mysterie te ontrafelen.

Daarnaast willen we de mogelijkheid bieden om
gepersonaliseerde Mystery Box-spellen te maken,
waarbij bijvoorbeeld namen, verhalen en aanwijzingen
kunnen worden aangepast aan de wensen van de klant.

Het is belangrijk dat het spel eenvoudig te openen
is, goed werkt en een leuke uitdaging biedt voor
de spelers.

## Hoofdissues

Via deze issues houden we de ontwikkeling en voortgang van Mystery Box bij.

- [D) Klantvraag en ontwerp](https://github.com/LabProffs/boem./issues/16)
- [E) Bouw en eerste tests](https://github.com/LabProffs/boem./issues/20)
- [I) Verbetering en hertests](https://github.com/LabProffs/boem./issues/21)
- [M) Uitleg en samenwerking](https://github.com/LabProffs/boem./issues/17)

Bewijs per fase:
- **Verbetering (I):** [Product (I)](https://github.com/LabProffs/boem./issues/21#issuecomment-7524984880)
- **Klantwaarde (J):** [Marketing (J)](https://github.com/LabProffs/boem./issues/20#issuecomment-7476556050)
- **Hertests (K):** [Kwaliteit (K)](https://github.com/LabProffs/boem./issues/21#issuecomment-7476633384)
- **Eindcontrole (L):** [Manager (L)](https://github.com/LabProffs/boem./issues/21#issuecomment-7529299689)

### Kernfunctie
Onze belangrijkste functie, die na elke wijziging moet blijven werken: **een klant maakt een persoonlijke Mystery Box, de ontvanger speelt hem uit, en daarna staat de geheime boodschap op het certificaat.** Dit controleren we met zes automatische tests in `tests.js` (onderdeel 5) en met de twee situaties hierboven.

## Code en demo

- **Demo verbeterde versie (I):** <https://labproffs.github.io/boem./>, [commit 7f7ec5f](https://github.com/LabProffs/boem./commit/7f7ec5fa4ad14943aab7e5d67429a835dfc2756c). De geheime boodschap staat niet meer leesbaar in de link.
- **Demo eerste versie (F):** <https://labproffs.github.io/boem./v1/>, [commit 38198d6](https://github.com/LabProffs/boem./commit/38198d6964e216d6438ab655092a3af812a9939f) (4 december)
- **Broncode:** <https://github.com/LabProffs/boem.>
- **Tests:** `node tests.js`, 17 van 17 geslaagd

### Bestanden

| Bestand | Wat staat erin | Rol |
| --- | --- | --- |
| [`index.html`](index.html) | Alle schermen: startscherm, maker, de kamer (één tekening), de puzzelschermen, het notitieboek en het certificaat | Marketing |
| [`style.css`](style.css) | Kleuren, opmaak en de klikbare plekken in de kamer | Marketing |
| [`app.js`](app.js) | Alle spellogica: puzzels en antwoorden, inventaris, notitieboek, score, opslag en de persoonlijke link | Product |
| [`tests.js`](tests.js) | Automatische tests van de functies in `app.js` | Kwaliteit |
| `README.md` | Dit bestand: uitleg, links en gebruiksaanwijzing | Manager |

**Waar vind je de regels?** In `app.js` staan bovenaan de gegevens (`PUZZELS`, `OBJECTEN`, `BEWIJS`, `PUNTEN`). De beslisregel voor een antwoord staat in `probeer()`. De persoonlijke link wordt gemaakt in `maakPersoonlijkeLink()` en gelezen in `leesPersonalisatie()`.

## Zo probeer je het

**Beginstand (voor beide situaties):** open de demo in een **privévenster** (Ctrl+Shift+N in Chrome en Edge, Cmd+Shift+N in Safari op de Mac). Dan is er geen opgeslagen voortgang en staat er niets achter de link. Je begint op het startscherm.

### Gewone situatie: een persoonlijke Mystery Box maken
1. Klik op het startscherm op **Maak er een**.
2. Vul in: voor wie = `Lisa`, van wie = `Sam`, geheime boodschap = `Je cadeau ligt onder je bed!`
3. Klik op **Speel het voorbeeld**.
4. **Verwacht:** het introscherm toont *"Speciaal gemaakt voor Lisa door Sam"* en het naamveld is al ingevuld met *Lisa*.

### Lastige situatie: de geheime boodschap mag niet in de link te lezen zijn
1. Maak de link zoals hierboven, maar klik op **Kopieer link** in plaats van op "Speel het voorbeeld".
2. Open een **nieuw privévenster** en plak de link in de adresbalk.
3. **Verwacht:** de link eindigt op `?box=…` met onleesbare tekens. De boodschap *"Je cadeau ligt onder je bed!"* staat **niet** leesbaar in de adresbalk.
4. Speel het dossier uit (de antwoorden staan hieronder).
5. **Verwacht:** op het certificaat staat de geheime boodschap *"Je cadeau ligt onder je bed!"* van Sam.

<details>
<summary>Antwoorden voor de docent (niet openen als je zelf wilt spelen)</summary>

| Waar | Antwoord |
| --- | --- |
| Laptop | `49725` |
| Prullenbak | Doorzoeken: je krijgt een versleuteld briefje |
| Bureaula | `VOLT` (ontcijferd briefje: CODE LADE IS VOLT) |
| Whiteboard | Gebruik de UV-lamp uit de la |
| Kluis | `394` |
| Prikbord | Beschuldig **Bas Bakker** (beheerder) |

</details>

### Automatische tests
Met [Node.js](https://nodejs.org) kun je de tests in `tests.js` zonder browser draaien:

```
node tests.js
```

## Gebruiksaanwijzing

### 1. Het spel openen

1. Klik op [deze link](https://labproffs.github.io/boem./)
   (Heb je een **persoonlijke link** gekregen, bijvoorbeeld voor een verjaardag? Gebruik dan precies die link.)
2. Het spel opent in je browser. Het werkt het beste in Chrome, Edge, Firefox of Safari.
3. Klik op **Speel Dossier 001**.
   Bij een persoonlijke link sla je deze stap over: je ziet meteen "Speciaal gemaakt voor …" met jouw naam.
4. Lees het verhaal, vul je naam in en klik op **Open het dossier**. De klok begint te lopen.

> Tip: speel je met vrienden? Zet het scherm groot of sluit je laptop aan op een tv, zodat iedereen mee kan kijken.

### 2. Zo speel je

#### De kamer
Je staat in een laboratorium met verschillende voorwerpen: aan de muur, op het bureau en op de vloer. **Klik op een voorwerp** om het te onderzoeken. Als je er met de muis overheen gaat, zie je hoe het ervoor staat:

| Bij het voorwerp staat | Betekenis |
| --- | --- |
| Bekijk | Je kunt het onderzoeken |
| Op slot | Je hebt eerst meer bewijs nodig |
| Opgelost ✓ / Doorzocht ✓ / Onthuld ✓ | Hier ben je klaar |

Niet elk voorwerp is belangrijk. Sommige dingen zijn gewoon … dingen.

#### Inventaris
Wat je vindt, komt bovenaan in je **inventaris**. Klik op een voorwerp in je inventaris om het nog eens te bekijken. Denk je dat een voorwerp ergens bij hoort? Open dan dat andere voorwerp in de kamer en kies onderaan **Gebruik …**. Er gebeurt niets als het niet past, dat kost je geen punten.

#### Notitieboek
Alle aanwijzingen en bewijsstukken worden automatisch bewaard in je **notitieboek** (knop rechtsboven). Lees het goed: informatie die je op de ene plek vindt, heb je vaak op een andere plek nodig.

#### Codes invullen
Bij een slot vul je een code in en klik je op de knop ernaast. Hoofdletters, kleine letters en spaties maken niet uit.

#### Hints
Kom je er niet uit? Klik op **Hint**. Elke puzzel heeft drie hints die steeds meer verklappen. Een hint kost wel 40 punten.

#### Het einde
Als je genoeg bewijs hebt, ga je naar het **prikbord** en wijs je aan wie het gedaan heeft. Kies je de juiste persoon, dan krijg je de ontknoping en een **detectivecertificaat** met je naam, tijd en score. Heb je een persoonlijke Mystery Box, dan staat daar ook een **geheime boodschap** voor jou.

### 3. Punten

Je kunt maximaal **1000 punten** halen.

| Wat | Punten |
| --- | --- |
| Elke opgeloste puzzel | +180 |
| Snel klaar (binnen 10 minuten) | tot +280 tijdbonus |
| Fout antwoord bij een slot | −20 |
| Hint gebruiken | −40 |
| Verkeerde persoon beschuldigen | −100 |

De tijdbonus wordt kleiner hoe langer je erover doet, en is na 30 minuten op.

### 4. Problemen oplossen

**Ik zie een lege pagina of er gebeurt niets als ik klik.**
Open het spel via de link hierboven, niet door een gedownload bestand te openen. Ververs daarna de pagina (F5, of Cmd+R op een Mac). Werkt het nog niet, probeer dan een andere browser.

**Ik heb de pagina per ongeluk gesloten.**
Geen probleem. Open de link opnieuw in dezelfde browser: je gaat verder waar je was, de klok loopt gewoon door.

**Mijn voortgang is weg.**
Je voortgang wordt bewaard in de browser waarin je speelt. In een andere browser, op een ander apparaat of in een privévenster begin je opnieuw.

**Ik wil helemaal opnieuw beginnen.**
Speel het dossier uit en klik op het certificaat op **Opnieuw spelen**. Je kunt ook de link openen in een privévenster.

**Ik zit echt vast.**
Gebruik de hints: de derde hint van elke puzzel verklapt bijna het antwoord. Kijk ook nog eens in je notitieboek en probeer voorwerpen uit je inventaris op andere plekken.

**Werkt het op mijn telefoon?**
Ja. Je sleept de kamer opzij om alles te zien. Op een tablet of laptop is het wel prettiger, omdat je dan alles beter kunt lezen.

## Team en rolverdeling
Wij werken samen aan het spel met verschillende rollen.

Naam | Rol | GitHub |
--- | --- | --- |
Elyse | Manager | @LabProffs |
Elyse | Product | @LabProffs |
Rosa | Marketing | @LabExperts |
Rosa | Kwaliteit | @LabExperts |

### Gebruik van AI

Bij het bouwen van de code en het schrijven van teksten hebben we hulp gehad van Claude (AI). De keuzes voor het spel, het testen en het plaatsen op GitHub hebben we zelf gedaan. Meer uitleg volgt bij het mondeling.
