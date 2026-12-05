# HAJAJ reception display

The original two-column Arabic reception website from Git commit 330ef97 is restored. It includes the legal community panel, all eight service cards, the original company details and accreditations, the contact QR code, reception information, clock and news ticker.

## Local preview

From this folder, run:

~~~powershell
node preview.mjs
~~~

Open http://127.0.0.1:4311/ in Chrome or Edge. Press F on the display or use the browser's kiosk mode to fill the physical TV. The preview serves local static files and needs no installation or build step.

Services rotate every 12 seconds. You can also select a service directly or use the arrow keys. The website runs for five minutes between motion clips. All seven videos cycle in order and keep their original portrait aspect ratio against black. Clips autoplay muted. The original reception announcement retains its separate volume control.

Original artwork and company copy come from the HAJAJ website repository. The supplied motion clips and playback engine were carried over from the previous local delivery.
