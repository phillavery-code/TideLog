# TideLog revised build — Windows 11 and iPhone installation

## What this revision changes

- Removes the invented GPS sine-wave tide calculation.
- Selects the nearest of the seven Victorian Bureau of Meteorology (BoM) primary ports that publish annual high/low tide tables with heights.
- Shows the selected station and straight-line distance from the phone's GPS/saved fishing position.
- Provides direct links to the official BoM annual PDF tide tables for the current and following calendar year.
- Replaces the Anderson Inlet drawing with an OpenStreetMap geographic map. Catch pins are plotted from each catch's latitude/longitude, not the old Anderson Inlet-only map coordinates.
- Stops adding random GPS jitter to newly logged catches.
- Leaves ThingSpeak channel 2538588 as its independent jetty-sensor feature.
- Retains the existing React/PWA app, Firebase code, local-storage catch log and other fishing features.

## Tide-source limitation — read before installation

BoM publishes an interactive tide-prediction website for more than 380 locations, but its public Victorian annual tide-table page provides downloadable PDFs for seven primary ports and a smaller number of secondary ports. The public pages do not document a general-purpose free JSON API for these tide tables.

To avoid inventing tide heights or relying on an undocumented scraper, this revision selects the nearest supported Victorian primary port and opens its official annual BoM PDF. The tide heights/times are therefore viewed in the BoM PDF, not yet parsed into TideLog's own graph, and the PDF itself is not guaranteed to be available offline unless the user downloads it in advance. The nearest-station calculation and station selection work offline because the station directory is bundled in the app.

The station directory is limited to these seven Victorian primary ports: Geelong, Lakes Entrance (Outer), Melbourne (Williamstown), Portland, Port Phillip Heads (Point Lonsdale), Port Welshpool Pier and Western Port (Stony Point). It is not a nationwide station directory. A location outside Victoria will still be compared to these Victorian ports, so this build is intended for Victorian fishing locations.

## Part A — Prepare Windows 11

1. Download and install Node.js 24.12 or later (the current Vite project uses Vite 8): https://nodejs.org/en/download
2. Restart Windows after installation if the terminal does not recognise `node` or `npm`.
3. Create a folder such as `C:\TideLog`.
4. Extract the supplied revised ZIP into `C:\TideLog`. The project folder should contain `package.json`, `package-lock.json`, `src`, `public` and `vite.config.js`.

## Part B — Install dependencies and build

1. Right-click Start and open **Terminal** or **PowerShell**.
2. Run:

   ```powershell
   cd C:\TideLog\tidelog
   npm install
   ```

   This downloads the project dependencies for Windows. Do not copy the `node_modules` folder from another operating system.

3. When installation completes, build the app:

   ```powershell
   npm run build
   ```

4. A successful build creates `C:\TideLog\tidelog\dist`.
5. If npm reports an optional native dependency error, run these commands from the project folder and then build again:

   ```powershell
   Remove-Item -Recurse -Force node_modules
   npm install
   npm run build
   ```

## Part C — Test locally on the PC

1. In PowerShell, from `C:\TideLog\tidelog`, run:

   ```powershell
   npm run dev -- --host 0.0.0.0
   ```

2. Open the local address printed by Vite (normally `http://localhost:5173`) in Edge or Chrome.
3. Allow location access if prompted. If testing on the PC does not provide a useful GPS fix, the app uses the saved fishing spot as its location.
4. Open the fishing/tide panel. Confirm that it shows a nearest Victorian BoM primary station and a distance.
5. Select the current-year or following-year tide-table link. Confirm the official BoM PDF opens.
6. Open the catch-map/PC Viewer area. Confirm the map is geographic and the numbered catch pins sit at their stored coordinates.
7. Log a test catch and verify the latitude/longitude saved with the catch. New catches no longer receive random coordinate offsets.
8. Confirm the separate ThingSpeak jetty-sensor panel still displays channel 2538588.
9. Stop the development server with **Ctrl+C**.

## Part D — Publish the revised app

The existing app's hosting provider is not identified in this source ZIP. Do not overwrite the live app until you have confirmed the current hosting location and made a backup.

1. Keep a copy of the current live app and its Firebase configuration.
2. Upload the **contents** of `dist` (not the `dist` folder itself unless your host expects that) to the same hosting destination used by the current TideLog website.
3. Preserve the existing site address and HTTPS configuration. GPS access on iPhone requires HTTPS (or localhost during development).
4. If the host asks whether to replace existing files, only proceed after confirming that the backup is complete.
5. Open the same TideLog address in Safari on the iPhone and refresh the page. If the old PWA is still displayed, close it completely and reopen it; the PWA service worker is configured for automatic update.

## Part E — iPhone setup and tests

1. On the iPhone, open TideLog in Safari using the existing HTTPS address.
2. When Safari asks for location permission, choose **Allow While Using Website**. If no prompt appears, open iPhone Settings → Privacy & Security → Location Services → Safari Websites and allow location access.
3. In Safari's Share menu, choose **Add to Home Screen** if TideLog is not already installed there.
4. Open TideLog from the Home Screen and allow GPS to settle. Check the nearest station name and distance.
5. Tap the current-year tide-table link. Safari should open the official BoM PDF. If you expect to be offline, use Safari's Share/Download controls to save that PDF to Files before leaving coverage.
6. Turn on Airplane Mode and reopen TideLog. The station directory and local fishing records should remain available. The external BoM PDF will only be available offline if previously downloaded and retained by iOS.
7. Log a clearly marked test catch while offline. Turn Airplane Mode off and confirm the existing Firebase synchronisation resumes.
8. Delete the test catch when satisfied.

## Map notes

The catch map loads standard OpenStreetMap tiles over the internet and plots markers from catch latitude/longitude. The markers and fishing records remain stored locally, but background map tiles are not guaranteed to be available offline. OpenStreetMap attribution is displayed on the map. Avoid bulk-downloading map tiles.

## Official references

- BoM tide predictions: https://www.bom.gov.au/australia/tides/
- BoM Victorian annual tide tables and conditions of use: https://www.bom.gov.au/oceanography/projects/ntc/vic_tide_tables.shtml
- BoM introduction to tide predictions: https://www.bom.gov.au/australia/tides/about/index.shtml
- Node.js: https://nodejs.org/en/download
- OpenStreetMap tile usage policy: https://operations.osmfoundation.org/policies/tiles/

## Troubleshooting

- **`npm` is not recognised:** reinstall Node.js and ensure the installer adds it to PATH; close and reopen PowerShell.
- **`npm install` fails:** check internet access, then retry `npm install` from the project folder.
- **`npm run build` fails with a native optional dependency error:** remove `node_modules`, run `npm install` again on the Windows PC, then retry.
- **GPS is unavailable:** check Safari location permission and confirm the app is being opened over HTTPS.
- **Station distance looks wrong:** refresh the GPS fix and compare the displayed coordinates with the iPhone's location. If GPS is unavailable, TideLog uses the saved fishing spot.
- **BoM PDF does not open:** use the BoM Victorian tide-table page and select the same station and year manually.
- **Map is blank:** check internet access; the map tiles are supplied by OpenStreetMap and are not part of the app bundle.


## Tide prediction updates

TideLog now prepares a one-day tide chart using the Bureau of Meteorology's published high and low tide predictions for the nearest supported Victorian station. When you run `npm run dev` or `npm run build`, the `predev` / `prebuild` step runs `scripts/update-tides.mjs` and refreshes `public/tides.json` from the BoM tide print tables. An internet connection is needed for a fresh update; if unavailable, the script retains any existing tide file and the app can use its last locally cached prediction. GitHub Pages also refreshes the tide file during deployment, and the scheduled workflow rebuilds the site daily.

The plotted line is a smooth sinusoidal approximation between the published high and low points. It is a predicted height, not a live water-level observation.
