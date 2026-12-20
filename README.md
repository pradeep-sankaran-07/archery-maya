# 🏹 Archery Maya

A 2D adventure game for kids. Pick a hero, choose your bow and arrow, then run through four levels: target archery, grocery store math, moving-target archery, and a Mario-style platformer that takes you from land into the sea and back to a victory flag.

## ▶ Play now

**[https://pradeep-sankaran-07.github.io/archery-maya/](https://pradeep-sankaran-07.github.io/archery-maya/)**

## ⚽ Also here: Football Blah-Blah

A 3D football game designed by Maya (8): pick yourself from the same friends and family, choose the Aladdin or Circus world, score goals (or be the goalie), ride a magic carpet, win a trophy (sometimes there's a diaper inside), then shop for prizes.

**[https://pradeep-sankaran-07.github.io/archery-maya/football-blah-blah/](https://pradeep-sankaran-07.github.io/archery-maya/football-blah-blah/)**

Source and design notes: [`football-blah-blah/`](football-blah-blah/).

## ⭐ Also here: Math Quest

Story math for an 8-year-old: times tables and two-step word problems from the Lion King, Mufasa, The Greatest Showman, Aladdin, The Mighty Ducks, School of Rock, and Maya's own friends. Hints with pictures, stars, stickers and badges.

**[https://pradeep-sankaran-07.github.io/archery-maya/math-quest/](https://pradeep-sankaran-07.github.io/archery-maya/math-quest/)**

Source and question bank: [`math-quest/`](math-quest/).

## 🏠 Also here: Architect Blah-Blah

A house-building game designed with Maya (8): pick a place in the world, find a plot and mark it, draw the blueprint, buy the materials, build the house in the right order with two helpers (foundation, walls, roof, windows, pipes and wires, insulation, paint, floors), furnish it and hand the keys to the owner. Voice and subtitles guide every step.

**[https://pradeep-sankaran-07.github.io/archery-maya/architect-blah-blah/](https://pradeep-sankaran-07.github.io/archery-maya/architect-blah-blah/)**

Source and design notes: [`architect-blah-blah/`](architect-blah-blah/).

## 📚 Also here: Book Blah-Blah

Make real-looking books, designed with Maya (8). The purple **comic book** tells a story: pick what kind of story and who is in it, then on every page choose what happens, build the picture from black line art (the whole family, worlds from all the other games, Christmas and Magic school shelves, Harry Potter and Lion King characters, about 209 things to search for), colour it with crayons that help keep it neat, and add speech bubbles. Publish it, hear it read aloud, or save it as a PDF to send or print. The blue **drawing book** has 100 pages to draw anything, with a pencil, a ruler and the same library.

It plays in English or Norwegian: there is an **English / Norsk** switch on the first page. It comes with a ready-made comic, **Maya in the Pride Lands**, to read and colour in.

**[https://pradeep-sankaran-07.github.io/archery-maya/book-blah-blah/](https://pradeep-sankaran-07.github.io/archery-maya/book-blah-blah/)**

Source and design notes: [`book-blah-blah/`](book-blah-blah/).

## Controls

- `←` / `→` &nbsp; walk
- `↑` &nbsp; jump (or aim up / swim up)
- `↓` &nbsp; aim down / swim down
- `Space` &nbsp; shoot your arrow
- `Enter` &nbsp; pick an answer / shoot
- `M` &nbsp; mute / unmute

Works in any browser. Touch controls auto-appear on iPad.

## Cast (17 characters)

**Kids:** Maya, Alya, Lily, Amarah, Live, Aisha, Isma, Tejas
**Grown-ups:** Pradeep, Karen
**Grandparents:** Thatha, Paati, Lolo, Lola
**Aunty & Uncle:** Ninang, DK
**Pet:** Benji (a dog who lunges instead of shooting!)

## How it plays

1. **Choose your hero** and **pick a bow** (4 shapes × 3 arrow colors)
2. **Archery Range** — Hit bullseyes to earn money. Bullseye = $5.
3. **Grocery Store** — 6 random math problems from a pool of 30+ templates. Different every play, scaled for a 2nd-grader (2-digit addition, repeated addition, change-making, "can you afford it" using your live money).
4. **Moving Targets** — Same archery, harder, more money per hit.
5. **Adventure!** — Mario-style platformer:
   - **Land:** Jump over snakes 🐍, shoot tigers 🐅, collect coins
   - **Pipe down to underwater:** Shoot sharks 🦈 and fish 🐟, swim around jellyfish (they can't be shot — dodge!)
   - **Pipe back up:** Reach the flag and hoist it for victory 🎉

Three hearts. Death respawns you at the last checkpoint with full hearts — never boots to title.

## Run locally

```
npm install
npm run dev    # http://localhost:5174
npm run build  # production build into dist/ (all five games)
npm run dev:football  # Football Blah-Blah on http://localhost:5175
npm run dev:math      # Math Quest on http://localhost:5176
npm run dev:architect # Architect Blah-Blah on http://localhost:5177
npm run dev:book      # Book Blah-Blah on http://localhost:5178
```

## Tech

Vite + Phaser 3, vanilla JS. All sprites are drawn procedurally (no external image files). All sound effects synthesized via Web Audio. Progress saved to `localStorage`.

Made with love for a brave 7-year-old. 💖
