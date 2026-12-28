const games = {
  'pocket-sprout': {
    stages: ['Sleepy bean', 'Leaf ears', 'Rosy cheeks', 'Bloom buddy', 'Forest friend'],
    thresholds: [0, 1, 3, 7, 14],
    choices: ['Mint scarf', 'Peach scarf', 'Lilac scarf'],
    colours: ['#519683', '#dc8d70', '#a28bc5'],
    optionLabel: 'Pick Sprout’s scarf',
    reward: 'New looks unlock after 1, 3, 7 and 14 goal days.',
    prompt: 'A few steps counts, indoors or outside. Sprout will be here when you get back.'
  },
  'window-garden': {
    stages: ['First pot', 'Seedling', 'First flower', 'Window in bloom', 'Full little garden'],
    thresholds: [0, 1, 3, 7, 14],
    choices: ['Marigold', 'Cornflower', 'Cosmos'],
    colours: ['#da9950', '#6a95cf', '#ce7b9b'],
    optionLabel: 'Pick your planting colour',
    reward: 'Each goal day grows a flower bed. The first, third, seventh and fourteenth days change the garden.',
    prompt: 'If heading out feels right, look for one colour on your route. A few steps indoors counts too.'
  },
  'glow-trail': {
    stages: ['Camp', 'Lantern Bridge', 'Moss Hill', 'Moon Pool', 'Starlight Lookout'],
    thresholds: [0, 1, 3, 7, 14],
    choices: ['Step outside and see the sky', 'Look for a colour along the way', 'Take a familiar loop'],
    colours: ['#e7bd77', '#a6d8b8', '#c4b8ea'],
    optionLabel: 'Pick a trail prompt',
    reward: 'Light a lantern on each goal day and reach new places after 1, 3, 7 and 14 days.',
    prompt: 'Try the prompt at your own pace. A hallway loop or a short indoor walk counts too.'
  }
};

function localDay(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map(part => String(part).padStart(2, '0')).join('-');
}

function progress(days, game) {
  const values = Object.values(days);
  const completed = values.filter(day => day.minutes >= day.goal).length;
  let stage = 0;
  game.thresholds.forEach((threshold, index) => {
    if (completed >= threshold) stage = index;
  });
  return {completed, stage, minutes:values.reduce((sum, day) => sum + day.minutes, 0)};
}
