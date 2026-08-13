# Truck Wala — Real Online Counter Phase

This version keeps the existing:
- selected truck background
- YouTube playlist player
- 5 user-provided horn tracks
- rotating Hindi quotes
- live clock

## New feature: real-time online counter

The `661 on the highway` number is now supplied by a WebSocket presence server.

Each open browser connected to the presence server counts as one active visitor. When the browser disconnects, the count decreases. All connected visitors receive the updated count.

## Run locally

Terminal 1:
```powershell
npm install
npm run presence
```

Terminal 2:
```powershell
npm run dev
```

Then open the Vite localhost URL.

To test the counter, open the site in two browser tabs/windows. The number should increase from 1 to 2. Close one tab and it should return to 1.

For production hosting, we will later deploy the presence server separately or use a managed realtime service.


## UI refinement phase
The layout has been tuned to more closely match the supplied reference: title scale/position, top indicators, horn placement, quote typography, player width/height, transparency and shadows.


## Final visual tweaks
- Title uses Noto Serif Devanagari.
- Hindi quotes use Tiro Devanagari Hindi.
- Playlist artwork rotates while music is playing and pauses when playback is paused.
- Horn button has been reduced slightly in size.
=======
# truck-wala