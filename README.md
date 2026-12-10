# AR Music Game

A browser-based music playground that uses hand tracking to play virtual drums, piano, and guitar from instrument zones around the camera view.

## Run locally

1. Install Node.js 20 or later.
2. Run `npm ci`.
3. Run `npm run dev`.
4. Open the local development URL in a browser with camera access.

## Play

Allow camera access, click **Enable sound**, then move a fingertip or finger segment into a highlighted zone. Hold a hand in the guitar **STRUM** zone for repeating strums.

## Notes

- Camera access requires a secure browser context and a working camera.
- MediaPipe model files load from jsDelivr, so the browser needs network access to that CDN.
- Sounds are synthesized with the browser Web Audio API.
