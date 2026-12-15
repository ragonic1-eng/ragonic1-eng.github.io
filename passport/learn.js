// Bao's Encyclopedia: a picture book about Taiwan for a 6-year-old. Every page has a picture, the Chinese word,
// a few "wow" facts, and something to try on the trip. Bao reads any page aloud. "Fun fact" in Bao's chat opens a page
// that fits the day. Facts were checked against sources on 6 Dec 2026 (listed in the pull request).
const BOOK_CATS = [['all', '📚', 'Everything'], ['animals', '🐾', 'Animals'], ['food', '🍜', 'Food'], ['places', '🏙️', 'Places'], ['nature', '⛰️', 'Nature'], ['life', '🏮', 'Taiwan life']];
const BOOK = [
  // ---------------- animals
  { cat: 'animals', img: 'art/bao-wave.svg', en: 'Taiwan black bear', zh: '台灣黑熊', say: 'tie-wan hay-shiong', days: [0],
    facts: ['That\'s me! Taiwan black bears live high up in the mountain forests.', 'Every bear has a cream V shape on its chest, like a moon smile. Each V is a little bit different.', 'We are great climbers. We climb trees to eat acorns and fruit, and sometimes build a nest of branches up there!', 'There are not many of us left, so Taiwan protects us.'],
    try: 'Draw your own V on a bear in your drawing book!' },
  { cat: 'animals', icon: 'capybara', en: 'Capybara', zh: '水豚', say: 'shway-tun', days: [5],
    facts: ['Capybaras are the biggest rodents in the world. A rodent is the mouse and hamster family!', 'They come from South America, far away. In Taiwan you meet them on farms and in zoos.', 'Their feet are a little bit webbed, so they are super swimmers.', 'They are so calm that birds sometimes sit on their backs.'],
    try: 'Look at a capybara\'s feet. Can you see the webbing between the toes?' },
  { cat: 'animals', icon: 'sheep', en: 'Sheep', zh: '綿羊', say: 'mian-yang', days: [3],
    facts: ['A sheep\'s wool never stops growing, so sheep need a haircut every year.', 'The wool is made into warm jumpers and socks.', 'Sheep have eyes on the sides of their head, so they can see almost all the way around without turning!', 'At Cingjing farm, sheep live high up in the mountains where it is cool.'],
    try: 'Gently touch some wool. Is it soft, or a bit scratchy and oily?' },
  { cat: 'animals', icon: 'goat', en: 'Goat', zh: '山羊', say: 'shan-yang', days: [5],
    facts: ['A baby goat is called a kid. Just like you!', 'Goats are amazing climbers. Some goats can climb up steep rocks and even trees.', 'Goats have funny eyes with long rectangle-shaped middles.', 'Goats like to try nibbling everything, even your clothes. Hold your sleeves!'],
    try: 'Look into a goat\'s eyes (from a safe spot). What shape is the black middle?' },
  { cat: 'animals', icon: 'duckling', en: 'Duck', zh: '鴨子', say: 'ya-dze', days: [4],
    facts: ['Ducklings follow the first big friend they see. That\'s why they walk in a line behind their mum!', 'Ducks have a special oil that they spread on their feathers to keep the water out.', 'Ducks have a clever trick: warm blood heats up their feet, so they can stand on ice without freezing.', 'A duck\'s bill has tiny bumps that help it sift food from the water.'],
    try: 'Count how many ducklings walk in a line!' },
  { cat: 'animals', icon: 'horse', en: 'Horse', zh: '馬', say: 'ma', days: [3],
    facts: ['Horses can sleep standing up! They lock their legs so they don\'t fall over.', 'Horses have some of the biggest eyes of any land animal. Only the ostrich has bigger ones!', 'You can tell how a horse feels from its ears. Ears forward means "I\'m curious!"', 'A baby horse can stand up and walk just a few hours after it is born.'],
    try: 'At the horse show, look at the horses\' ears. Which way are they pointing?' },
  { cat: 'animals', icon: 'butterfly', en: 'Butterfly', zh: '蝴蝶', say: 'hoo-dyeh', days: [1, 2],
    facts: ['Taiwan was once called the "Butterfly Kingdom" because it has so many kinds of butterflies, about 400!', 'Butterflies taste with their feet. They stand on a leaf to find out if it is yummy.', 'A butterfly starts as a caterpillar, then makes a chrysalis, then comes out with wings.', 'Butterfly wings are covered in tiny scales, like coloured dust.'],
    try: 'In the butterfly garden, stand very still. Maybe one will land on you!' },
  { cat: 'animals', icon: 'beetle', en: 'Beetle', zh: '甲蟲', say: 'jya-chong', days: [2],
    facts: ['Beetles have two pairs of wings. The hard ones on top are like a shell that protects the soft flying wings underneath.', 'Rhinoceros beetles are among the strongest animals for their size. They can lift many times their own weight!', 'There are more kinds of beetles than any other kind of animal in the world.'],
    try: 'At the insect museum, find the beetle with the biggest horn.' },
  { cat: 'animals', emoji: '🐦', en: 'Taiwan blue magpie', zh: '台灣藍鵲', say: 'tie-wan lan-chweh', days: [2, 3],
    facts: ['This bird lives only in Taiwan. It has bright blue feathers, a red beak and a super long tail.', 'People in Taiwan voted for it as Taiwan\'s special bird.', 'Blue magpies live in family groups. Big brothers and sisters help feed the babies!'],
    try: 'Look up at the trees in the mountains. Can you spot a long blue tail?' },
  { cat: 'animals', emoji: '🐆', en: 'Leopard cat', zh: '石虎', say: 'shr-hoo', days: [0],
    facts: ['The leopard cat is the only wild cat left in Taiwan. It is about as big as a pet cat.', 'It has spots all over and white stripes on its face.', 'Its Chinese name means "stone tiger"!', 'It is very rare, so drivers in some places slow down to keep leopard cats safe.'],
    try: 'Look for yellow road signs with a cat on them. They mean "watch out for leopard cats!"' },
  // ---------------- food
  { cat: 'food', icon: 'bubble-tea', en: 'Bubble tea', zh: '珍珠奶茶', say: 'jen-joo nai-cha', days: [5, 6],
    facts: ['Bubble tea was invented in Taiwan in the 1980s. Now people drink it all around the world.', 'The chewy "pearls" are made from tapioca, which comes from the root of a plant called cassava.', 'The straws are extra wide so the pearls can fit through. Slurp!', 'You can choose how sweet it is: no sugar, a little, half, or full!'],
    try: 'Order a drink and choose "half sugar". In Chinese: 半糖 (ban tang).' },
  { cat: 'food', emoji: '🥟', en: 'Soup dumplings', zh: '小籠包', say: 'shiao-long-bao', days: [6],
    facts: ['Xiaolongbao have hot soup hiding inside!', 'The cook puts a jelly made from soup inside. When the dumpling is steamed, the jelly melts into soup.', 'At the famous shop Din Tai Fung, each little dumpling gets 18 folds on top.', 'Eat it slowly: put it on a spoon, poke a tiny hole, and let the soup cool a bit first.'],
    try: 'Count the folds on top of your dumpling. Did it get 18?' },
  { cat: 'food', emoji: '🍍', en: 'Pineapple cake', zh: '鳳梨酥', say: 'feng-lee-soo', days: [6, 7],
    facts: ['Pineapple cake is a crumbly little cake with sweet pineapple jam inside.', 'People give it as a present to friends and family.', 'In Taiwanese, the word for pineapple sounds like "good luck is coming", so it is a lucky present!'],
    try: 'Pick a box of pineapple cakes to bring home as a present for someone.' },
  { cat: 'food', icon: 'strawberry', en: 'Strawberries', zh: '草莓', say: 'tsao-may', days: [2],
    facts: ['Dahu in Miaoli is called the strawberry town of Taiwan.', 'Taiwan strawberries grow in winter and spring, when the weather is cool. December is a great time!', 'A strawberry wears its seeds on the outside, about 200 tiny seeds on one berry.', 'Pick a berry that is red all over, and hold the stem when you pull.'],
    try: 'Find the biggest strawberry and take a photo of it in your hand!' },
  { cat: 'food', icon: 'kumquat', en: 'Kumquat', zh: '金棗', say: 'jin-dzao', days: [4],
    facts: ['A kumquat is a tiny orange that you eat skin and all!', 'The skin is sweet and the inside is sour. Chew it all together for a sweet and sour pop.', 'Yilan is famous for kumquats. People make jam, candy and tea from them.'],
    try: 'Taste a kumquat. Is it more sweet or more sour?' },
  { cat: 'food', icon: 'hot-pot', en: 'Hot pot', zh: '火鍋', say: 'hwo-gwo', days: [2],
    facts: ['A hot pot is a pot of soup that bubbles on the table.', 'Everybody cooks their own food in it: vegetables, meat, tofu and noodles.', 'Hot pot is extra popular in winter because it keeps everyone warm.'],
    try: 'Be careful, it\'s hot! Ask a grown-up to help you dip your food in.' },
  { cat: 'food', icon: 'egg', en: 'Tea eggs', zh: '茶葉蛋', say: 'cha-yeh-dan', days: [1, 4],
    facts: ['Tea eggs are boiled eggs cooked again in tea and spices.', 'The shell is cracked first, so the tea makes brown lines inside, like a marble pattern.', 'You can buy them warm at almost every 7-Eleven in Taiwan. Sniff for the yummy smell!'],
    try: 'Peel a tea egg and look at its marble pattern.' },
  { cat: 'food', icon: 'snack-stick', en: 'Night market', zh: '夜市', say: 'yeh-shr', days: [5, 6],
    facts: ['Night markets open when the sun goes down. The streets fill with food stalls, games and lights.', 'You can try lots of little snacks instead of one big dinner.', 'Some snacks have funny names, like "stinky tofu". It smells strong, but many people love it!', 'There are games too, like catching fish or throwing rings.'],
    try: 'Pick one snack you have never tried before. Brave explorer!' },
  // ---------------- places
  { cat: 'places', icon: 'taipei-101', en: 'Taipei 101', zh: '台北101', say: 'tie-bay yi-ling-yi', days: [6],
    facts: ['Taipei 101 has 101 floors and is 508 metres tall. It was the tallest building in the world from 2004 to 2010.', 'Its shape looks like bamboo, a plant that grows tall and strong.', 'Near the top hangs a giant golden ball. It swings to keep the building steady in strong winds and earthquakes.', 'The lifts are super fast: from the 5th floor to the 89th floor in about 37 seconds!'],
    try: 'Spot Taipei 101 from far away. How many times can you see it today?' },
  { cat: 'places', icon: 'mrt-train', en: 'Taipei MRT', zh: '捷運', say: 'jyeh-yun', days: [6],
    facts: ['The MRT is Taipei\'s train under the ground and up in the air.', 'No eating or drinking on the MRT, not even water or chewing gum. That\'s why it is so clean!', 'The brown line has no driver! The computer drives it, so you can sit at the very front and look out.', 'Dark blue seats are for people who need them most, like grandpas, grandmas and mums with babies.'],
    try: 'If we ride the brown line, try to sit at the front window like a driver!' },
  { cat: 'places', icon: '7-eleven', en: '7-Eleven', zh: '統一超商', say: 'tong-yee chao-shang', days: [1],
    facts: ['Taiwan has more than 7,000 7-Eleven shops. That is one of the most in the world for a place its size!', 'They sell snacks, drinks, tea eggs, hot meals and ice cream, and are open day and night.', 'People can even pay bills and pick up parcels there.'],
    try: 'Count the 7-Elevens you see from the car. Who spots the most?' },
  { cat: 'places', icon: 'long-tunnel', en: 'Hsuehshan Tunnel', zh: '雪山隧道', say: 'shweh-shan sway-dao', days: [4],
    facts: ['The Hsuehshan Tunnel goes under the mountains for almost 13 kilometres. It is one of the longest road tunnels in Asia.', 'It took about 15 years to dig!', 'Before the tunnel, the drive over the mountains was long and twisty.'],
    try: 'When we drive into the tunnel, count slowly. How far can you count before we come out?' },
  { cat: 'places', icon: 'vase', en: 'Yingge pottery town', zh: '鶯歌', say: 'ying-guh', days: [4],
    facts: ['People in Yingge have been making pots, bowls and cups from clay for about 200 years.', 'Clay is soft, wet earth. After shaping it, potters bake it in a very hot oven called a kiln to make it hard.', 'A potter\'s wheel spins round and round while hands shape the clay.'],
    try: 'Find a cup or bowl you would like to take home. What colour is it?' },
  { cat: 'places', icon: 'mountain', en: 'Cingjing', zh: '清境', say: 'ching-jing', days: [2, 3],
    facts: ['Cingjing is a mountain place with a big farm, about 1,750 metres above the sea.', 'Up there it is cool and sometimes you are inside the clouds!', 'Even higher up is Hehuanshan, over 3,000 metres high. From the top you can look down on a sea of clouds!'],
    try: 'Breathe out on a cold morning. Can you see your breath like a little cloud?' },
  { cat: 'places', emoji: '🏝️', en: 'Taiwan the island', zh: '台灣', say: 'tie-wan', days: [1, 7],
    facts: ['Taiwan is an island. People say it is shaped like a sweet potato!', 'About 23 million people live in Taiwan.', 'An imaginary line called the Tropic of Cancer goes right across the middle of Taiwan.', 'Flying from Singapore to Taiwan takes about four and a half hours.'],
    try: 'Look out of the plane window. Can you see the edge of the island and the sea?' },
  // ---------------- nature
  { cat: 'nature', icon: 'mountain', en: 'Jade Mountain', zh: '玉山', say: 'yoo-shan', days: [2, 3],
    facts: ['Jade Mountain is the tallest mountain in Taiwan: 3,952 metres high.', 'It is even taller than Mount Fuji in Japan!', 'Taiwan has more than 200 mountains taller than 3,000 metres. That\'s a lot of mountains for one island!', 'On very cold winter days, the top can get snow.'],
    try: 'When we drive up the mountains, listen. Do your ears go pop?' },
  { cat: 'nature', icon: 'rain', en: 'Typhoon', zh: '颱風', say: 'tie-feng', days: [0],
    facts: ['A typhoon is a giant storm that spins around, with strong winds and lots of rain.', 'Typhoons usually come to Taiwan in summer and autumn, not in December.', 'When a big typhoon comes, schools and offices can close for a "typhoon day".', 'The middle of a typhoon, called the eye, is calm and quiet!'],
    try: 'Make your own spinning storm: stir water in a cup and watch it swirl.' },
  { cat: 'nature', icon: 'fountain', en: 'Hot springs', zh: '溫泉', say: 'wen-chwan', days: [5],
    facts: ['Hot springs are pools of warm water that come up from deep under the ground.', 'Taiwan has lots of hot springs because the ground deep down is very hot.', 'Some hot spring water smells like eggs. That smell comes from sulphur deep underground.', 'Capybaras love warm baths too!'],
    try: 'Ask a grown-up first. Only touch the water in a bath pool, never in a stream or steaming pond. That water can be boiling!' },
  { cat: 'nature', icon: 'rice-field', en: 'Rice fields', zh: '稻田', say: 'dao-tyen', days: [4],
    facts: ['Rice grows in fields filled with water.', 'In Yilan, some fields fill with water and shine like mirrors. Maybe we will spot one!', 'Each grain of rice you eat was once a seed on a rice plant.'],
    try: 'From the car, look for rice fields. Are they green, golden, or full of water?' },
  // ---------------- Taiwan life
  { cat: 'life', icon: 'lantern', en: 'Lanterns', zh: '燈籠', say: 'deng-long', days: [5, 6],
    facts: ['Red lanterns mean good luck and happy times.', 'At the Lantern Festival, people light up huge lanterns of animals and characters.', 'In Pingxi, people write wishes on sky lanterns and let them float up into the sky.'],
    try: 'Count the red lanterns at the night market. What would you wish for?' },
  { cat: 'life', emoji: '🀄', en: 'Chinese characters', zh: '中文字', say: 'jong-wen-dze', days: [0],
    facts: ['Chinese is written with characters, not letters. Each character is a little picture-word.', '山 means mountain. It looks like three mountain peaks!', '木 means tree. Two trees, 林, make a wood. Three trees, 森, make a forest!', 'Taiwan uses traditional characters, which often have more strokes.'],
    try: 'Find 山 on a sign today. Then try writing it!' },
  { cat: 'life', icon: 'scooter', en: 'Scooters', zh: '機車', say: 'jee-chuh', days: [2, 4, 5],
    facts: ['Taiwan has more than 14 million scooters. That\'s a lot for 23 million people!', 'In the morning, so many scooters cross one bridge in Taipei that people call it the "scooter waterfall".', 'Some families fit two or three people and a dog on one scooter!'],
    try: 'Count scooters at a red light. Can you count them all before it turns green?' },
  { cat: 'life', emoji: '🚛', en: 'Singing rubbish trucks', zh: '垃圾車', say: 'la-ji-chuh', days: [0],
    facts: ['In Taiwan, rubbish trucks play music, like an ice-cream van!', 'When people hear the song, they bring their rubbish bags out to the street.', 'The trucks often play famous piano songs, like "Für Elise".'],
    try: 'Listen in the evening. Can you hear a rubbish truck singing?' },
  { cat: 'life', emoji: '🛕', en: 'Temples', zh: '廟', say: 'myao', days: [0],
    facts: ['Taiwan has thousands of colourful temples.', 'Their roofs are covered in dragons, flowers and little figures made of shiny broken pottery.', 'Stone lions guard the door. One often has a ball under its paw, the other has a baby lion.'],
    try: 'Look at the temple lions. Which one has the ball, and which one has the baby?' },
];

const bookPic = (e, cls = 'b-pic') => e.emoji ? `<span class="${cls} emo" aria-hidden="true">${e.emoji}</span>` : `<img class="${cls}" src="${e.img || ICON(e.icon)}" alt="">`;
const bookForDay = d => { const a = BOOK.map((e, i) => i).filter(i => BOOK[i].days.includes(d)); return a.length ? a : BOOK.map((e, i) => i); };

routes.learn = async (n, cat) => {
  const seen = (await DB.kget('book-seen')) || [];
  if (n) return bookPage(n - 1, seen);
  const c = BOOK_CATS.find(x => x[0] === cat) ? cat : 'all';
  const list = BOOK.map((e, i) => [e, i]).filter(([e]) => c === 'all' || e.cat === c);
  app.innerHTML = `<div class="screen book">
    ${bar("📚 Bao's Encyclopedia", `You have read ${seen.length} of ${BOOK.length} pages`, '#/')}
    <div class="b-tabs">${BOOK_CATS.map(([k, e, t]) => `<button class="b-tab ${k === c ? 'on' : ''}" data-go="#/learn/0/${k}"><span>${e}</span>${t}</button>`).join('')}</div>
    <div class="b-grid">${list.map(([e, i]) => `<button class="b-tile ${seen.includes(i) ? 'seen' : ''}" data-go="#/learn/${i + 1}">${bookPic(e)}<b>${esc(e.en)}</b><small>${e.zh}</small>${seen.includes(i) ? '<i>⭐</i>' : ''}</button>`).join('')}</div>
  </div>`;
};

async function bookPage(i, seen) {
  const e = BOOK[i]; if (!e) return go('#/learn');
  if (!seen.includes(i)) { seen.push(i); await DB.kset('book-seen', seen); }
  const prev = (i + BOOK.length - 1) % BOOK.length, next = (i + 1) % BOOK.length;
  app.innerHTML = `<div class="screen book">
    ${bar(esc(e.en), `${BOOK_CATS.find(c => c[0] === e.cat)[2]} · page ${i + 1} of ${BOOK.length}`, `#/learn/0/${e.cat}`)}
    <article class="b-page">
      <div class="b-head">${bookPic(e, 'b-big')}<div><h2>${esc(e.en)}</h2><p class="b-zh">${e.zh} <span>${esc(e.say)}</span></p>
        <button class="btn teal small" id="b-read">🔊 Bao, read it!</button></div></div>
      <ol class="b-facts">${e.facts.map((f, k) => `<li><button class="b-say" data-k="${k}" aria-label="Hear this">🔊</button><span>${esc(f)}</span></li>`).join('')}</ol>
      <div class="b-try"><b>🔎 Try this on our trip</b><p>${esc(e.try)}</p></div>
    </article>
    <div class="b-nav"><button class="btn ghost" data-go="#/learn/${prev + 1}">⬅️ Back a page</button><button class="btn" data-go="#/learn/${next + 1}">Next page ➡️</button></div>
  </div>`;
  if (seen.length === BOOK.length) toast('You read the WHOLE book! ⭐');
  if (Hint.fresh('learn-read')) Hint.show([{ at: '#b-read', label: 'Bao reads it to you' }], { key: 'learn-read' });
  $('#b-read').onclick = () => Voice.say(`${e.en}. In Chinese, ${e.zh}. ${e.facts.join(' ')}`);
  $$('.b-say').forEach(b => b.onclick = () => Voice.say(e.facts[+b.dataset.k]));
  cleanup = () => Voice.stop();
}
