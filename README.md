<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/97ae0d21-c746-4490-98ae-1decb013e2ef

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Afhankelijkheden bijwerken

**Via Renovate (standaard).** Renovate draait op vrijdag vóór 07:00 en zet alle minor- en patchupdates samen in
**één PR** (`group:allNonMajor`); elke major krijgt een eigen PR. Daarnaast soms een PR *lock file maintenance*.
Mergen naar `main` → binnen 5 minuten live op dagplanning.knutselserver.nl (het thuislab bouwt elke nieuwe commit zelf). Nu meteen in
plaats van vrijdag: in het Dependency Dashboard-issue *"Create all awaiting schedule PRs at once"* aanvinken.

**Met de hand (lokaal, PowerShell, in deze map):**

```powershell
git switch main
git pull
npm outdated                 # wat is er nieuwer (Wanted = binnen de range, Latest = ook majors)
npm update                   # alles binnen de ranges in package.json (geen majors)
```

Een major (bijv. vite 8 → 9) bewust per pakket: `npm install vite@latest`, en eerst de release notes lezen.

**Testen:**

```powershell
npm run lint                 # TypeScript-controle
npm run build                # moet zonder fouten bouwen
npm run preview              # de gebouwde versie op http://localhost:4173, zoals online
```

Klik de app door (ook op je telefoon via `npm run dev`, http://<ip-van-je-pc>:3000).

**Opsturen:**

```powershell
git commit -am "chore(deps): afhankelijkheden bijwerken"
git push                     # → binnen 5 minuten live
```
