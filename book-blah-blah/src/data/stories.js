// Story types and the "What happens now?" cards. Each card can set the scene
// (backdrop, who stands where, a thing or two), a narration line, and three
// suggested lines for each person. {hero}, {friend}, {pet} and {place} are
// filled in with Maya's choices.
//
// Scene: { bg, p: [[role, pose, face, x, flip]], t: [[thing, x, size]] }
// bg '@' means the backdrop of the world she picked; thing '@' a world thing.

const L = (hero, friend, pet) => ({ hero, friend, pet });

export const STORIES = [
  {
    id: 'lostpet', name: 'The Lost Pet', emoji: '🐶', blurb: '{pet} runs off. Can they find {pet}?',
    worlds: ['e-park', 'e-forest', 'e-city', 'f-friends', 'e-beach'],
    titles: ['{pet} Is Missing!', 'Where Is {pet}?', '{hero} and the Lost Dog'],
    cards: {
      start: [
        { text: '{hero} takes {pet} for a walk', narr: 'One sunny day, {hero} took {pet} for a walk.', scene: { bg: '@', p: [['hero', 'stand', 'happy', 0.38], ['pet', 'stand', 'happy', 0.66]], t: [['tree-oak', 0.1, 0.9]] }, lines: L(['Come on, {pet}!', 'What a lovely day!', 'Let\'s go to the park!'], ['Wait for me!', 'Can I come too?', 'I love walks!'], ['Woof woof!', 'Woof! Walkies!', 'Sniff sniff...']) },
        { text: '{hero} and {friend} play ball with {pet}', narr: '{hero} and {friend} were playing ball with {pet}.', scene: { bg: '@', p: [['hero', 'cheer', 'laugh', 0.25], ['friend', 'wave', 'happy', 0.55], ['pet', 'run', 'happy', 0.8]], t: [['football', 0.66, 0.8]] }, lines: L(['Catch it, {pet}!', 'Throw it to me!', 'This is fun!'], ['My turn!', 'Good dog!', 'Over here!'], ['Woof!', 'Ball! Ball!', 'Woof woof woof!']) },
        { text: '{pet} wakes up with a big stretch', narr: 'It was morning, and {pet} was ready for an adventure.', scene: { bg: 'bedroom', p: [['pet', 'stand', 'happy', 0.6], ['hero', 'wave', 'happy', 0.3]], t: [['bed', 0.75, 0.8]] }, lines: L(['Good morning, {pet}!', 'Did you sleep well?', 'Time for breakfast!'], ['Hello, {pet}!', 'What a sleepy dog!', 'Let\'s play!'], ['Woof?', 'Yawn... woof!', 'Breakfast?']) },
      ],
      problem: [
        { text: '{pet} runs off after a cat!', narr: 'Suddenly {pet} saw a cat and ran away!', scene: { bg: '@', p: [['pet', 'run', 'surprised', 0.62], ['hero', 'point', 'scared', 0.22]], t: [['cat', 0.88, 1]] }, lines: L(['{pet}! Come back!', 'Oh no! Stop!', 'Where are you going?'], ['He is so fast!', 'Quick, follow him!', 'Oh no!'], ['Woof woof!', 'A cat!', 'Chase!']), ask: 'hero' },
        { text: 'The lead breaks and {pet} is gone', narr: 'Snap! The lead broke, and {pet} was gone.', scene: { bg: '@', p: [['hero', 'stand', 'sad', 0.4], ['friend', 'stand', 'surprised', 0.65]], t: [['bush', 0.85, 1]] }, lines: L(['Where is {pet}?', 'Oh no, the lead broke!', 'I can\'t see {pet}!'], ['Don\'t worry, we will find him!', 'Which way did he go?', 'Oh dear!'], ['Woof?', 'Woof woof!', 'Hee hee!']), ask: 'hero' },
        { text: '{pet} hides and nobody can find him', narr: 'When they looked around, {pet} was nowhere to be seen.', scene: { bg: '@', p: [['hero', 'stand', 'sad', 0.3], ['friend', 'point', 'surprised', 0.6]], t: [['tree-pine', 0.86, 1]] }, lines: L(['Have you seen {pet}?', '{pet}, where are you?', 'I miss {pet}!'], ['Let\'s look everywhere!', 'Maybe behind that tree?', 'We\'ll find him!'], ['...', 'Hee hee!', 'Woof?']), ask: 'hero' },
      ],
      try: [
        { text: 'They look behind the trees', narr: 'They looked behind every tree in the forest.', scene: { bg: 'forest', p: [['hero', 'point', 'surprised', 0.35], ['friend', 'run', 'happy', 0.65]], t: [['tree-pine', 0.12, 1], ['mushroom', 0.85, 0.8]] }, lines: L(['Is he here?', 'Look, paw prints!', '{pet}!'], ['Not here!', 'Let\'s try over there!', 'I hear something!'], ['Woof!', 'Woof woof!', 'Over here!']), ask: 'hero' },
        { text: 'They ask Paati if she saw {pet}', narr: 'They asked Paati if she had seen {pet}.', scene: { bg: 'street', p: [['hero', 'stand', 'sad', 0.3], ['paati', 'point', 'happy', 0.65]] }, lines: L(['Paati, have you seen {pet}?', 'We lost our dog!', 'Can you help us?'], ['He is brown and fluffy!', 'Please help!', 'Did he go this way?'], ['Woof!', 'Woof woof!', '...']), ask: 'hero' },
        { text: 'They make posters', narr: 'They made big LOST DOG posters.', scene: { bg: 'bedroom', p: [['hero', 'sit', 'happy', 0.3], ['friend', 'stand', 'happy', 0.7]], t: [['table', 0.5, 1], ['pencil', 0.5, 0.6]] }, lines: L(['LOST DOG! Have you seen him?', 'I will draw {pet}!', 'This will help!'], ['Great idea!', 'Let\'s put them everywhere!', 'Make it big!'], ['Woof!', 'Woof woof!', '...']) },
      ],
      big: [
        { text: 'They hear a bark from far away', narr: 'Then they heard a bark. WOOF!', scene: { bg: '@', p: [['hero', 'stand', 'surprised', 0.3], ['friend', 'point', 'surprised', 0.6]] }, lines: L(['Did you hear that?', 'That\'s {pet}!', 'This way!'], ['Listen!', 'It came from over there!', 'Run!'], ['WOOF!', 'WOOF WOOF!', 'Here I am!']), ask: 'hero' },
        { text: '{pet} is stuck up a hill', narr: '{pet} was stuck at the top of a hill!', scene: { bg: 'mountains', p: [['pet', 'sit', 'scared', 0.7], ['hero', 'point', 'surprised', 0.25]], t: [['rock', 0.7, 1.4]] }, lines: L(['Don\'t worry, {pet}!', 'I\'m coming!', 'Hold on!'], ['Be careful!', 'We can do it!', 'Climb slowly!'], ['Help! Woof!', 'Woof woof!', 'Help!']) },
      ],
      end: [
        { text: '{pet} comes running home', narr: 'And there was {pet}, running home for dinner!', scene: { bg: '@', p: [['hero', 'cheer', 'laugh', 0.35], ['pet', 'run', 'happy', 0.65]], t: [['house-wood', 0.86, 0.8]] }, lines: L(['{pet}! You\'re back!', 'I missed you so much!', 'Never run away again!'], ['Hooray!', 'He came home!', 'What a good dog!'], ['Woof woof!', 'Dinner?', 'Woof!']) },
        { text: 'Everyone has a big hug', narr: 'Everyone had a big, happy hug.', scene: { bg: '@', p: [['hero', 'cheer', 'laugh', 0.3], ['friend', 'cheer', 'happy', 0.55], ['pet', 'sit', 'happy', 0.8]], t: [['rainbow', 0.5, 0.9]] }, lines: L(['Best day ever!', 'We found you!', 'I love you, {pet}!'], ['Hooray!', 'We did it!', 'Yay!'], ['Woof!', 'Lick lick!', 'Woof woof!']) },
      ],
    },
  },
  {
    id: 'treasure', name: 'Treasure Hunt', emoji: '🗺️', blurb: 'A secret map leads to hidden treasure.',
    worlds: ['f-aladdin', 'g-water', 'g-castle', 'e-beach', 'f-lionking'],
    titles: ['The Secret Treasure', '{hero} and the Magic Map', 'Treasure Hunters!'],
    cards: {
      start: [
        { text: '{hero} finds an old map', narr: 'One day, {hero} found an old map with a big red X.', scene: { bg: '@', p: [['hero', 'stand', 'surprised', 0.4]], t: [['map', 0.62, 1], ['coin-chest', 0.88, 0.5]] }, lines: L(['A treasure map!', 'What does the X mean?', 'Look at this!'], ['Wow! Let\'s go!', 'X marks the spot!', 'Treasure!'], ['Woof!', 'Woof woof!', 'Sniff!']), ask: 'hero' },
        { text: '{friend} shows {hero} a secret key', narr: '{friend} had a secret golden key.', scene: { bg: '@', p: [['friend', 'point', 'happy', 0.3], ['hero', 'stand', 'surprised', 0.65]], t: [['key', 0.5, 0.8]] }, lines: L(['What does it open?', 'Where did you find it?', 'It\'s so shiny!'], ['It opens a treasure chest!', 'Shh! It\'s a secret!', 'Let\'s find out!'], ['Woof?', 'Woof!', 'Shiny!']), ask: 'hero' },
      ],
      problem: [
        { text: 'The map blows away in the wind!', narr: 'WHOOSH! The wind blew the map away!', scene: { bg: '@', p: [['hero', 'run', 'scared', 0.3], ['friend', 'point', 'surprised', 0.6]], t: [['map', 0.85, 0.7], ['cloud', 0.6, 0.9]] }, lines: L(['Catch it!', 'Oh no, the map!', 'Come back, map!'], ['Run!', 'It\'s flying away!', 'Quick!'], ['Woof!', 'I\'ll get it!', 'Woof woof!']) },
        { text: 'A big river is in the way', narr: 'But a big river was in the way.', scene: { bg: 'jungle', p: [['hero', 'stand', 'sad', 0.25], ['friend', 'point', 'surprised', 0.55]] }, lines: L(['How do we get across?', 'It\'s too deep!', 'Hmm...'], ['Let\'s find a bridge!', 'We need a boat!', 'I have an idea!']), ask: 'hero' },
      ],
      try: [
        { text: 'They follow the footprints', narr: 'They followed the footprints across the sand.', scene: { bg: 'desert', p: [['hero', 'point', 'happy', 0.3], ['friend', 'run', 'happy', 0.6]], t: [['camel', 0.85, 0.7]] }, lines: L(['This way!', 'Look, footprints!', 'We are close!'], ['Follow me!', 'Are we nearly there?', 'I see something!'], ['Woof!', 'Sniff sniff!', 'This way!']), ask: 'friend' },
        { text: 'They ask a wise old friend', narr: 'They asked Thatha, who knew every secret path.', scene: { bg: '@', p: [['thatha', 'point', 'happy', 0.65], ['hero', 'stand', 'happy', 0.3]] }, lines: L(['Thatha, where is the treasure?', 'Can you help us?', 'Do you know this map?'], ['Please tell us!', 'Is it far?', 'Wow!'], ['Woof!', 'Woof woof!', '...']), ask: 'hero' },
        { text: 'They swim down to look under the water', narr: 'They dived down under the water.', scene: { bg: 'underwater', p: [['hero', 'run', 'surprised', 0.35], ['friend', 'run', 'happy', 0.65]], t: [['fish', 0.15, 0.8], ['octopus', 0.85, 0.8]] }, lines: L(['Blub blub!', 'Look, a fish!', 'Is it down here?'], ['Over there!', 'Hello, octopus!', 'Swim faster!'], ['Blub!', 'Woof blub!', '...']) },
      ],
      big: [
        { text: 'They find the treasure chest!', narr: 'And there it was: the treasure chest!', scene: { bg: '@', p: [['hero', 'cheer', 'surprised', 0.3], ['friend', 'cheer', 'laugh', 0.7]], t: [['coin-chest', 0.5, 1.1]] }, lines: L(['We found it!', 'TREASURE!', 'Let\'s open it!'], ['WOW!', 'It\'s full of gold!', 'Hooray!'], ['Woof!', 'Woof woof!', 'Gold!']) },
      ],
      end: [
        { text: 'They share the treasure with everyone', narr: 'They shared the treasure with all their friends.', scene: { bg: 'park', p: [['hero', 'cheer', 'laugh', 0.3], ['friend', 'wave', 'happy', 0.55], ['pet', 'sit', 'happy', 0.8]], t: [['coin-chest', 0.5, 0.7]] }, lines: L(['Gold for everyone!', 'The best treasure is friends!', 'What an adventure!'], ['Thank you!', 'Let\'s do it again!', 'Hooray!'], ['Woof!', 'Woof woof!', 'Bone?']) },
      ],
    },
  },
  {
    id: 'match', name: 'The Big Match', emoji: '⚽', blurb: 'The team has one big game to win.',
    worlds: ['g-stadium', 'f-ducks', 'g-agrabah-cup', 'g-circus-cup'],
    titles: ['The Big Match', '{hero} Scores!', 'Champions!'],
    cards: {
      start: [
        { text: 'The team gets ready for the big match', narr: 'Today was the day of the big match.', scene: { bg: '@', p: [['hero', 'stand', 'happy', 0.3], ['friend', 'wave', 'happy', 0.6]], t: [['football', 0.45, 0.7]], outfit: 'football' }, lines: L(['I\'m ready!', 'Let\'s win today!', 'Go team!'], ['We can do it!', 'I\'m a bit nervous!', 'Let\'s go!'], ['Woof!', 'Go team!', 'Woof woof!']) },
        { text: 'The coach gives a talk', narr: 'The coach said: work hard and have fun!', scene: { bg: '@', p: [['x-coach', 'point', 'happy', 0.7], ['hero', 'stand', 'happy', 0.3]], outfit: 'football' }, lines: L(['Yes, coach!', 'We will try our best!', 'Let\'s go!'], ['Teamwork!', 'We can win!', 'Yes!'], ['Woof!', 'Woof woof!', '...']) },
      ],
      problem: [
        { text: 'The other team scores a goal', narr: 'Oh no! The other team scored a goal.', scene: { bg: '@', p: [['hero', 'stand', 'sad', 0.3], ['friend', 'stand', 'angry', 0.6]], t: [['goal', 0.85, 0.7]], outfit: 'football' }, lines: L(['Oh no!', 'We have to try harder!', 'Don\'t give up!'], ['That was close!', 'Come on, team!', 'Grrr!'], ['Woof...', 'Oh no!', 'Woof!']) },
        { text: '{hero} falls over in the mud', narr: 'SPLAT! {hero} slipped in the mud.', scene: { bg: '@', p: [['hero', 'sit', 'surprised', 0.4], ['friend', 'point', 'laugh', 0.7]], outfit: 'football' }, lines: L(['Oops!', 'I\'m all muddy!', 'Help me up!'], ['Are you okay?', 'Ha ha! You\'re brown!', 'Get up!'], ['Woof!', 'Ha ha woof!', '...']), ask: 'friend' },
      ],
      try: [
        { text: 'They practise passing', narr: 'They passed the ball from player to player.', scene: { bg: '@', p: [['hero', 'run', 'happy', 0.3], ['friend', 'run', 'happy', 0.7]], t: [['football', 0.5, 0.7]], outfit: 'football' }, lines: L(['To you!', 'Nice pass!', 'Over here!'], ['Got it!', 'Back to you!', 'Run!'], ['Woof!', 'Ball!', 'Woof woof!']) },
        { text: 'The crowd cheers them on', narr: 'The whole family cheered from the stands.', scene: { bg: '@', p: [['paati', 'cheer', 'laugh', 0.3], ['pradeep', 'cheer', 'happy', 0.65]], t: [['crowd', 0.5, 0.8]] }, lines: L(['Go, go, go!', 'You can do it!', 'Hooray!'], ['Come on!', 'Score a goal!', 'Yay!'], ['Woof!', 'Woof woof!', 'Go!']) },
      ],
      big: [
        { text: '{hero} kicks the ball... GOAL!', narr: '{hero} kicked the ball as hard as possible. GOAL!', scene: { bg: '@', p: [['hero', 'run', 'happy', 0.35]], t: [['goal', 0.78, 0.8], ['football', 0.66, 0.6]], outfit: 'football' }, lines: L(['GOAL!', 'I did it!', 'YES!'], ['What a goal!', 'Amazing!', 'GOOOAL!'], ['WOOF!', 'Woof woof!', 'Yay!']) },
      ],
      end: [
        { text: 'They lift the trophy', narr: 'They won the cup! Everybody cheered.', scene: { bg: '@', p: [['hero', 'cheer', 'laugh', 0.35], ['friend', 'cheer', 'laugh', 0.65]], t: [['trophy', 0.5, 0.9]], outfit: 'football' }, lines: L(['We are the champions!', 'Best team ever!', 'Hooray!'], ['We won!', 'Teamwork!', 'Yay!'], ['Woof!', 'Woof woof!', 'Champions!']) },
      ],
    },
  },
  {
    id: 'show', name: 'Show Time', emoji: '🎪', blurb: 'Putting on the greatest show (or a rock concert!).',
    worlds: ['f-showman', 'f-rock', 'f2-showman', 'f2-rock'],
    titles: ['The Greatest Show', '{hero} the Star', 'Show Time!'],
    cards: {
      start: [
        { text: '{hero} wants to put on a show', narr: '{hero} had a big idea: let\'s put on a show!', scene: { bg: '@', p: [['hero', 'cheer', 'happy', 0.35], ['friend', 'stand', 'surprised', 0.65]] }, lines: L(['Let\'s put on a show!', 'It will be amazing!', 'Who wants to join?'], ['Me! Me!', 'What a great idea!', 'Can I sing?'], ['Woof!', 'Me too!', 'Woof woof!']), ask: 'hero' },
        { text: 'They make costumes', narr: 'They made shiny costumes and hats.', scene: { bg: 'bedroom', p: [['hero', 'stand', 'happy', 0.3], ['friend', 'point', 'laugh', 0.65]], outfit: 'ringmaster' }, lines: L(['How do I look?', 'I love my hat!', 'Ta-da!'], ['You look great!', 'So fancy!', 'My turn!'], ['Woof!', 'Woof woof!', 'Fancy!']), ask: 'hero' },
      ],
      problem: [
        { text: 'The lights go out!', narr: 'Just before the show... the lights went out!', scene: { bg: 'night', p: [['hero', 'stand', 'scared', 0.35], ['friend', 'stand', 'surprised', 0.65]] }, lines: L(['It\'s so dark!', 'Who turned off the lights?', 'Help!'], ['I can\'t see!', 'Don\'t panic!', 'Find a torch!'], ['Woof?', 'Scary!', 'Woof woof!']), ask: 'hero' },
        { text: '{friend} feels shy', narr: '{friend} felt shy and didn\'t want to go on stage.', scene: { bg: '@', p: [['friend', 'stand', 'sad', 0.6], ['hero', 'stand', 'happy', 0.3]] }, lines: L(['You can do it!', 'I\'ll be right next to you!', 'Don\'t worry!'], ['I\'m too shy...', 'What if I forget?', 'Okay... I\'ll try.'], ['Woof!', 'You can do it!', 'Woof woof!']) },
      ],
      try: [
        { text: 'They practise again and again', narr: 'They practised and practised.', scene: { bg: '@', p: [['hero', 'wave', 'happy', 0.3], ['friend', 'cheer', 'happy', 0.65]], t: [['microphone', 0.5, 0.8]] }, lines: L(['One more time!', 'La la la!', 'From the top!'], ['We\'re getting better!', 'This is fun!', 'Again!'], ['Woof!', 'Awoooo!', 'Woof woof!']) },
        { text: 'Benji learns a trick', narr: 'Even Benji learned a trick!', scene: { bg: '@', p: [['pet', 'cheer', 'happy', 0.55], ['hero', 'point', 'laugh', 0.25]], t: [['podium', 0.6, 0.9]] }, lines: L(['Jump, {pet}!', 'Good boy!', 'What a clever dog!'], ['Wow!', 'Ha ha!', 'Amazing!'], ['Woof!', 'Ta-da!', 'Woof woof!']) },
      ],
      big: [
        { text: 'The curtain opens... it\'s show time!', narr: 'The curtain opened, and the show began!', scene: { bg: '@', p: [['hero', 'cheer', 'laugh', 0.35], ['friend', 'wave', 'happy', 0.65]], t: [['spotlight', 0.12, 0.8]] }, lines: L(['Welcome to the show!', 'Ladies and gentlemen!', 'Let\'s go!'], ['Ta-da!', 'Hello everybody!', 'Here we go!'], ['Woof!', 'Show time!', 'Woof woof!']) },
      ],
      end: [
        { text: 'Everyone claps and cheers', narr: 'The crowd clapped and cheered for a long time.', scene: { bg: '@', p: [['hero', 'cheer', 'laugh', 0.3], ['friend', 'cheer', 'laugh', 0.6]], t: [['crowd', 0.5, 0.7]] }, lines: L(['Thank you!', 'We did it!', 'Best show ever!'], ['They loved it!', 'Again! Again!', 'Hooray!'], ['Woof!', 'Woof woof!', 'Bow wow!']) },
      ],
    },
  },
  {
    id: 'birthday', name: 'Birthday Surprise', emoji: '🎂', blurb: 'A secret surprise party for someone special.',
    worlds: ['e-home', 'f-friends', 'e-park'],
    titles: ['The Surprise Party', 'Happy Birthday, {friend}!', 'Shh! It\'s a Surprise!'],
    cards: {
      start: [
        { text: 'It is {friend}\'s birthday soon', narr: 'It was nearly {friend}\'s birthday.', scene: { bg: '@', p: [['hero', 'point', 'happy', 0.3], ['pet', 'sit', 'happy', 0.6]], t: [['present', 0.82, 0.8]] }, lines: L(['Let\'s plan a surprise!', 'Shh! Don\'t tell!', 'What should we do?'], ['Is it my birthday?', 'What are you whispering?', 'Hmm?'], ['Woof!', 'Shh!', 'Woof woof!']), ask: 'hero' },
        { text: '{hero} makes a secret plan', narr: '{hero} made a secret plan.', scene: { bg: 'bedroom', p: [['hero', 'sit', 'happy', 0.4]], t: [['notebook', 0.7, 0.8]] }, lines: L(['First, the cake!', 'Then balloons!', 'It\'s top secret!'], ['What are you doing?', 'Can I see?', 'Hmm...'], ['Woof!', 'Secret!', 'Woof woof!']) },
      ],
      problem: [
        { text: 'The cake falls on the floor!', narr: 'SPLAT! The cake fell on the floor!', scene: { bg: 'kitchen', p: [['hero', 'stand', 'scared', 0.35], ['pet', 'stand', 'happy', 0.7]], t: [['cake', 0.55, 0.7]] }, lines: L(['Oh no, the cake!', 'What do we do now?', 'Benji, no!'], ['Uh oh!', 'Quick, make another!', 'Oops!'], ['Yum yum!', 'Woof!', 'Cake!']), ask: 'hero' },
        { text: '{friend} nearly finds out', narr: '{friend} nearly found out about the party!', scene: { bg: '@', p: [['friend', 'point', 'surprised', 0.65], ['hero', 'stand', 'scared', 0.3]], t: [['balloons', 0.12, 0.8]] }, lines: L(['Er... nothing to see here!', 'Go away! I mean... hello!', 'Shh!'], ['What\'s behind your back?', 'Balloons?', 'Is something going on?'], ['Woof!', 'Shh!', 'Woof woof!']), ask: 'friend' },
      ],
      try: [
        { text: 'They blow up balloons', narr: 'They blew up lots and lots of balloons.', scene: { bg: '@', p: [['hero', 'stand', 'laugh', 0.3], ['paati', 'stand', 'happy', 0.65]], t: [['balloons', 0.48, 0.9]] }, lines: L(['One more balloon!', 'This one is huge!', 'Pop!'], ['Blow harder!', 'So many!', 'Ha ha!'], ['Woof!', 'Pop!', 'Woof woof!']) },
        { text: 'They bake a new cake together', narr: 'Everyone helped to bake a new cake.', scene: { bg: 'kitchen', p: [['hero', 'stand', 'happy', 0.3], ['pradeep', 'point', 'happy', 0.65]], t: [['cake', 0.5, 0.7]] }, lines: L(['More sprinkles!', 'It smells yummy!', 'Can I lick the spoon?'], ['Perfect!', 'Careful, it\'s hot!', 'Well done!'], ['Woof!', 'Cake!', 'Woof woof!']) },
      ],
      big: [
        { text: 'SURPRISE!', narr: '{friend} opened the door and everyone shouted: SURPRISE!', scene: { bg: '@', p: [['friend', 'stand', 'surprised', 0.65], ['hero', 'cheer', 'laugh', 0.3]], t: [['cake', 0.5, 0.6], ['balloons', 0.88, 0.8]] }, lines: L(['SURPRISE!', 'Happy birthday!', 'Did we surprise you?'], ['WOW!', 'For me?', 'Thank you!'], ['WOOF!', 'Surprise!', 'Woof woof!']), ask: 'hero' },
      ],
      end: [
        { text: 'They eat cake and dance', narr: 'They ate cake and danced until bedtime.', scene: { bg: '@', p: [['hero', 'cheer', 'laugh', 0.3], ['friend', 'cheer', 'laugh', 0.6], ['pet', 'cheer', 'happy', 0.85]], t: [['party-hat', 0.5, 0.6]] }, lines: L(['Best party ever!', 'Let\'s dance!', 'Happy birthday!'], ['Thank you, everyone!', 'I love it!', 'Yummy cake!'], ['Woof!', 'Woof woof!', 'Party!']) },
      ],
    },
  },
  {
    id: 'trip', name: 'Trip Around the World', emoji: '✈️', blurb: 'A different city on every page.',
    worlds: ['p-oslo', 'p-lofoten', 'p-chennai', 'p-palawan', 'p-alps', 'p-london'],
    titles: ['Around the World', '{hero}\'s Big Trip', 'Postcards from Everywhere'],
    trip: true,
    cards: {
      start: [{ text: 'They pack their bags for a big trip', narr: 'They packed their bags for a trip around the world.', scene: { bg: 'bedroom', p: [['hero', 'cheer', 'happy', 0.3], ['friend', 'stand', 'happy', 0.65]], t: [['backpack', 0.5, 0.8]] }, lines: L(['Where shall we go first?', 'I can\'t wait!', 'Don\'t forget your toothbrush!'], ['Everywhere!', 'Let\'s go!', 'I packed my teddy!'], ['Woof!', 'Me too!', 'Woof woof!']), ask: 'hero' }],
      problem: [{ text: 'They miss the train!', narr: 'Oh no, they missed the train!', scene: { bg: 'city', p: [['hero', 'run', 'scared', 0.3], ['friend', 'point', 'surprised', 0.6]], t: [['train', 0.85, 0.6]] }, lines: L(['Wait for us!', 'Oh no!', 'Stop the train!'], ['Run faster!', 'Too late!', 'What now?'], ['Woof!', 'Woof woof!', 'Chase!']), ask: 'friend' }],
      try: [
        { text: 'A day in Oslo by the fjord', narr: 'First they went to Oslo, by the fjord.', place: 'p-oslo', scene: { bg: 'fjord', p: [['hero', 'wave', 'happy', 0.3], ['friend', 'stand', 'happy', 0.6]], t: [['sailboat', 0.8, 0.7]] }, lines: L(['Hei hei, Oslo!', 'Look at the boats!', 'Brrr, it\'s cold!'], ['So pretty!', 'Let\'s go sailing!', 'I see mountains!'], ['Woof!', 'Woof woof!', 'Splash!']) },
        { text: 'Fishing huts in Lofoten', narr: 'In Lofoten, the red fishing huts stood by the sea.', place: 'p-lofoten', scene: { bg: 'fjord', p: [['hero', 'point', 'happy', 0.3]], t: [['rorbu', 0.75, 0.8], ['fish', 0.45, 0.6]] }, lines: L(['Look, a red hut!', 'So many fish!', 'I love the mountains!'], ['It\'s so windy!', 'Let\'s go fishing!', 'Wow!'], ['Woof!', 'Fish!', 'Woof woof!']) },
        { text: 'Sunny Chennai by the sea', narr: 'In Chennai, the sun was hot and the sea was warm.', place: 'p-chennai', scene: { bg: 'beach', p: [['hero', 'cheer', 'happy', 0.3], ['friend', 'stand', 'happy', 0.55]], t: [['rickshaw', 0.82, 0.7], ['tree-palm', 0.08, 0.9]] }, lines: L(['Vanakkam, Chennai!', 'Let\'s ride the rickshaw!', 'It\'s so hot!'], ['Beep beep!', 'Ice cream time!', 'So sunny!'], ['Woof!', 'Woof woof!', 'Hot!']) },
        { text: 'Turtles on Palawan island', narr: 'On Palawan, they swam with turtles.', place: 'p-palawan', scene: { bg: 'beach', p: [['hero', 'point', 'surprised', 0.3]], t: [['turtle', 0.65, 0.8], ['beach-hut', 0.88, 0.6]] }, lines: L(['A turtle!', 'Hello, turtle!', 'The water is so blue!'], ['Wow!', 'Can we swim?', 'So pretty!'], ['Woof!', 'Splash!', 'Woof woof!']) },
        { text: 'Snow in the Alps', narr: 'In the Alps, everything was white with snow.', place: 'p-alps', scene: { bg: 'mountains', p: [['hero', 'cheer', 'laugh', 0.3], ['friend', 'stand', 'happy', 0.6]], t: [['chalet', 0.85, 0.6], ['skis', 0.45, 0.6]] }, lines: L(['Let\'s ski!', 'Snowball fight!', 'Look at that cow!'], ['Brrr!', 'Whee!', 'So much snow!'], ['Woof!', 'Cold!', 'Woof woof!']) },
        { text: 'A red bus in London', narr: 'In London, they rode a big red bus.', place: 'p-london', scene: { bg: 'city', p: [['hero', 'wave', 'happy', 0.25]], t: [['bus-double', 0.62, 0.7], ['clock-tower', 0.92, 0.6]] }, lines: L(['Hello, London!', 'Let\'s sit upstairs!', 'Tick tock, Big Ben!'], ['It\'s raining!', 'I love this bus!', 'Cheerio!'], ['Woof!', 'Woof woof!', 'Bus!']) },
      ],
      big: [{ text: 'They fly home on a plane', narr: 'Then they flew home on a big plane.', scene: { bg: 'park', p: [['hero', 'wave', 'happy', 0.3]], t: [['plane', 0.6, 0.9], ['cloud', 0.2, 0.7]] }, lines: L(['Bye bye, world!', 'Look how small everything is!', 'Zoom!'], ['Wheee!', 'Clouds!', 'Home time!'], ['Woof!', 'Woof woof!', 'Zoom!']) }],
      end: [{ text: 'They show their photos to the family', narr: 'At home, they showed the family all their photos.', scene: { bg: 'bedroom', p: [['hero', 'point', 'laugh', 0.3], ['paati', 'stand', 'happy', 0.65]], t: [['book', 0.48, 0.6]] }, lines: L(['Look where we went!', 'Best trip ever!', 'Next time, the moon!'], ['Wow!', 'Tell me more!', 'Amazing!'], ['Woof!', 'Woof woof!', 'Home!']) }],
    },
  },
  {
    id: 'diary', name: 'Diary of a Funny Day', emoji: '📓', blurb: 'A diary on lined paper, like a real kid\'s diary.',
    worlds: ['e-school', 'e-home', 'e-park'], diary: true,
    titles: ['Diary of a Funny Kid', 'My Silly Week', 'Dear Diary'],
    cards: {
      start: [
        { text: '{hero} wakes up late', narr: 'Monday. I woke up SO late.', scene: { bg: 'bedroom', p: [['hero', 'stand', 'scared', 0.4]], t: [['clock', 0.75, 0.7], ['bed', 0.8, 0.9]] }, lines: L(['Oh no! I\'m late!', 'Where are my socks?', 'Why didn\'t anyone wake me?'], ['Hurry up!', 'The bus is coming!', 'Ha ha!'], ['Woof!', 'Zzz...', 'Woof woof!']), ask: 'hero' },
        { text: 'Breakfast goes wrong', narr: 'Breakfast was a disaster.', scene: { bg: 'kitchen', p: [['hero', 'sit', 'surprised', 0.35], ['pet', 'stand', 'happy', 0.7]], t: [['table', 0.45, 0.9]] }, lines: L(['Benji ate my toast!', 'Who put salt in my milk?', 'Yuck!'], ['Ha ha ha!', 'Oops!', 'Sorry!'], ['Yum!', 'Woof!', 'Toast!']) },
      ],
      problem: [
        { text: 'At school, there is a surprise test', narr: 'At school, the teacher said: SURPRISE TEST!', scene: { bg: 'classroom', p: [['x-teacher', 'point', 'happy', 0.7], ['hero', 'stand', 'scared', 0.3]], t: [['desk', 0.32, 0.6]] }, lines: L(['A test? Today?', 'I didn\'t practise!', 'Oh no!'], ['Uh oh!', 'Did you know?', 'Help!'], ['Woof?', '...', 'Woof!']), ask: 'hero' },
        { text: '{friend} tells the funniest joke', narr: '{friend} told a joke and I laughed SO much.', scene: { bg: 'classroom', p: [['friend', 'point', 'laugh', 0.6], ['hero', 'stand', 'laugh', 0.3]] }, lines: L(['Ha ha ha!', 'Stop! My tummy hurts!', 'Tell it again!'], ['Why did the cow cross the road?', 'Knock knock!', 'Get it?'], ['Woof!', 'Ha ha woof!', '...']), ask: 'friend' },
      ],
      try: [
        { text: 'Lunch time in the playground', narr: 'At lunch, we played in the playground.', scene: { bg: 'park', p: [['hero', 'run', 'laugh', 0.3], ['friend', 'run', 'happy', 0.6]], t: [['playground', 0.85, 0.7]] }, lines: L(['You\'re it!', 'Can\'t catch me!', 'Let\'s go on the slide!'], ['Wait for me!', 'Tag!', 'Whee!'], ['Woof!', 'Woof woof!', 'Chase!']) },
        { text: 'Homework with a little help', narr: 'After school, I did my homework. With help.', scene: { bg: 'bedroom', p: [['hero', 'sit', 'sad', 0.35], ['pradeep', 'point', 'happy', 0.7]], t: [['desk', 0.38, 0.8]] }, lines: L(['This is too hard!', 'Can you help me?', 'Oh! I get it now!'], ['You can do it!', 'Try again!', 'Well done!'], ['Woof!', 'Zzz...', 'Woof woof!']), ask: 'hero' },
      ],
      big: [
        { text: 'Benji does something VERY silly', narr: 'Then Benji did the silliest thing EVER.', scene: { bg: 'bedroom', p: [['pet', 'cheer', 'happy', 0.6], ['hero', 'stand', 'surprised', 0.3]], t: [['sofa', 0.75, 0.8]] }, lines: L(['Benji! Get down!', 'Ha ha ha!', 'What are you doing?'], ['That dog is crazy!', 'LOL!', 'Silly Benji!'], ['Woof!', 'Ta-da!', 'Woof woof!']), ask: 'hero' },
      ],
      end: [
        { text: 'Bedtime at last', narr: 'At bedtime, I thought: what a funny day.', scene: { bg: 'night', p: [['hero', 'sit', 'happy', 0.4], ['pet', 'sit', 'happy', 0.7]], t: [['moon', 0.8, 0.6]] }, lines: L(['Good night, Benji.', 'What a day!', 'Tomorrow will be even funnier.'], ['Sleep tight!', 'Good night!', 'Sweet dreams!'], ['Zzz...', 'Woof...', 'Night night!']) },
      ],
    },
  },
  {
    id: 'own', name: 'My Own Story', emoji: '✨', blurb: 'You decide everything. I\'ll just help.',
    worlds: [], own: true,
    titles: ['My Amazing Story', '{hero}\'s Adventure', 'The Best Book Ever'],
    cards: { start: [], problem: [], try: [], big: [], end: [] },
  },
];
export const storyById = (id) => STORIES.find((s) => s.id === id) || STORIES[0];

// When a story runs out of cards, or for My Own Story
export const GENERIC = {
  start: [
    { text: 'Who is in the story? Where are they?', narr: 'Once upon a time...', scene: { bg: '@', p: [['hero', 'wave', 'happy', 0.35], ['friend', 'stand', 'happy', 0.65]] }, lines: L(['Hello!', 'Let\'s have an adventure!', 'What shall we do today?'], ['Hi!', 'Good idea!', 'Let\'s go!'], ['Woof!', 'Woof woof!', 'Hello!']), ask: 'hero' },
    { text: 'A brand new day begins', narr: 'It was a brand new day.', scene: { bg: '@', p: [['hero', 'stand', 'happy', 0.4]], t: [['sun', 0.82, 0.6]] }, lines: L(['What a nice day!', 'I wonder what will happen.', 'Good morning!'], ['Morning!', 'Let\'s play!', 'Yay!'], ['Woof!', 'Woof woof!', 'Yawn!']) },
  ],
  problem: [
    { text: 'Uh oh! Something goes wrong', narr: 'Then, something went wrong!', scene: { bg: '@', p: [['hero', 'stand', 'surprised', 0.35], ['friend', 'stand', 'scared', 0.65]] }, lines: L(['Oh no!', 'What happened?', 'Uh oh!'], ['Help!', 'What do we do?', 'Oh dear!'], ['Woof!', 'Uh oh!', 'Woof woof!']), ask: 'hero' },
    { text: 'Someone is very cross', narr: 'Someone was VERY cross.', scene: { bg: '@', p: [['friend', 'stand', 'angry', 0.6], ['hero', 'stand', 'surprised', 0.3]] }, lines: L(['Why are you cross?', 'I\'m sorry!', 'What\'s wrong?'], ['Hmph!', 'That\'s not fair!', 'Grrr!'], ['Woof?', 'Grrr!', '...']), ask: 'hero' },
  ],
  try: [
    { text: 'They try a clever plan', narr: 'So they tried a clever plan.', scene: { bg: '@', p: [['hero', 'point', 'happy', 0.35], ['friend', 'stand', 'happy', 0.65]] }, lines: L(['I have an idea!', 'Let\'s try this!', 'Follow me!'], ['Great idea!', 'Will it work?', 'Let\'s go!'], ['Woof!', 'Woof woof!', 'Me too!']), ask: 'friend' },
    { text: 'They ask someone for help', narr: 'They asked someone for help.', scene: { bg: '@', p: [['hero', 'stand', 'happy', 0.3], ['karen', 'point', 'happy', 0.65]] }, lines: L(['Can you help us?', 'Please?', 'Thank you!'], ['We need help!', 'You\'re the best!', 'Yay!'], ['Woof!', 'Woof woof!', 'Help!']), ask: 'hero' },
    { text: 'They don\'t give up', narr: 'They tried again, and again.', scene: { bg: '@', p: [['hero', 'run', 'happy', 0.35], ['friend', 'run', 'happy', 0.65]] }, lines: L(['Don\'t give up!', 'One more time!', 'We can do it!'], ['Keep going!', 'Almost there!', 'Yes!'], ['Woof!', 'Woof woof!', 'Go!']) },
  ],
  big: [
    { text: 'The big moment!', narr: 'And then... the big moment!', scene: { bg: '@', p: [['hero', 'cheer', 'surprised', 0.35], ['friend', 'cheer', 'laugh', 0.65]] }, lines: L(['WOW!', 'It worked!', 'Look!'], ['Amazing!', 'Hooray!', 'Yes!'], ['WOOF!', 'Woof woof!', 'Yay!']) },
  ],
  end: [
    { text: 'They all go home happy', narr: 'And they all went home happy.', scene: { bg: '@', p: [['hero', 'wave', 'laugh', 0.3], ['friend', 'wave', 'happy', 0.6], ['pet', 'sit', 'happy', 0.85]] }, lines: L(['What a day!', 'Let\'s do it again!', 'The end!'], ['Bye!', 'See you tomorrow!', 'Yay!'], ['Woof!', 'Woof woof!', 'Bye!']) },
  ],
};
export const TWISTS = [
  { twist: true, text: 'It starts to rain!', narr: 'Suddenly, it started to rain!', scene: { bg: '@', p: [['hero', 'stand', 'surprised', 0.35], ['friend', 'run', 'laugh', 0.65]], t: [['raincloud', 0.5, 0.8]] }, lines: L(['It\'s raining!', 'I\'m all wet!', 'Quick, hide!'], ['Splash!', 'Ha ha, puddles!', 'Run!'], ['Woof!', 'Wet dog!', 'Shake shake!']) },
  { twist: true, text: 'A funny animal appears!', narr: 'Then a funny animal came along.', scene: { bg: '@', p: [['hero', 'point', 'laugh', 0.3]], t: [['monkey', 0.7, 0.9]] }, lines: L(['Look at that!', 'Hello, little one!', 'Ha ha ha!'], ['Where did it come from?', 'So cute!', 'Wow!'], ['Woof?', 'Woof woof!', 'Friend!']), ask: 'friend' },
  { twist: true, text: 'Someone falls asleep!', narr: 'And then somebody fell fast asleep. Zzz...', scene: { bg: '@', p: [['friend', 'sit', 'happy', 0.6], ['hero', 'point', 'laugh', 0.3]], t: [['moon', 0.85, 0.5]] }, lines: L(['Wake up!', 'Shh, they\'re asleep!', 'Ha ha!'], ['Zzz...', 'Five more minutes...', 'Snore!'], ['Zzz...', 'Woof!', 'Yawn!']) },
  { twist: true, text: 'A big wind blows!', narr: 'WHOOSH! A big wind blew!', scene: { bg: '@', p: [['hero', 'run', 'surprised', 0.35], ['friend', 'stand', 'scared', 0.65]], t: [['cloud', 0.5, 0.9]] }, lines: L(['Hold on!', 'My hat!', 'Whoa!'], ['So windy!', 'I\'m flying!', 'Help!'], ['Woof!', 'Whoosh!', 'Woof woof!']) },
  { twist: true, text: 'They find a secret door!', narr: 'They found a secret door.', scene: { bg: '@', p: [['hero', 'point', 'surprised', 0.3], ['friend', 'stand', 'surprised', 0.6]], t: [['castle', 0.82, 0.6]] }, lines: L(['A secret door!', 'Where does it go?', 'Shall we open it?'], ['Let\'s look inside!', 'I\'m scared!', 'Wow!'], ['Woof!', 'Sniff sniff!', 'Woof woof!']), ask: 'hero' },
];
export const REPLIES = ['Yes!', 'I don\'t know!', 'Over there!', 'Let\'s find out!', 'Me too!', 'Of course!'];
export const MOOD_LINES = {
  happy: ['Yay!', 'This is fun!', 'Hooray!'], laugh: ['Ha ha ha!', 'That\'s so funny!', 'LOL!'], sad: ['Oh no...', 'I feel sad.', 'Boo hoo.'],
  surprised: ['Wow!', 'What?!', 'No way!'], angry: ['Hey!', 'That\'s not fair!', 'Grrr!'], scared: ['Help!', 'I\'m scared!', 'Eek!'],
};
export const WORD_TILES = ['I', 'you', 'we', 'look', 'help', 'go', 'come', 'here', 'there', 'where', 'is', 'are', 'the', 'my', 'a', 'big', 'little', 'funny', 'happy', 'love', 'like', 'want', 'can', 'yes', 'no', 'wow', 'oh', 'please', 'thank you', 'hello', 'bye', 'now', 'fun', 'best', 'friend', 'home', 'run', 'play', 'find', 'see', '!', '?'];

/** The order of story moments for a book length. */
export function arc(n) {
  if (n <= 4) return ['start', 'problem', 'try', 'end'];
  if (n <= 8) return ['start', 'start', 'problem', 'try', 'try', 'big', 'end', 'end'];
  const a = ['start', 'start', 'problem', 'problem', 'try', 'try', 'try', 'try', 'try', 'big', 'big', 'big', 'end', 'end', 'end'];
  return a.slice(0, n);
}
export const STAGE_NAME = { start: 'The beginning', problem: 'Uh oh!', try: 'What do they do?', big: 'The big moment', end: 'The ending' };
export const OWN_PROMPT = { start: 'Who is in your story, and where are they?', problem: 'What goes wrong?', try: 'What do they do about it?', big: 'What is the big, exciting moment?', end: 'How does your story end?' };
export const IDEAS = [
  'Draw a city with tall buildings and busy roads', 'Draw a forest full of animals', 'Draw your house and your family', 'Draw a castle with a dragon... or a dog!',
  'Draw under the sea', 'Draw a different city: Oslo, London or Chennai', 'Draw a rocket going to the moon', 'Draw the best birthday party ever',
  'Draw a farm with lots of animals', 'Draw your school', 'Draw a rainbow day at the beach', 'Draw a snowy day in Norway', 'Draw a football match', 'Draw a circus show',
];

/** Fill in {hero}, {friend}, {pet}, {place}. */
export function fill(text, names) { return String(text || '').replace(/\{(\w+)\}/g, (m, k) => names[k] || m); }
