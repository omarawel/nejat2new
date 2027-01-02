# Programmierer-Prompt: Nejat Pro — AdSense-Platzierung oben / Mitte / unten

Stand: 02.01.2027 · Auftraggeber: Omar · Website: https://www.nejatpro.com
Publisher (nicht ändern): `ca-pub-5395834416812530`
ads.txt (nicht ändern): `google.com, pub-5395834416812530, DIRECT, f08c47fec0942fa0`
Verbindliche Slot-Quelle: `nejatpro-adsense-slot-mapping-2027-01-01.md` (Stand 02.01.2027, 25 nutzbare Bereichs-Slots) — vor Umsetzung lesen, bestehende IDs exakt von dort übernehmen.

## 1. Problem / Omars Feedback (02.01.2027)

Werbung erscheint auf Nejat Pro nur **ganz unten**. Omar will auf der Homepage **oben, in der Mitte und unten** Werbung — insgesamt **3, bei langem Inhalt max. 4 Werbungen** auf der Homepage. Außerdem sollen Listen Ads **zwischen den Karten** bekommen (alle 3–4 Einträge), nicht nur eine Einheit am Seitenende. Und: möglichst **verschiedene** Werbungen statt überall dieselbe Art.

## 2. Grundregeln

- **Jede Platzierung bekommt eine eigene, unterschiedliche Slot-ID.** Keine Slot-ID darf auf derselben Seite zweimal gerendert werden. Derselbe Slot mehrfach = dieselbe Art Anzeige.
- **Verschiedene Slot-IDs garantieren keine verschiedenen Werbetreibenden** (Google-Auktion entscheidet; derselbe Werbetreibende kann gelegentlich wiederkommen). Verschiedene Slots + Format-Mix (Display, In-Feed, In-Article, Multiplex) erhöhen die Vielfalt. Keine Fill-/Vielfalt-Garantie versprechen.
- **Neue Slot-IDs nicht erfinden.** Für Mitte/unten/In-Feed wurden zusätzliche AdSense-Einheiten erstellt (siehe §5). Optionale Platzierungen ohne ID leer/kollabiert lassen — **niemals** ersatzweise eine bereits verwendete Slot-ID doppeln oder einen Bereichs-Slot zweckentfremden.
- Auto Ads allein reichen nicht; manuelle Platzierungen sind Pflicht. Auto-Ads-Einstellungen (Anchor oben/unten, Vignette max. alle 30 Min., Anzeigenlast, Mindestabstand) nicht verschärfen.
- Halal-Blockierungen (Alkohol, Glücksspiel, Dating, sexuelle Inhalte, Astrologie/Esoterik, Casino, Get-rich-quick u. a.) bleiben aktiv; keine anderen Werbenetzwerke einbauen.

## 3. Platzierung

### Homepage (`/`) — oben + Mitte + unten, Ziel 3 Ads (max. 4)

1. **Oben:** 1× responsive Display direkt **unter dem Hero / ersten Inhaltsblock** (nicht über dem Hero, nicht vor dem ersten echten Inhalt). Bestehender Slot: Nejat Home `6030131696` (Config-Key `adsenseHomeSlotId`).
2. **Mitte:** 1× Display oder In-Feed **zwischen den Feature-/Content-Sektionen** in der Seitenmitte (z. B. nach dem ersten Feature-Grid, vor Daily/Blog-Sektion). **Slot-ID** `8805604310` (Config-Key `adsenseHomeMidSlotId`).
3. **Unten:** 1× Display oder **Multiplex** über dem Footer. **Slot-ID** `4100072546` (Config-Key `adsenseHomeBottomSlotId`) bzw. für Multiplex `(optional, noch nicht erstellt — leer lassen, keine Wiederverwendung)` (Config-Key `adsenseMultiplexSlotId`).
4. **Optional 4. Ad** nur bei ausreichend langer Homepage: In-Feed zwischen Karten einer weiteren Sektion, **Slot-ID** `3985144599` (Config-Key `adsenseHomeInFeedSlotId`). Nicht auf kurze Seiten quetschen.
5. Die bisherige Einzel-Platzierung nur am Seitenende wird durch oben/Mitte/unten **ersetzt**.

### Listen-Seiten (Blog-Liste, News-Liste, Magazin, Feature-Übersichten)

- Zwischen den Karten **alle 3–4 Einträge** eine In-Feed-/Native-Einheit (`data-ad-format="fluid"`), jede Platzierung eigene Slot-ID.
- Erste Platzierung mit bestehendem Slot: Blog List `3974125638`, News `1285693598`, Magazine `6381485485`.
- Weitere Platzierungen = neue IDs: Slot-ID `4180585711` (`adsenseBlogListInFeed2SlotId`), `(optional, noch nicht erstellt — leer lassen, keine Wiederverwendung)` (`adsenseBlogListInFeed3SlotId`), analog für News/Magazin, falls dort mehr als eine Zwischen-Platzierung gerendert wird.
- Erste Ad erst **nach dem 3. Eintrag**, nie über der ersten Karte, nie zwischen Überschrift und erstem Eintrag.

### Artikel (Blog/News)

- **In-Article** nach Einleitung/ersten Absätzen: Blog InArticle `5016432928` (`data-ad-layout="in-article"`, `data-ad-format="fluid"`).
- **Artikelende:** Blog End `7534785058`; darunter optional Multiplex (`adsenseMultiplexSlotId`, Slot-ID oben).
- Lange Artikel: zusätzlich 1× Mitte-Platzierung mit eigener ID → Slot-ID `(optional, noch nicht erstellt — leer lassen, keine Wiederverwendung)` (`adsenseArticleMidSlotId`), Mindestabstand zum In-Article einhalten.

### Feature-/Tool-Seiten (67 Features)

Bereichs-Slot exakt nach Mapping-Dokument (Prayer `3967697253`, Qibla `3156556340`, Zakat `2087017259`, Khutbah `9530393009`, Quotes `5614510363`, Community `7997819485`, Tools `7147772242`, AI Tools `8860931289`, Dhikr Dua `3483859402`, Calendar Ramadan `6161305271`, History Prophets `7332227192`, Faith Basics `6217145598`, Worship Guide `2277900585`, Life Family `8453737173`, Arabic Names `2825383851`, Auth Account `4921686274`, About Support `9007648829`, Pro Premium `6628897492`, Content-Fallback `6932149821`).

- Platzierung: **unter dem Tool/Hauptinhalt**; bei langen Seiten eine zweite Platzierung weiter unten nur mit eigener neuer ID.
- Nie über Eingabefeldern/Buttons, nie so, dass Tool-Klicks als Ad-Klicks zählen können.
- Auth/Tagebuch/Spenden nur dezent **unter** Formular/Inhalt, nie im Checkout/Zahlungsschritt.

### Abstände / Obergrenzen

- Mindestabstand zwischen zwei Ads: mind. 3 Karten bzw. ca. 600–800 px Scrollstrecke (mobil eher mehr). Keine zwei Ads direkt hintereinander, keine Ad als allererstes Element.
- Homepage 3 (max. 4) manuelle Einheiten; sonstige Seiten max. 3 (lange Listen/Artikel: In-Feed-Regel alle 3–4 Einträge, mobil nicht mehr als ca. 1 Ad pro Bildschirmhöhe).

## 4. Harte Verbote — KEINE Werbung auf Koran / Hisnul Muslim / Hadith

- **Keine manuellen Ads und keine Auto Ads** auf: Heiliger Koran, Mushaf, Koranvers des Tages, Vers-Finder und jeder Ansicht, die Korantext anzeigt, Hisnul Muslim, Hadith, Hadith des Tages.
- Das gilt **ausdrücklich auch für Auto-Ads-Formate: Anchor und Vignette** dürfen auf diesen Routen nicht erscheinen.
- Umsetzung: Denylist (`adsNoAdRoutes`, Prefix-Match, echte Pfade anpassen) wird **vor jedem Render** geprüft; auf Denylist-Routen kein `<ins class="adsbygoogle">` im DOM. Zusätzlich in AdSense **Auto-Ads-Seitenausschlüsse** für diese Routen setzen (Code allein kann Anchor/Vignette nicht zuverlässig unterdrücken) und per Screenshot gegenprüfen.
- Auswendiglernen/Hatim/Quranische Emotion/Wunder des Korans: Ads nur auf Übersicht/Tool-Ansicht, **nicht** sobald Korantext auf dem Bildschirm ist.
- Slots „Nejat Quran“ `8081579963` und „Nejat Hadith“ `5455416627` **niemals einbauen** (archivieren/löschen).
- Ebenfalls keine Ads: Admin, Rechtstexte (Impressum/Datenschutz/AGB), Checkout/Zahlungsschritte.
- Googles „Anzeige“-Kennzeichnung sichtbar lassen; niemals Nutzer zum Klicken auffordern, keine eigenen Klicks, kein Invalid Traffic.

## 5. Neue Slot-IDs (erstellt 02.01.2027 — gefüllt)

Im Code/Firestore `config/siteSettings` als Config-Keys anlegen mit exakt diesen IDs; optionale Keys leer lassen (Platzierung rendert nur bei gesetzter ID, **keine Wiederverwendung** anderer Slots):

```json
{
  "adsenseHomeMidSlotId": "8805604310",
  "adsenseHomeBottomSlotId": "4100072546",
  "adsenseHomeInFeedSlotId": "3985144599",
  "adsenseMultiplexSlotId": "",
  "adsenseBlogListInFeed2SlotId": "4180585711",
  "adsenseBlogListInFeed3SlotId": "",
  "adsenseArticleMidSlotId": ""
}
```

Bestehende Keys/IDs aus dem Mapping-Dokument bleiben unverändert. Neue IDs: Home Middle `8805604310`, Home Bottom `4100072546`, InFeed1 `3985144599` (Homepage In-Feed), InFeed2 `4180585711` (Blog-Liste 2. In-Feed). Multiplex/BlogListInFeed3/ArticleMid sind optional und noch nicht erstellt: leer lassen, nicht doppeln.

## 6. Technische Umsetzung

1. **Eine zentrale Ad-Komponente** (z. B. `AdSlot` mit Props `placement`, `slotId`, `format`), eine zentrale Route→Platzierungen-Config. Keine Slot-IDs verstreut in Templates. Jede Platzierung intern eindeutig kennzeichnen (`data-placement="home-mid"` usw.).
2. **Script:** AdSense-Script genau einmal im `<head>` jeder Route: `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5395834416812530`. Nicht hinter eigenem Cookie-Banner blockieren; Google Funding Choices ist die einzige CMP. Nach „Einwilligen“ Ads ohne Reload anfragen. CSP darf `pagead2.googlesyndication.com` nicht blockieren.
3. **Formate:** Display responsiv (`data-ad-format="auto"`, `data-full-width-responsive="true"`); In-Feed/Native `data-ad-format="fluid"` (klar als Werbung erkennbar, keine Post-Imitation); In-Article wie oben; Multiplex als eigenes Raster am Seiten-/Artikelende, nicht mit Display-Slot verwechseln.
4. **SPA/PWA:** Bei jedem Client-Routenwechsel Einheiten mit `key={pathname + placement}` neu rendern und **genau einmal pro neuer Einheit** `(window.adsbygoogle = window.adsbygoogle || []).push({})` nach Mount auslösen (StrictMode-Doppel-Mount abfangen). Alte Einheiten sauber unmounten, keine doppelten Pushes/Ads. Ads in installierter PWA (`display-mode: standalone`) **nicht** ausblenden. Service Worker: HTML Network-First oder Cache-Version bei jedem Deploy erhöhen.
5. **Lazy Load:** Einheiten unterhalb des Viewports erst laden, wenn sie sich dem Viewport nähern (IntersectionObserver, `rootMargin` ca. 400 px), dann erst `push({})`. Oben-Platzierung (unter Hero) darf sofort laden.
6. **CLS / Höhe reservieren:** Mindesthöhe pro Platzierung (mobil z. B. 250–280 px Display, In-Feed wie Kartenhöhe). Ungefüllte Einheit (`data-ad-status="unfilled"`) sauber kollabieren ohne große leere Lücke.
7. **Responsive + Mobile:** Volle Container-Breite, nie breiter als Viewport, kein horizontales Scrollen. Mobil darf eine Ad **nicht den Bildschirm dominieren** und nichts verdecken: kein Sticky-Banner über Inhalt, keine Pop-ups, kein Autoplay-Video im Content. Bottom-Navigation darf Anchor-Ads nicht überdecken (Safe-Area-Padding/z-index prüfen). Mindestabstand zu Buttons/Links (keine versehentlichen Klicks).

## 7. Testmatrix + Screenshot-Beleg (Pflicht vor „fertig“)

Screenshots **mobil (echtes Handy-Viewport) und Desktop**, frischer Load **und** In-App-Navigation (SPA), nach Consent „Einwilligen“, ohne eigene Ad-Klicks:

- [ ] Homepage: Ads **oben (unter Hero), Mitte und unten** sichtbar — drei getrennte Scroll-Screenshots, nicht nur unten. (Mitte/unten erst nach Lieferung der neuen Slot-IDs; bis dahin offene Slot-ID ehrlich melden.)
- [ ] Blog-Liste: In-Feed alle 3–4 Karten. Blog-Artikel: In-Article + Ende (+ Multiplex).
- [ ] Gebetszeiten, Khutbah, ein Tool: Ad unter Inhalt, Eingaben/Buttons frei.
- [ ] **Gegenprobe Pflicht:** Koran, Mushaf, Vers des Tages, Hisnul Muslim, Hadith, Hadith des Tages — **keine Ad, kein Anchor, keine Vignette** (Screenshots). Login nur dezent unter Formular, kein leerer Platzhalter.
- [ ] Installierte PWA: Ads laden auch dort.
- [ ] Ad-Requests (`pagead2`/`googleads`) feuern bei jedem Routenwechsel; keine doppelten Pushes/Ads.
- [ ] Keine Slot-ID kommt auf einer Seite zweimal im DOM vor (DOM-Check pro Screenshot-Seite).
- [ ] Kein Layout-Sprung (CLS); ungefüllte Einheiten kollabieren ohne große Lücke; In-Feed-Ads füllen beim Scrollen rechtzeitig.

Hinweis Fill: Ads füllen nur mit Consent und echten Besuchern; Impressionen in AdSense mit 24–48 h Verzug. Leere optionale Platzierung (§5, Multiplex/InFeed3/ArticleMid) ist erwartetes Verhalten, kein Bug.

## 8. Abnahme

Erledigt, wenn:
1. Homepage 3 (max. 4) Ads oben/Mitte/unten hat, Listen In-Feed alle 3–4 Einträge, Artikel In-Article + Ende — jede Platzierung eigene Slot-ID, keine Dopplung.
2. Format-Mix (Display + In-Feed + In-Article + Multiplex) eingesetzt ist, soweit Einheiten existieren; fehlende neue IDs sind als offene Liste gemeldet, nicht durch Dopplung ersetzt.
3. Denylist inkl. Anchor/Vignette per Screenshot bewiesen (Koran/Hisnul Muslim/Hadith werbefrei).
4. Mobil/Desktop/PWA-Screenshots + DOM-Slot-Check + Änderungsliste (geänderte Dateien, neue Config-Keys, noch fehlende Slot-IDs) an Omar geliefert.

Nicht als „fertig“ melden, wenn nur Auto Ads laufen, nur eine Platzierung existiert oder dieselbe Slot-ID mehrfach gerendert wird.
