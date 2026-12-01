# The Frost King's Order

A live D&D-style Christmas party game for the VILPE USA team (branch `frost-king`; the Halloween game "The Dragon's Order" lives on `main`).
Players join on their phones (no accounts); the Dungeon Master runs the big screen.

- Players: open `/` (or scan the QR code on the big screen)
- Dungeon Master / big screen: open `/host?key=<HOST_KEY>`

New in this edition: 12 scenes, hit points (3–5 per class), frostbite saves after partial or failed scenes,
Yule Luck rerolls for the fragile classes, and frozen heroes who can still vote.
Art: PixelLab. Music and sound effects: ElevenLabs.

Run locally: `HOST_KEY=secret node server.js` then open http://localhost:3000/host?key=secret

No dependencies. Game state lives in memory; restarting the server starts a new game.
