# QR-kodgenerator

Skriv in en hemsida (t.ex. `ns-dev.tech`) så skapas en QR-kod som leder dit.
`https://` läggs till automatiskt om det saknas.

## Kör
Öppna `index.html` i webbläsaren. (Biblioteket `qrcode-generator` laddas från cdnjs, så internet behövs.)

## Funktioner
- Live-förhandsvisning medan du skriver
- Validering av webbadressen
- Valfri färg, bakgrund och storlek
- Nedladdning som PNG eller SVG

## Filer
- `index.html` – struktur
- `style.css` – utseende
- `app.js` – logik (normalisering av URL, rendering till canvas/SVG, nedladdning)

## Kör med npm
```bash
cd ~/Desktop/QR-code
npm run dev
```
Öppna sedan http://localhost:5173. Inga beroenden behöver installeras.
Annan port: `PORT=3000 npm run dev`
