# Book Blah-Blah

Comic books and drawing books for Maya (8). Everything starts as black line art, like a colouring book, and she colours it in herself.

Play: https://pradeep-sankaran-07.github.io/archery-maya/book-blah-blah/

## The two books

- **Comic book (purple).** Four short choices first: what kind of story (and where), who is in it, how long (4, 8 or 15 pages) and the title. Then on every page:
  1. **What happens now?** She picks one of three story cards, or says or types her own idea. Her own words become the page title and the story line, and the starting picture is built from them: "Maya rides the night bus in London" gives a night street with a double-decker bus, a phone box, the moon and Maya. Tapping the page title lets her hear it, change the words or pick a new idea.
  2. **Scene.** "Set the scene for me" makes a starting picture, or she builds it from the library. Things can be moved, made bigger or smaller, flipped, turned and layered. People get a pose, a face and an outfit.
  3. **Colour.** The smart crayon keeps colour inside the part she started on and behind anything standing in front. When a part is about 70% coloured in one colour, it fills in neatly. People keep their colours on every page of the book.
  4. **Words.** She taps **Talk** (also in the Scene step) and picks who is talking, or taps a person, then picks one of three lines written for that page, makes her own with word tiles, or records her own voice. There are also thought bubbles, shouts, caption boxes and sound words.
  5. **Page done.** One friendly suggestion, then the page is inked, given stars, and turns.

  Big arrows at the sides of the page go back and forward through the pages, and the page button opens every page at once (with Rename the book, Read and Save as PDF).

  At the end she makes the cover and presses Publish. The book gets reviews from the family and can be read aloud, sent or printed. "Part 2" starts a sequel with the same coloured cast.
- **Drawing book (blue).** 100 pages, no story. The same library and crayons, with a pencil, a ruler that snaps straight, and an idea button.

## Ready-made book: Maya in the Pride Lands

The game comes with one finished comic, **Maya in the Pride Lands** (Maya's own story): walking home from Mellon-nes skole in the dark with Celine, a cave, Timon and Pumbaa who think she is a monkey in clothes, Simba and his "who man", Kiara and Kion, the TV on the wall, Rafiki, and Mommy calling her telefonklokka. It has 17 pages, each with one or two big pictures and large lettering so it reads well on a tablet or a phone, plus a cover and The End. Speech bubbles are placed automatically so they never cover a face or a character. Everything is black and white so it can be coloured in (open it, then tap Change on any page).

It is added once to every player's shelf, next to their own books; it never changes or replaces them. If it is deleted it does not come back by itself; the grown-up corner has a button to add it again. It is written in the player's language (English or Norwegian) when it is added. The story is data in `src/data/readymade.js`, built from the game's own backdrops, people, things and bubbles, so more ready-made books can be added the same way.

The Lion King characters (Simba, Nala, Kiara, Kion, Timon, Pumbaa and Rafiki) are in the library too, in their own group on the People shelf, with the six faces and name tags. New things and backdrops for the story: a cave, a phone watch (telefonklokke), a lizard, inside a cave, and Pride Rock.

## Reading in full screen

In the reader, **Full screen** shows only the pages, for reading yourself (nothing is read out). On a tablet held sideways two pages sit side by side; on a phone held sideways it shows one picture at a time, as big as the screen. Tap the right side to go forward and the left side to go back (or swipe, or use the arrows); the × in the corner goes back to the normal reader. Where the browser allows it, the device's own full screen is used too.

## English and Norwegian

The first page has a small **English / Norsk** switch (also on the "Who are you?" screen). It is not a step, and it is remembered. In Norwegian, everything on screen is in Norwegian, the voice speaks Norwegian (where the device has a Norwegian voice), voice input listens for Norwegian, and story cards, speech lines, captions, sound words and word tiles go onto her pages in Norwegian. Her own ideas work in Norwegian too: "Maya og Lily går på biblioteket" builds the library page. Search finds things by their Norwegian names ("eik", "juletre", "tryllestav"). A book keeps the language it was written in.

The translations live in `src/i18n/nb.js`, keyed by the English text, so a word can be changed there. `src/i18n/index.js` swaps the text as screens appear.

## The library

About 206 things, 29 backdrops, all 32 family members (from `src/config.js`) in 6 poses and 6 faces, extras (including Santa, an elf, a nisse and an old wizard), and 15 outfits. There is a Christmas shelf with a Christmas tree, Santa, reindeer, a sleigh, presents, a snowman, stockings, a fireplace and more. There is a Magic school shelf for Harry Potter fans: a wizard castle and great hall, wands, broomsticks, an owl and owl post letter, a cauldron, potions, a spell book, a wizard hat, floating candles, a crystal ball, a dragon, a golden ball with wings, a school trunk and a red steam express, plus a wizard robe outfit for anyone in the family. The key Harry Potter characters are there with name tags, as Maya's dad asked for this family game: Harry, Hermione, Ron, Ginny, Neville, Luna, Draco, Dumbledore, McGonagall, Snape, Hagrid (extra tall), Voldemort and Dobby, plus Hedwig. Their usual colours glow in the crayon box. Saying "Maya meets Harry and Dobby" puts them at the wizard school. Worlds are bucketed:

- film worlds from Math Quest (`math-quest/src/themes.js`);
- game worlds from Archery Maya, Football Blah-Blah and Architect Blah-Blah;
- places from Architect Blah-Blah (`architect-blah-blah/src/data.js`);
- everyday places.

The search forgives spelling and knows some Norwegian. Book and film characters are not drawn: the search offers their world and a look-alike outfit instead.

Each family member has a look (hair and one feature) in `LOOKS` in `src/art/people.js`, so they can be told apart without colour. Change any line there.

## Rewards

Stars per page, about 30 stickers (which can be stuck on pages and covers), 11 trophies, and unlocks: glitter, neon, gold and rainbow crayons, squared and old-map paper, and two outfits. Stickers she earns wait in a queue and are handed out a few at a time (one on each of her first pages, then every third page, and one for each published book), so they stay special.

## Sharing and printing

Any book, comic or drawing, can be saved as a PDF (A4, one page per sheet): from the reader, from the page list in the editor, or from the grown-up corner. On phones and tablets it opens the share menu; on a laptop it downloads.

## Saving

Everything is saved in the browser (IndexedDB) a moment after each change, and the game opens on the last book and page. The grown-up corner (hold the gear for 2 seconds) can delete books, back up everything to a file, and move a book to another device. On iPhone and iPad, add the game to the Home Screen first: Safari can clear a website's data after a week without a visit.

Updates never touch saved books: the database name and layout stay the same, and any new fields are optional. Before an update ships, a test makes books on the live version and opens them with the new one in the same browser.

## Run it

From the repository root:

```
npm install
npm run dev:book   # http://localhost:5178
npm run build      # builds every game into dist/
```

## Code map

```
src/main.js            start-up
src/app.js             screen router, gesture blocking, tap rescue
src/db.js              IndexedDB: state, books, pages, recordings
src/audio.js           sound effects, voices, recording, speech to text
src/ui.js              top bar, subtitles and help, pop-ups, confetti
src/art/lineart.js     line-art engine: parts, crayon textures, drawing, hit tests
src/art/people.js      the family as line art: poses, faces, hair, outfits
src/art/things.js      the library of things
src/art/scenes.js      backdrops that fit any panel
src/data/library.js    shelves, worlds and search
src/data/stories.js    story types, cards, lines, twists, titles
src/data/words.js      turns her own idea into a picture (place, people, things)
src/data/rewards.js    stickers, trophies, unlocks
src/editor/page.js     page model, panels, rendering, free colouring regions
src/editor/colour.js   the smart crayon
src/editor/bubbles.js  speech bubbles, captions, sound words
src/screens/           desk, setup, editor, reader, stickers, grown-up corner
dev/                   galleries of the art (not part of the build)
PLAN.md                the plan, the independent review, the test checklist
```

Each editor page has a `probe()` (on `window.__ed`) that reports where things are on screen, so an automated test can play a whole book with real touch input.
