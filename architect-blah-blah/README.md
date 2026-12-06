# Architect Blah-Blah

A house-building game for Maya (8). You find a plot, draw the plan, buy the
materials, build the house in the right order with two helpers, furnish it and
hand the keys to the owner. One house takes about 10 to 20 minutes.

Play: https://pradeep-sankaran-07.github.io/archery-maya/architect-blah-blah/

## How a house goes

1. **Who are you?** Pick an architect from the same friends and family as the other games.
2. **Where?** Oslo, Lofoten or Chennai. Palawan, the Alps and London open at Level 2, after the first house is sold.
3. **Plot.** Walk along the street, tap a grey plot, press Mark (it turns blue), then Buy. You start with 500 kr.
4. **Owner.** Pick who the house is for. Every owner has three wishes; each one that comes true pays 100 kr more.
5. **Walls.** Brick and mortar, or a timber frame.
6. **Blueprint.** Three straight strokes on blue paper (ground, wall, roof), then drag on the door and windows. Lines snap to a metre grid, and "Draw it for me" does any step.
7. **Shop.** The plan becomes a shopping list. Pick colours, door style, roof covering and window frames. Pay too early and the shop says what is still missing and shows the options.
8. **Build outside.** Dig, pour the foundation and wait for it to harden, walls (or frames and boards), floor beams, roof beams, roof covering, windows and door. Then it rains, and nothing gets in.
9. **Build inside.** Tap the front door two times to go in. Pipes and wires, insulation and wall boards, paint (you choose who paints which room in which colour), floors, lights on.
10. **Furnish.** Drag furniture into the rooms. Six things are needed before anyone can move in.
11. **Keys.** The owner walks round, ticks the wishes, pays, and the house stays on the street. You can go back in later and move things.

Three ways to work: drag a piece onto a glowing spot (a tap on the spot works too), rub a spot, or pull a line from one point to another. The helpers work alongside and leave some of every job for the player.

Money: 50 kr for each finished job and 100 kr more at the big milestones (foundation, each floor of walls, weather-tight, inside finished). The sale pays 400 kr, plus 100 kr per wish, 10 kr per star and 50 kr for building in the local style. If the money runs out, the bank lends the rest and takes it back from the sale.

## What it teaches

- The order a real house is built in, and why: five "What comes next?" questions, and the game refuses the wrong order (no brick in the air, no boards before insulation, no roof tiles from the top down).
- What each material is for. Every shop item and every job says so in one sentence.
- That a plan decides what you buy: the shopping list is counted from the drawing.
- Money in and money out: the receipt at the end shows what was spent and earned.
- Why houses differ around the world: steep roofs for snow, light walls for heat, slate for storms.

## Run it

From the repository root:

```
npm install
npm run dev:architect   # http://localhost:5177
npm run build           # builds every game into dist/
```

## Code map

```
index.html            page shell: one canvas, top bar, tray, subtitle bar
src/main.js           start-up
src/app.js            screen router, canvas loop, pointer input
src/state.js          save game (localStorage), money, stars, stickers
src/data.js           places, plots, products, jobs, quiz, wishes, stickers
src/flow.js           which screen each saved phase opens
src/ui.js             top bar, subtitles and voice, pop-ups, dragging
src/audio.js          synthesised sound effects and speech
src/site.js           shared scene drawing
src/screens/          start, street, pick, blueprint, shop, build, furnish, handover
src/art/              everything you see, drawn in code: house, people, furniture and icons, scenery, textures
dev/                  galleries of the art (not part of the build)
PLAN.md               the design, the independent review of it, and the test checklist
```

No image or sound files: all pictures are drawn on a canvas and all sounds are
synthesised. The voice uses the browser's speech engine, with subtitles always
on screen, so the game also works silent. English only.

Each screen has a small `probe()` method that reports where things are on
screen. It exists so an automated test can play a whole house with real touch
or mouse input.
