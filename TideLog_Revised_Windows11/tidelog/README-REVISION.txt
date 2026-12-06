TIDELOG REVISION NOTES

This is a source revision of the supplied TideLog React/Vite project.

Main changes:
- Removed the fabricated GPS sinusoidal tide height/curve.
- Added nearest-supported-Victorian-BoM-primary-port selection and links to official current/next-year annual tide PDFs.
- Replaced the Anderson Inlet schematic catch map with an OpenStreetMap tile map using catch GPS latitude/longitude.
- New catch entries retain exact available GPS/saved-spot coordinates; no random coordinate jitter or Anderson Inlet map coordinates are written.
- Kept ThingSpeak channel 2538588 independent and unchanged.

IMPORTANT TIDE DATA LIMITATION:
BoM's public Victorian annual tide tables are distributed as PDFs. The public site does not document a general-purpose free JSON API. This revision identifies the nearest supported primary port and links directly to its official annual PDF; it does not yet parse tide events into the app's own chart or guarantee offline availability of the PDF. The station directory currently covers the seven Victorian primary ports listed in INSTALLATION-WINDOWS-IPHONE.md, not every BoM tide location in Australia.

To build on Windows 11:
1. Install Node.js 22.12 or later.
2. Open this folder in File Explorer.
3. Double-click BUILD-ON-WINDOWS.bat.
4. Follow INSTALLATION-WINDOWS-IPHONE.md.

The uploaded Linux environment did not contain Vite/Rolldown's optional Linux native binding, so a production build could not be completed in this environment. The JSX source has been syntax-parsed. Run the included Windows build script on the target PC to install the Windows native dependency and create dist.
