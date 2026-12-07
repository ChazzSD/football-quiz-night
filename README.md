# Final Whistle quiz night

A football quiz night app for big groups: one host screen (laptop on a TV or projector) and one phone per team.

- **Host:** open the site link on the laptop. A room code and QR code appear.
- **Teams:** scan the QR code (or open the link with `?room=CODE`) and enter a team name.

Rounds: Top Ten, The Ladder, Career Path, Slot Machine, Bingo, Noughts & Crosses (team v team, the host plays any spare team), Top Ten Final.

Phones sync through Firebase Realtime Database (`config.js`). Question packs live in `data.js`.
