# Architect Blah-Blah: game plan

Built from a chat between Maya (8) and her dad. This file is the design spec. The independent review and the 8-year-old checklist are at the bottom.

**One line:** you are the architect. Find a plot, buy it, draw the blueprint, buy the materials, build the house in the right order with two helpers, paint and furnish it like a dollhouse, then hand the keys to the person you built it for and get paid.

**One full house takes about 15 minutes.** Progress is saved after every step, so a house can be finished later.

## What we borrowed from games that already work

No existing game is copied. These are the ideas taken from the genre:

| Idea | Seen in | How it is used here |
|---|---|---|
| Buy, fix up, furnish, sell for profit; money carries to the next house | House-flipping sims | The whole loop. The sale pays more than the house cost, so the next house can be bigger. |
| The computer tidies your lines so anything you make looks right | Town-building toys (snap-to-grid builders) | Blueprint lines snap to a grid and to straight angles. A wobbly finger still draws a clean wall. |
| No fail state, low pressure, make it your own | Sandbox builders for kids | Nothing can be lost. Wrong moves get a short spoken reason and a retry. Colours, roof shape, windows and furniture are free choices. |
| A client with wishes | Design/renovation games | The person you build for gives 3 wishes. Each wish met pays a bonus. This is what makes house 2 different from house 1 (the flipping sims are criticised for getting repetitive). |
| See-inside dollhouse you can rearrange | Dollhouse games | The inside view is a cut-away. Furniture drags between rooms and floors. |
| Real build order | Children's books on how a house is built | Site, foundation, walls, roof, windows and doors, pipes and wires, insulation and boards, paint, floors, furniture. |

## Maya's and Dad's ideas, and where each one ends up

| Idea | In the game |
|---|---|
| Pick a character; use everyone from the other games | The cast is imported from `src/config.js` (same as Football and Math Quest), redrawn as realistic builders with hard hats. Benji the dog too. |
| Choose a part of the world | 6 places: Oslo, Lofoten, Chennai open at the start; Palawan beach, the Alps and London open at Level 2. Each has its own scenery and a building tip (steep roofs where it snows, and so on). |
| Go around and find a place; grey places; tap, then Mark, and it turns blue | A street you walk along (tap where to go, or arrow keys). Three grey plots with For Sale signs. Tap a plot, press **Mark**, it turns blue, then **Buy**. |
| Start with 500 kroner | Yes. Plots cost 100 to 180 kr depending on size. |
| Choose 2 helpers and the person who will own the house | After buying the plot you pick who the house is for (they give 3 wishes). Before building you pick 2 helpers. |
| Draw a blueprint of the outside only, straight lines, 2D | White lines on blue paper with a metre grid. You draw the ground line, walls and roof by dragging; lines snap straight. Then drag a door and windows on. A **Draw it for me** button does the next line if stuck. |
| Wood or brick and mortar; a few options that teach what goes into a house | Before drawing you choose **brick and mortar** (trowel) or **timber frame** (hammer and nails), with one sentence on each. Later choices: roof covering (clay tiles, slate, metal), door style and colour, window style, flooring, paint colours. |
| Go to the shop and buy bricks, wood, cement, doors, windows... | A builders' merchant. The shopping list is worked out from the blueprint ("Your walls need 12 pallets of bricks"). Drag things into the trolley or tap them. |
| If something is missing, say so and show the options; change colour or size | At the till: "You still need roof tiles. Pick one." with the options right there. Doors come in 4 styles and 6 colours, windows in 3 styles and 2 sizes, roofs in 3 kinds. |
| A list of building jobs, not too long, taught in order, with voice | 7 to 9 short jobs outside, 4 inside. At five key moments a quick picture question: "What comes next?" A voice explains each job in two short sentences, and the words are always at the bottom of the screen. |
| Drag and drop a wall, bricks, furniture | Every job is drag and drop: concrete into the trench, bricks onto the wall (bottom row first), roof beams, tiles, windows into their openings, furniture into rooms. Tapping the glowing spot works too. |
| Materials get used up | The material counter ticks down with every piece placed. |
| Two helpers who visibly work hard | Helpers walk to their spot and lay bricks, hammer, carry, paint. Sometimes one stops and asks for something ("I need more mortar!"). Tap them to help and you get a supervising bonus. |
| Ladder button to go up and build | When the job is upstairs or on the roof, a **Ladder** button appears. Tap it and your builder climbs the scaffolding. |
| Push the door two times to go inside | Double-tap the door (or press **Go inside**) to switch to the see-inside view. |
| Sometimes inside, sometimes outside; choose who paints and the colour; keep supervising | Inside jobs happen in the cut-away view. For painting you tap a room, choose who paints it and which colour, and they get to work. You paint one room yourself by rubbing the roller on the wall. |
| Buy furniture, minimum list, drag and drop, move between rooms and floors | Furniture shop with a must-have list (bed, sofa, table, kitchen, bath, lamp) plus extras. Drag pieces into any room, move them again any time. |
| Earn money as you build: 50 kr for a part, 100 kr for a floor | 50 kr when a job is finished, 100 kr at big moments (foundation done, each floor up, weather-tight, inside finished). |
| The owner buys the house and pays a lot | Handover: the owner walks through, ticks their wishes, and pays. The sold house stays on the street forever. |
| Finish all the grey spots, then Level 2 | Selling your first house makes you Level 2 and opens 3 more places. Finishing all 3 plots in a town earns that town's gold sticker. |
| Voice, encouragement, score, stickers, points | Spoken guide with subtitles, stars for every job (3 if no mistakes), money, 24 stickers in a sticker book, builder ranks from Apprentice to Master Architect. |
| Looks more real, less childish | See "Look" below. |

## The flow (one decision per screen)

A progress strip at the top always shows where you are: Plot, Plan, Shop, Build, Inside, Furnish, Keys.

1. **Title.** Play / Continue. Small buttons: sticker book, sound, voice.
2. **Who are you?** Pick your architect from the whole cast (the only big grid of faces).
3. **Where in the world?** Pick a place.
4. **The street.** Walk, find a grey plot, Mark it (it turns blue), Buy it. Bigger plots allow wider houses.
5. **Who is the house for?** Three owner cards, each showing their 3 wishes, so it is a real choice ("someone else" deals three new ones). The wishes stay pinned as chips that tick the moment they come true.
6. **Brick or timber?**
7. **Blueprint.** Dot-to-dot with a rubber-band ruler, three strokes: the ground line (how wide: 6, 8, 10 or 12 m, limited by the plot), one wall up (1 or 2 floors; the top and the other wall draw themselves), the roof up to its peak (the other side draws itself). The snap point shows above the finger. Then drag on the door and at least one window per room (dotted lines show the rooms). APPROVED stamp, measurements, 150 kr deposit.
8. **The shop.** The list comes from the blueprint. Tap or drag each thing into the trolley (one tap adds the whole amount). Roof, wall colour, door and windows are picture choices, and a small picture of YOUR house changes as you pick. At the till anything missing is offered with its options.
9. **Pick 2 helpers** from six cards, each with a trade (bricklayer, carpenter, roofer, painter...). "Show everyone" opens the whole cast.
10. **Build outside.** Dig, foundation, walls, (floor beams and upstairs walls), roof beams, roof covering, (boards on a timber house), windows and door. Rain test: the house is weather-tight.
11. **Inside kit.** A quick phone order (pipes, cables, insulation, boards, paint, and you choose the flooring). A van brings it.
12. **Build inside.** Connect pipes and wires, insulation and boards, paint, floors. The lights and taps really come on.
13. **Furniture.** Drag from the catalogue straight into a room: that buys it. Must-have list plus extras.
14. **Handover.** Owner tours, wishes ticked, payment, stickers, profit. Back on the street the house stands there for good, and tapping it opens the dollhouse again to rearrange.

### Three ways to work (so the jobs do not all feel the same)

- **Drag to a glowing spot:** concrete, wall sections, beams, tiles, windows, boards, floors, furniture. A piece is a big chunk (a 2 m section of wall, a row of tiles), never a single brick. At most 6 to 8 drags per job; the helpers do the rest. Dropping near a spot is enough, and tapping the spot works too.
- **Rub to fill:** digging the trench and painting a wall.
- **Connect a line:** pull a pipe from the water main to the tap, a cable from the fuse box to the lamp.

### "What comes next?"

Only at the five moments that matter, with two or three picture choices, always after the voice has explained why. A wrong pick costs nothing and shows a funny result (a roof with no walls falls flat on the ground), then the right answer.

## Why the order matters (what the voice teaches)

- **Foundation first:** it carries the whole house. Concrete is cement, sand, gravel and water, and it needs time to go hard.
- **Walls from the bottom up:** you cannot lay a brick in the air. Bricks overlap so the wall is strong. Above every window sits a beam (lintel) that holds up the wall.
- **Roof before the inside:** rain must stay out before anything inside is done. Tiles go on from the bottom so water runs over them.
- **Windows and doors make it weather-tight.**
- **Pipes and wires before the wall boards:** they hide inside the walls.
- **Insulation keeps the warm in.**
- **Paint before furniture:** so nothing gets splashed.
- **A plan saves money:** the blueprint tells you exactly how much to buy.

## Money (so nobody gets stuck)

- Start 500 kr. Plot 100/140/180. Deposit +150 when the plan is approved.
- The shop costs 200 to 430 kr depending on size and choices. The cheapest choice of everything always fits the money you have at that point; this is the one tight moment, on purpose.
- The owner pays as the house goes up (this is how real builders are paid): 50 kr for every finished job and 100 kr at each big moment (foundation done, each floor of walls up, weather-tight, inside finished). These are Maya's own numbers.
- Inside kit about 100 to 160 kr. Furniture: must-haves about 200 kr, and plenty of extras to spend on.
- If the money ever runs short, the bank offers a small building loan that is paid back from the sale. There is no way to be stuck.
- Sale: 400 kr + 100 per wish met + 10 per star + 50 for building in the local style. A first house ends with roughly 1,500 to 2,000 kr in the bank. Level 2 plots cost more (250 to 400 kr) so the money has somewhere to go.

### Stars and stickers

- Every job gives up to 3 stars: one for finishing it, one for careful work (no more than one wrong drop), one for helping a helper who asks.
- 24 stickers, each for a clear moment: first plot, approved plan, strong foundation, bricklayer, carpenter, roof on, weather-tight, bright spark (lights on), plumber, painter, home sweet home, all wishes met, perfect job, good boss, two floors, each town's first house, a town's last plot, both materials, 1,000 kr and 3,000 kr in the bank.
- Ranks from total stars: Apprentice, Builder, Site Boss, Architect, Master Architect.

### Local style (worth 50 kr at the sale)

Oslo: timber walls. Lofoten: a steep roof (3 m or more) so snow slides off. Chennai: light-coloured walls, which stay cooler in the sun. Level 2 places get their own.

## Look: more real than the earlier games

- **No cartoon blobs.** People have real proportions (adults taller than kids), work clothes, high-vis vests and hard hats, and move like workers: carrying, laying, hammering, rolling paint.
- **Real materials.** Brick is drawn brick by brick in a proper overlapping bond with mortar joints and small colour differences. Wood has grain, concrete is speckled, roof tiles overlap, glass reflects the sky.
- **Depth and light.** The house is drawn with a side wall and roof plane going back (2.5D), a sun direction, shadows under the eaves and on the ground. Scaffolding, a cement mixer, pallets and a site fence make it a building site.
- **A real blueprint.** Blue paper, white ruled lines, metre grid, dimension arrows, a title block with the architect's name, an APPROVED stamp.
- **Grown-up interface.** Dark slate panels, safety-yellow accents, a clean technical typeface (Barlow), drawn icons for materials instead of emoji. Buttons stay big (at least 48 px) and every button has a word and a picture.
- Everything is still drawn in code (no image files), like the other games.

## Screen and device rules

- Works in portrait and landscape on iPhone, Galaxy S26, Galaxy Tab and MacBook. The scene always fills the space left between the top bar and the tray.
- Tray of draggable things at the bottom (on a short landscape phone it moves to the right side).
- Subtitle bar always shows the current instruction, with a 🔊 button to hear it again.
- Pointer events for mouse and touch. No hover-only controls, no pinch or scroll needed, no text entry.
- Keyboard on the laptop: arrows to walk the street, Enter for the main button.

## Tech

- `architect-blah-blah/`, Vite, plain JavaScript, Canvas 2D for scenes, HTML for panels. Built into `dist/architect-blah-blah/` by the existing GitHub Pages deploy.
- Voice: the browser's speech synthesis (as in Math Quest). Sounds: Web Audio synth (hammer, trowel, saw, pour, till, chime).
- Save: `localStorage`, including the house in progress.

## Out of scope for version 1

Norwegian text and voice, shared leaderboard, free-form house shapes beyond one main block (L-shapes, garages), gardens. Easy to add after Maya has played.

## Independent review

The plan above was checked by a separate reviewer acting as a children's game designer, before any game code was written. Its verdict on the first draft: correct building order and good high points (blueprint stamp, roof on, lights, dollhouse, sale), but about 20 to 25 minutes long, shops that drag, a quiz that tests before it teaches, drag targets too small on a phone, and money numbers that did not add up. What changed because of it:

| Review finding | Change |
|---|---|
| Too long before the first brick and overall | Fewer, bigger pieces per job (6 to 8 drags), helpers finish the rest, second shop trip became a quick phone order, quiz cut to 5, progress strip. Two floors stay available from the start because moving things between floors is Maya's own idea. |
| Blueprint: six strokes hid three real decisions | Three strokes; the mirrored lines draw themselves; snap point shown above the finger; dotted room dividers. |
| Slots too small on a phone | Big chunks, drop-near-is-enough, tap also works, dragged piece floats above the finger. |
| Shops dull; paint and window contradictions | One real shop with one-tap amounts and a live picture of her house; paint is sold plain and coloured on site; window size is set on the blueprint, the shop only picks the style. |
| Money did not add up, per-piece pay rewards not delegating | Per-piece pay dropped, stage payments use Maya's 50 and 100, honest end balance, dearer Level 2 plots. |
| Quiz punished guessing | Five questions, asked after the explanation, wrong picks are free and funny. Stars measure care and helping. |
| One verb for every job | Three: drag, rub, connect. |
| Four picks from 32 faces | Full grid once; owner and helpers are picked from cards. |
| Education gaps | Stairs in two-floor houses, lintels built with the wall, wall colour as an outside finish, frame-and-boards versus courses-and-mortar, day-and-night concrete drying, local style defined. |
| Replay thin | Sold houses can be reopened and rearranged; explanations are shorter the second time. |
| Scope too wide | Houses sit on a 2 m grid (3 to 6 sections wide, 1 or 2 floors). Three places first, three more for Level 2. Workers have three loops (carry, work, ask). The side wall and roof plane are kept because they are what makes the house look real. |
| Voice and touch | Nothing waits for the voice to finish; subtitles are short; double-tapping the door gives a knock and "Knock again!"; no page scroll or zoom gestures. |

Not taken: locking house 1 to one floor, and replacing the shop with an automatic kit. Dad asked for real shopping and Maya asked for floors.

## 8-year-old checklist

Tested with a script that plays a whole house the way a child would: real taps, drags and finger strokes sent through the browser's touch input (mouse on the laptop size), from a clean save to the sold house. It was run in Chromium on the production build at each screen size below, and the screenshots of every step were read by eye.

| Screen | Size (CSS px) | Input | Houses played | Result |
|---|---|---|---|---|
| iPhone, upright | 390 x 844 | touch | Oslo timber 2 floors, Chennai brick 2 floors | sold, no errors |
| iPhone, sideways | 844 x 390 and 844 x 340 (with Safari's bars) | touch | Chennai brick 1 floor, Lofoten timber 2 floors, Oslo timber 1 floor | sold, no errors |
| Galaxy S26, upright | 412 x 915 | touch | Lofoten brick 2 floors, Lofoten timber 1 floor | sold, no errors |
| Galaxy S26, sideways | 915 x 412 | touch | Oslo brick 1 and 2 floors, Oslo timber 2 floors | sold, no errors |
| Galaxy Tab, upright | 800 x 1280 | touch | Chennai timber 1 floor, Chennai brick 2 floors, Lofoten timber 2 floors | sold, no errors |
| Galaxy Tab, sideways | 1280 x 800 | touch | Lofoten timber 2 floors, Chennai brick 1 floor, Chennai timber 2 floors | sold, no errors |
| MacBook | 1440 x 900 | mouse | Oslo timber 2 floors, Lofoten brick 2 floors, Oslo brick 1 floor | sold, no errors |

One house took the script 3 min 45 s to 5 min with no thinking time, which fits 10 to 20 minutes for a child who reads, listens and chooses.

| Check | How it was checked | Result |
|---|---|---|
| Every step can be finished with a finger | Full touch playthroughs above | Yes, on every size |
| Nothing she must press is hidden, covered or off the screen | The script records any control it has to press that is not visible and tappable where it stands | None left |
| Buttons are finger-sized | The script records any pressed control under 40 px | None left (colour dots were 34 px, now 42) |
| Closing the game loses nothing | Page reloaded at 11 points (every screen change and in the middle of three jobs) | Money, stars, step and job were the same every time |
| Money cannot be earned twice by reloading | Same reload run | The step is saved in the same moment the money moves |
| Text can be read on a phone | Screenshots at 390 px wide | Subtitles 18 px, room names at least 11 px, nothing cut off |
| No sound needed | Voice is always doubled by the subtitle bar | Yes |

Found by this testing and fixed:

- A dragged piece could stay stuck on the screen if a helper finished the job while it was in the air.
- The pipes-and-wires job and the painting job could not finish in some orders.
- The deposit could be paid twice by reloading on the approved plan.
- On a phone held sideways: the sale receipt, the furniture list, the inside-kit order and the owner's wishes did not fit without scrolling; the rooms were small (the inside views now zoom in on the rooms); the blueprint was small (it now closes in on the house once the walls are drawn).
- On a phone held upright: the furniture colour pop-up and a helper's speech bubble could run off the edge, and half the furniture tick list was hidden.

Not tested: real Safari on a real iPhone and real Samsung Internet, because only Chromium was available to the test. The game uses nothing those browsers lack (plain canvas, pointer events, Web Audio, speech synthesis), but the first play on the real devices is the real test, mostly for the voice and for how the dragging feels.

Known limits: English only. Level 2 opens after the first house is sold, not after every grey plot is built on. On a phone held sideways the blueprint is still small; upright is the better way to hold a phone for this game.

