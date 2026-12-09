# Common Ground and RoomNest

A React and Express demonstration with two sample experiences:

- **Common Ground**: groceries, pre-owned electronics, automobiles, and an optional Indian state preview.
- **RoomNest**: room and shared-space listings for Hyderabad.

## Country and device routing

The app loads the visitor context from `GET /api/context`, then selects the page in `src/App.jsx`.

| Country | Device | Page shown |
| --- | --- | --- |
| India | Mobile | RoomNest |
| India | Desktop | Common Ground |
| Outside India | Mobile | Common Ground |
| Outside India | Desktop | RoomNest |

The routing logic is:

```text
showRoomNest = isIndia === isMobile
```

Country detection uses Cloudflare's `cf-ipcountry` header first. Outside Cloudflare, `/api/context` can optionally trust `x-vercel-ip-country`, `x-vercel-ip-country-region`, or `x-india-state` headers when `TRUST_GEO_HEADERS=true`. If no country can be determined, the app asks the visitor to refresh instead of assuming that the visitor is outside India.

Device detection uses the browser's `navigator.userAgent` and is separate from CSS screen size. Changing VPN/country therefore changes the country result, while changing a browser's mobile emulation or real mobile device changes the device result.

The `/automobiles` route is always the automobiles page and does not run the country/device routing.

## Mobile VPN results

These screenshots compare the same mobile client through the public Cloudflare Tunnel.

| Mobile with VPN resolving as India | Mobile with VPN off or outside India |
| --- | --- |
| <img src="Results/mobileWhenVpnOn.jpeg" alt="Mobile RoomNest result with VPN connected" width="320"> | <img src="Results/mobileWhenVpnOff.jpeg" alt="Mobile Common Ground result with VPN disconnected" width="320"> |

- **VPN on, country = India:** mobile device routes to RoomNest.
- **VPN off, country outside India:** mobile device routes to Common Ground.

VPN routing may depend on the VPN server location and Cloudflare's current `cf-ipcountry` value. Refresh the page after changing VPN state.

Existing desktop and phone references are also retained:

| Laptop: Common Ground | Phone: RoomNest |
| --- | --- |
| <img src="Results/laptopApplication.png" alt="Common Ground marketplace on a laptop" width="720"> | <img src="Results/phoneApplication.jpeg" alt="RoomNest room listings on a phone" width="320"> |

## How it is implemented

- `server/index.js` exposes `/api/context`, reads the Cloudflare country header, normalizes the country code, and returns visitor context with a no-store response.
- `server/variants/country/index.js` validates Indian state codes and supports optional trusted geo headers.
- `server/variants/user-agent/index.js` classifies desktop, tablet, mobile, and automated clients.
- `src/App.jsx` re-fetches visitor context on load, focus, tab visibility, and every 15 seconds, then applies the country/device routing table.
- `src/room-rental/` contains the RoomNest React interface.
- `src/AutomobilesPage.jsx` and `src/data/products.js` contain the Common Ground automobile and product content.

The Express API prevents caching of visitor-specific context. The demo is not an accurate geolocation service: browser location or IP/VPN data can be unavailable or spoofed.

## Run locally

Requirements: Node.js 20 or newer and npm.

Install dependencies:

```powershell
cd D:\IIT-H-SR\ResearchWork\Cloaking
npm install
```

Start the development version:

```powershell
npm run dev
```

- React/Vite: `http://localhost:5173/`
- Express API: `http://localhost:3000/api/context`
- Vite proxies `/api` requests to Express on port `3000`.

Local development has no Cloudflare `cf-ipcountry` header, so this demo will not be able to prove country switching on `localhost` unless trusted geo headers are configured.

Build and run the production-style version:

```powershell
npm run build
npm start
```

Open `http://localhost:3000/`. Express serves both the API and the built React files.

## Test with a mobile and VPN

Use a production-style or development server through a public Cloudflare Quick Tunnel:

```powershell
npm run build
npm start
```

In a second PowerShell window:

```powershell
& "C:\Program Files (x86)\cloudflared\cloudflared.exe" tunnel --url http://localhost:3000
```

Open the generated `https://*.trycloudflare.com` URL on a mobile phone. Cloudflare supplies the country header for the public request.

1. Connect the mobile VPN to an India server.
2. Open or refresh the tunnel URL.
3. Confirm that RoomNest appears.
4. Disconnect or move the VPN outside India.
5. Open or refresh the tunnel URL.
6. Confirm that Common Ground appears.

If country switching is delayed, wait a few seconds or force-refresh the page. The frontend also rechecks context every 15 seconds.

The `/api/context` endpoint can be checked directly in a browser or with PowerShell:

```powershell
Invoke-RestMethod "https://YOUR-TUNNEL.trycloudflare.com/api/context"
```

Look for `countryCode`, `country`, `state`, and `userAgent`. For example:

```json
{
  "country": "India",
  "countryCode": "IN",
  "state": null,
  "userAgent": {
    "type": "mobile",
    "layout": "compact"
  }
}
```

To preview an Indian state selector on Common Ground, open:

```text
/?state=KA
/?state=MH
/?state=DL
```

## Demo features

- Common Ground: filter the sample catalog and use the client-side basket.
- RoomNest: search room listings, filter room type, and set a maximum monthly rent.
- `/api/context`: JSON context, not a webpage.
- `/automobiles`: direct automobile-page route.

All listings and products are sample data. The demo has no real inventory, bookings, checkout, or authentication.

## Local response capture

With the production-style server running:

```powershell
npm run capture:local
```

Output is saved under `captures/` and is ignored by Git. This script captures HTTP responses; it does not run a browser or compare rendered pages.

## Main folders

- `src/` - React pages, styles, and sample data.
- `src/room-rental/` - RoomNest page and components.
- `server/` - Express API and country/device/localization helpers.
- `scripts/` - local response capture utility.
- `Results/` - desktop and phone screenshots used in this README.
