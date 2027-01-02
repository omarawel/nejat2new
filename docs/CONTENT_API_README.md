# Nejat Pro Content REST API

Die Content-API ermöglicht es dem Redaktions-Assistenten (**Muse**), direkt Beiträge in das bestehende Nejat-Pro-Redaktionssystem (`blogPosts` / `/blog` / `/admin/blog`) zu erstellen, zu verwalten, zu veröffentlichen und Bilder hochzuladen. Es gibt **keine** parallele zweite Blog-Struktur.

- **Basis-URL Produktion:** `https://www.nejatpro.com/api`
- **Basis-URL Staging / Preview:** `https://ais-pre-qzbjjrfwn5zztbsknsvprj-198630366679.europe-west2.run.app/api`
- **OpenAPI-Spezifikation (JSON):** `/api/content/openapi.json`
- **Key-Verwaltung im Admin-Panel:**
  - Direktseite: **`/admin/api-keys`**
  - Oder: **`/admin/system-settings` → Tab „Content API Keys“**

---

## 1. Authentifizierung & Sicherheit

- **HTTPS Pflicht:** Außerhalb von `localhost` / `127.0.0.1` lehnt die API unverschlüsselte HTTP-Anfragen mit `403` ab.
- **Header:** Jeder Request sendet den Key über:
  - `X-API-Key: njp_...` **(empfohlen)**
  - oder alternativ `Authorization: Bearer njp_...`
- **Einmalige Anzeige & Hashing:** API-Keys werden bei Erstellung/Rotation **einmalig** im Admin-Panel angezeigt und serverseitig ausschließlich als **SHA-256-Hash** gespeichert.
- **Strikter Scope:** Ein API-Key hat ausschließlich Zugriff auf `/api/content/**` und `/api/media` (`content:read`, `content:write`, `content:publish`, `media:write`). Kein Zugriff auf Nutzerdaten, Konten, Abos/Zahlungen, Push-Erinnerungen oder Admin-Einstellungen.
- **Rate Limit:** **60 Requests/Minute** pro API-Key (Header: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`, `Retry-After`).
- **Audit-Log:** Jeder API-Zugriff (Methode, Pfad, Status, IP, Key-ID, Content-ID) wird in `apiAuditLogs` protokolliert und ist im Admin-Panel unter **Audit-Log** einsehbar.
- **Validierung & HTML-Sanitisierung:** Alle Eingaben werden mit Zod geprüft; HTML/Markdown wird gegen eine strenge Allowlist bereinigt (kein `<script>`, kein `<iframe>`, keine Event-Handler, keine `javascript:`-URLs). Arabischer/RTL-Text wird über `dir="auto"` und `lang` sauber erhalten.

---

## 2. Felder pro Beitrag

| Feld | Typ | Pflicht | Beschreibung |
| :--- | :--- | :---: | :--- |
| `type` | `blog \| news \| faq \| khutbah` | nein | Standard: `blog` |
| `title` | `string` | **ja** | Titel des Beitrags (2–240 Zeichen) |
| `slug` | `string` | nein | Wird automatisch aus `title` erzeugt und eindeutig gemacht |
| `excerpt` | `string` | nein | Kurzbeschreibung / Teaser (max. 600 Zeichen) |
| `body` | `string` | **ja** | Markdown oder HTML (Arabisch/RTL wird unterstützt) |
| `body_format` | `markdown \| html` | nein | Wird automatisch erkannt |
| `author` | `string` | nein | Standard: `Nejat Pro Redaktion` |
| `speaker` | `string \| null` | nein | Optionaler Redner (für `khutbah`) |
| `cover_image_url` | `string \| null` | nein | HTTPS-URL eines Titelbilds (z. B. aus `POST /api/media`). Alias: `image_url` |
| `image_url` | `string \| null` | nein | Alias für `cover_image_url` (wird auch auf `/api/content/daily` und `/api/content/khutbah-weekly` unterstützt) |
| `image_alt` | `string \| null` | nein | Optionaler Alt-Text für das Bild (max. 300 Zeichen) |
| `category` | `string \| null` | nein | Kategorie (z. B. `Glaube`, `Wissen`, `Ramadan`) |
| `tags` | `string[]` | nein | Schlagwörter (max. 20) |
| `language` | `de \| en` | nein | Standard: `de` |
| `translation_group_id` | `string \| null` | nein | Gemeinsame ID zur Verknüpfung von DE- und EN-Fassung |
| `status` | `draft \| published` | nein | Standard: **`draft`** |
| `seo_title` | `string \| null` | nein | Optionaler SEO-Titel |
| `meta_description` | `string \| null` | nein | Optionale Meta-Description (max. 320 Zeichen) |
| `sources` | `string[]` | nein | Strukturierte Quellenangaben (z. B. `"Sahih al-Bukhari 13"`) |
| `published_at` | `ISO-8601 \| null` | nein | Optionales Veröffentlichungsdatum |

> **Hinweis zu `khutbah`:** Wird ein Beitrag vom Typ `khutbah` veröffentlicht, wird er automatisch mit `/khutbah-of-the-week` (`siteContent/weeklyKhutbah`) synchronisiert.

---

## 3. Beispiel-Requests (`curl`)

Setze lokal die Basis-URL und den selbst erstellten Key als Umgebungsvariable:

```bash
export API_URL="https://www.nejatpro.com/api"
# Für Staging/Test:
# export API_URL="https://ais-pre-qzbjjrfwn5zztbsknsvprj-198630366679.europe-west2.run.app/api"
export NEJAT_API_KEY="njp_DEIN_KEY_AUS_DEM_ADMIN_PANEL"
```

### 3.1 Blog-Entwurf auf Deutsch erstellen (`POST /api/content`)

```bash
curl -sS -X POST "$API_URL/content" \
  -H "X-API-Key: $NEJAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "blog",
    "language": "de",
    "translation_group_id": "geduld-im-islam-2026",
    "status": "draft",
    "title": "Geduld (Sabr) im Alltag: Eine praktische Orientierung",
    "excerpt": "Wie uns Koran und Sunnah helfen, in schwierigen Lebenslagen innere Ruhe und Standhaftigkeit zu bewahren.",
    "category": "Spiritualität",
    "tags": ["Sabr", "Geduld", "Alltag", "Koran"],
    "seo_title": "Geduld (Sabr) im Islam – Bedeutung und Praxis im Alltag",
    "meta_description": "Erfahre, was Sabr im Islam bedeutet, welche Arten von Geduld es gibt und wie dich Koran und authentische Überlieferungen stärken.",
    "sources": [
      "Koran 2:153",
      "Sahih al-Bukhari 13",
      "Sahih Muslim 2999"
    ],
    "body": "## Was bedeutet Sabr?\n\nIm Arabischen steht **صبر (Sabr)** für Geduld, Standhaftigkeit und Selbstbeherrschung.\n\n> يَا أَيُّهَا الَّذِينَ آمَنُوا اسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ\n\n*O die ihr glaubt, sucht Hilfe in der Geduld und im Gebet.* (Koran 2:153)"
  }'
```

### 3.2 Verknüpfter Blog-Entwurf auf Englisch (`POST /api/content`)

```bash
curl -sS -X POST "$API_URL/content" \
  -H "X-API-Key: $NEJAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "blog",
    "language": "en",
    "translation_group_id": "geduld-im-islam-2026",
    "status": "draft",
    "title": "Patience (Sabr) in Daily Life: A Practical Guide",
    "excerpt": "How the Quran and authentic Sunnah help cultivate calm perseverance during everyday challenges.",
    "category": "Spirituality",
    "tags": ["Sabr", "Patience", "Daily Life", "Quran"],
    "seo_title": "Patience (Sabr) in Islam – Meaning and Daily Practice",
    "meta_description": "Discover the meaning of Sabr in Islam with Quranic verses, authentic hadith references, and practical reflections for daily life.",
    "sources": [
      "Quran 2:153",
      "Sahih al-Bukhari 13",
      "Sahih Muslim 2999"
    ],
    "body": "## What Does Sabr Mean?\n\nThe Arabic term **صبر (Sabr)** represents perseverance, patience, and steadfastness in times of trial.\n\n> O you who have believed, seek help through patience and prayer. (Quran 2:153)"
  }'
```

### 3.3 Khutbah-Beitrag erstellen (`type: "khutbah"`)

```bash
curl -sS -X POST "$API_URL/content" \
  -H "X-API-Key: $NEJAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "khutbah",
    "language": "de",
    "status": "draft",
    "title": "Barmherzigkeit in unserer Nachbarschaft",
    "speaker": "Imam Ahmad",
    "category": "Khutbah",
    "sources": ["Sahih al-Bukhari 6014", "Koran 4:36"],
    "body": "## Einleitung\n\nDer Prophet Muhammad ﷺ betonte immer wieder das Recht des Nachbarn..."
  }'
```

### 3.4 Beiträge auflisten & filtern (`GET /api/content`)

```bash
curl -sS "$API_URL/content?type=blog&status=draft&language=de&search=Sabr&page=1&limit=20" \
  -H "X-API-Key: $NEJAT_API_KEY"
```

### 3.5 Einzelnen Beitrag abrufen (`GET /api/content/{id}`)

```bash
curl -sS "$API_URL/content/<POST_ID>" \
  -H "X-API-Key: $NEJAT_API_KEY"
```

### 3.6 Beitrag bearbeiten (`PATCH /api/content/{id}`)

```bash
curl -sS -X PATCH "$API_URL/content/<POST_ID>" \
  -H "X-API-Key: $NEJAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "category": "Glaube & Praxis",
    "tags": ["Sabr", "Geduld", "Tawakkul"],
    "sources": ["Koran 2:153", "Sahih al-Bukhari 13"]
  }'
```

### 3.7 Beitrag veröffentlichen (`POST /api/content/{id}/publish`)

```bash
curl -sS -X POST "$API_URL/content/<POST_ID>/publish" \
  -H "X-API-Key: $NEJAT_API_KEY"
```

### 3.8 Beitrag zurück auf Entwurf setzen (`POST /api/content/{id}/unpublish`)

```bash
curl -sS -X POST "$API_URL/content/<POST_ID>/unpublish" \
  -H "X-API-Key: $NEJAT_API_KEY"
```

### 3.9 Beitrag löschen (`DELETE /api/content/{id}`)

```bash
curl -sS -X DELETE "$API_URL/content/<POST_ID>" \
  -H "X-API-Key: $NEJAT_API_KEY"
```

### 3.10 Bild hochladen (`POST /api/media`)

Unterstützte Formate: **JPG, PNG, WebP** (Dateisignatur/Magic-Bytes werden geprüft), **max. 10 MB**.

```bash
curl -sS -X POST "$API_URL/media" \
  -H "X-API-Key: $NEJAT_API_KEY" \
  -F "file=@./titelbild.webp"
```

Antwort (`201 Created`):

```json
{
  "data": {
    "id": "uuid",
    "url": "https://firebasestorage.googleapis.com/v0/b/.../o/content-media%2F2027%2F01%2F...webp?alt=media&token=...",
    "content_type": "image/webp",
    "extension": "webp",
    "size_bytes": 184220,
    "storage_path": "content-media/2027/01/....webp",
    "created_at": "2027-01-02T12:00:00.000Z"
  }
}
```

### 3.11 Bild an Daily-Beitrag oder Weekly Khutbah anhängen (`PATCH`)

```bash
# Daily-Beitrag (hadith, verse, prophet-post, quote, ramadan-verse, ramadan-hadith)
curl -sS -X PATCH "$API_URL/content/daily/hadith/<DAILY_ID>" \
  -H "X-API-Key: $NEJAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "image_url": "https://firebasestorage.googleapis.com/v0/b/.../image.webp",
    "image_alt": "Hadith des Tages Grafik"
  }'

# Weekly Khutbah
curl -sS -X PATCH "$API_URL/content/khutbah-weekly" \
  -H "X-API-Key: $NEJAT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "image_url": "https://firebasestorage.googleapis.com/v0/b/.../khutbah.webp",
    "image_alt": "Khutbah der Woche Titelbild"
  }'
```

---

## 4. Typische Fehlercodes

| Status | Bedeutung |
| :---: | :--- |
| `400` | Ungültige Eingabe, Validierungsfehler oder nicht erlaubter Bildtyp |
| `401` | Fehlender, ungültiger, abgelaufener oder widerrufener API-Key |
| `403` | Kein HTTPS (außer localhost) oder fehlender Scope |
| `404` | Beitrag nicht gefunden |
| `413` | Hochgeladene Bilddatei größer als 10 MB |
| `429` | Rate Limit überschritten (60 Requests/Minute) — Header `Retry-After` beachten |
| `500` | Unerwarteter Serverfehler |
