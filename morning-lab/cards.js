const copy = {
  humour: [
    ['BREAKING: A WALK HAS BEEN PROPOSED', 'The committee accepts treats in lieu of minutes.'],
    ['THE DOG HAS SEEN YOUR TO-DO LIST', 'One thing at a time. Preferably after breakfast.'],
    ['OFFICIAL MORNING POLICY', 'A small stretch counts. Ask anyone with four legs.'],
    ['URGENT UPDATE FROM THE SOFA', 'Rest has been approved by senior management.']
  ],
  encouragement: [
    ['SMALL STEPS STILL COUNT', 'Start with one thing you can do in the next five minutes.'],
    ['YOU CAN START WHERE YOU ARE', 'Open a window, put the kettle on, or give yourself a slower start.'],
    ['KEEP A LITTLE ROOM FOR GOOD', 'You don’t need to fix the whole day before breakfast.'],
    ['TODAY CAN BE ORDINARY', 'A decent cup of tea and one kind moment are a good start.']
  ],
  gratitude: [
    ['THE GOOD STUFF IS OFTEN SMALL', 'Name one thing you’re glad was there yesterday.'],
    ['A LITTLE THANK YOU', 'Think of someone who made your week easier, even in a small way.'],
    ['NOTICE ONE NICE THING', 'The first warm sip, a familiar song, or a patch of sun.'],
    ['A MORNING WORTH KEEPING', 'Make a little time for something you’d miss if it disappeared.']
  ]
};

const dogParkEditions = [
  ['Biscuit', 'Mara', 'A neighbour carried my shopping upstairs. We ended up talking about dogs for twenty minutes.'],
  ['Pip', 'Alex', 'I finally put a plant on my windowsill. Now, somehow, I remember to water it before I check my phone.'],
  ['Mabel', 'Taylor', 'I took the long way home and heard someone practising piano through an open window.']
];

function localDate() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(x => String(x).padStart(2, '0')).join('-');
}

function editionNumber(date) {
  return Math.floor(Date.parse(date + 'T00:00:00Z') / 86400000);
}

function makeCard(data, edition) {
  const tones = Object.keys(copy);
  const index = editionNumber(data.date);
  const tone = data.tone === 'mix' ? tones[index % tones.length] : data.tone;
  const [headline, line] = copy[tone][Math.floor(index / (data.tone === 'mix' ? 3 : 1)) % copy[tone].length];
  const dog = data.dog.trim() || (edition === 'dog-park-post' ? 'Biscuit' : 'Scout');
  return {headline, line, dog, date:data.date};
}

if (typeof module !== 'undefined') module.exports = {makeCard, editionNumber};
