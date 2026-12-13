# Storyboard: why a torn QR code still scans

Audio: 71.04 s (ElevenLabs, unprocessed). Composition: 2146 frames (71.53 s) at 30 fps. Times are measured from `words.json`.

**Palette:** deep ink blue backdrop (#0b1220 → #18243a), cream paper card (#f2ede2) with ink modules (#151a22). Amber #ffb547 = your message. Teal #3fd8c4 = backup. Coral #ff5d5d = damage. Soft warm key light, cool rim.
**Fonts:** Space Grotesk (titles, numbers), Inter (captions, labels).
**The code:** one real level-H QR code (version 3, 29×29) that says "COMPLICATED THINGS EXPLAINED SIMPLE". Module roles (message, backup, corner squares) come from the real layout (`tools/qr/build.mjs`).

| # | Time | Narration | Viewer must get | Visual | Camera | Sound | Accuracy |
|---|---|---|---|---|---|---|---|
| 1 | 0.00–8.90 | "Rip a corner off… whole message?" | Torn code still scans | 3D paper card; bottom-right corner tears off and falls. Scan brackets lock on, check mark, decoded text chip. Then a dashed outline marks the missing piece. | Low 3/4 angle, slow push to face-on | paper tear, scan beep at "works" | Torn corner is the one without a big square. Tear avoids the small alignment square too. Decoder-verified. |
| 2 | 8.90–14.20 | "Each little square… should break." | Every square carries part of the message | Flat grid (same code). A sweep lights modules amber; a magnifier shows one square. At "Lose some" holes appear; the message chip turns to "C?MPL?C??ED…" | Static, slow drift | soft ticks | Simplified: one square = one tiny piece (a bit). |
| 3 | 14.20–32.50 | "Here's the trick… goes missing." | A total is backup data that can rebuild a lost number | Number tiles 4, 2, 7 then a teal tile 13. A card covers 2; the sum 13 − 4 − 7 writes out and the 2 returns. Label "backup". | Static, tiles with depth | card slide, click on result | Exact arithmetic. |
| 4 | 32.50–40.70 | "A QR code does a much stronger version… whole square." | The code is message plus lots of backup | Grid recoloured by real role: amber message (right side), teal backup (most of the square). Legend chips. | Slow push | whoosh in | True layout; at level H the backup is 44 of 70 blocks. |
| 5 | 40.70–46.90 | "When a scratch… like a puzzle." | Damage gets worked out from the backup | Scratch draws, stain spreads, rip cuts. Damaged squares go dark. Teal pulses travel from backup to the holes, which refill square by square. | Static | scratch, splat, rip, soft chime per refill | Decoder-verified damage shape. Refill animation is a picture of the maths, labelled "simplified". |
| 6 | 46.90–52.40 | "At the strongest setting… comes back." | Up to about 30% can be lost | Meter fills to "about 30%"; scattered squares fade out up to that share; message chip stays whole. | Static | rising tone | "About 30%" of the blocks, strongest setting only. |
| 7 | 52.40–60.40 | "There's one rule… which way is up." | Corner squares locate and orient the code | Everything dims except the three big squares. Code turns 90°; brackets find the three squares; an arrow shows "up". | Small rotation | three clicks | Finder squares: top-left, top-right, bottom-left. |
| 8 | 60.40–65.55 | "That's also why… fills in the hole." | Logos work because of the backup | A code-drawn badge drops into the centre; teal glow; check. | Static | soft thud, chime | Decoder-verified with a 9×9 logo. |
| 9 | 65.55–71.53 | "So every QR code carries… repair kit for it." | Message + repair kit | 3D card returns whole and splits into two layers: amber "your message", teal "repair kit". | Orbit 20° | low swell, end tone | Layers are a picture, not real physical layers. |
