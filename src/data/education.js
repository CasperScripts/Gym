// Beginner guides for the Education section.
// Each section is either `text` (paragraphs) or `list` (bullet points).

export const ARTICLES = [
  {
    id: 'protein',
    title: 'What is protein?',
    summary: 'The building blocks of muscle, and how much you actually need.',
    minutes: 3,
    sections: [
      {
        heading: 'The simple version',
        text: [
          'Protein is one of the three main nutrients in food (with carbs and fats). Your body breaks it into amino acids and uses them to repair and build things, including muscle.',
          'Training is the signal to grow. Protein is the material. Without enough of it, your body can’t build much muscle no matter how hard you train.',
        ],
      },
      {
        heading: 'How much?',
        text: [
          'A good target for building muscle is about 1.6-2g per kg of bodyweight. At 85-90kg, 150-170g a day is plenty. More than that doesn’t build extra muscle.',
          'Spread it out: 30-50g in each of 3-4 meals works better than one giant dinner.',
        ],
      },
      {
        heading: 'Easy protein sources',
        list: [
          'Chicken breast / thigh: about 30g per 100g cooked',
          'Lean beef mince: about 26g per 100g cooked',
          'Eggs: 6g each',
          'Greek yoghurt: about 10g per 100g',
          'Tinned tuna: about 20g per small tin',
          'Milk: about 9g per glass',
          'Whey protein: about 25g per scoop',
        ],
      },
      {
        heading: 'What about protein powder?',
        text: [
          'Protein powder is a supplement, not magic. It’s just food protein (usually from milk) made convenient. It does nothing special that chicken or eggs don’t. Use it when real food isn’t practical, like straight after work or when you’re short on your target.',
        ],
      },
    ],
    keyPoints: ['Aim for 150-170g a day', 'Spread it across 3-4 meals', 'Real food first, shakes to fill gaps'],
  },
  {
    id: 'creatine',
    title: 'How does creatine work?',
    summary: 'The most researched supplement there is. What it does and doesn’t do.',
    minutes: 3,
    sections: [
      {
        heading: 'What it is',
        text: [
          'Creatine is a natural compound found in your muscles and in meat and fish. Muscles use it to make quick energy for short, hard efforts, like a set of 8-12 reps.',
          'Taking creatine monohydrate tops up your muscle stores. With fuller stores you can often squeeze out an extra rep or two, and over months that adds up to more strength and muscle.',
        ],
      },
      {
        heading: 'How to take it',
        list: [
          '3-5g of creatine monohydrate, every day, including rest days',
          'Timing doesn’t matter. Consistency does. Pick a time you’ll remember (e.g. with breakfast)',
          'No "loading phase" needed. It just takes about 3-4 weeks to fully saturate',
          'Mix it into water, a shake, or anything',
          'Choose a plain monohydrate that’s third-party tested (look for "Informed Sport")',
        ],
      },
      {
        heading: 'Good to know',
        text: [
          'You may gain 1-2kg in the first few weeks. That’s water stored inside the muscle, not fat. It’s normal and expected.',
          'Creatine is one of the most studied supplements and is considered safe for healthy people, but most research is on adults. Because you’re under 18, have a chat with a parent and your GP before starting. Drink plenty of water.',
          'It’s a small boost, not a shortcut. Training, food and sleep do 95% of the work.',
        ],
      },
    ],
    keyPoints: ['5g every day', 'Consistency beats timing', 'Check with your GP and a parent first (under 18)'],
  },
  {
    id: 'progressive-overload',
    title: 'How to progressive overload',
    summary: 'The one rule that makes you stronger: do a little more over time.',
    minutes: 4,
    sections: [
      {
        heading: 'The idea',
        text: [
          'Your body only adapts when it’s challenged a bit more than it’s used to. If you lift the same weight for the same reps forever, your body has no reason to change.',
          'Progressive overload means slowly doing more over time: more reps, or more weight.',
        ],
      },
      {
        heading: 'Forge uses "double progression"',
        list: [
          'Each exercise has a rep range, e.g. 3 sets of 8-12',
          'Start with a weight you can do for about 8 good reps',
          'Each session, try to add a rep or two at the same weight',
          'When you hit 12 reps on all 3 sets, increase the weight next session',
          'Reps drop back to about 8, and you build back up again',
        ],
      },
      {
        heading: 'Example: Machine Chest Press',
        list: [
          'Week 1: 10kg × 8, 8, 8',
          'Week 2: 10kg × 10, 9, 9',
          'Week 4: 10kg × 12, 12, 12. Hit the top: add weight',
          'Week 5: 12.5kg × 9, 8, 8',
        ],
      },
      {
        heading: 'Rules that keep it working',
        text: [
          'Good form first. A rep only counts if it’s controlled through the full range of motion.',
          'Finish most sets with 1-3 reps "in the tank". You don’t need to go to complete failure.',
          'Log every workout. You can’t beat last time if you don’t know what last time was. That’s what Forge is for.',
        ],
      },
    ],
    keyPoints: ['Beat last time by a rep or a little weight', 'Top of the rep range on all sets = add weight', 'Form over ego'],
  },
  {
    id: 'meal-prep',
    title: 'How to meal prep',
    summary: 'One or two hours on Sunday = healthy food ready all week.',
    minutes: 4,
    sections: [
      {
        heading: 'Why bother?',
        text: [
          'Most bad food choices happen because you’re hungry and there’s nothing ready. If a good meal is already in the fridge, eating well becomes the easy option, even after a shift.',
        ],
      },
      {
        heading: 'The simple formula',
        list: [
          'Protein: chicken, lean mince, eggs, tuna (about 150g cooked meat per meal)',
          'Carbs: rice, potatoes, pasta, wraps',
          'Veg: frozen mixed veg is cheap, healthy and zero effort',
          'Flavour: a sauce or seasoning you actually like',
        ],
      },
      {
        heading: 'A first prep session (about 1 hour)',
        list: [
          'Put rice on (rice cooker or pot)',
          'Bake or pan-cook 1kg of chicken breast with seasoning',
          'Microwave or steam a bag of frozen veg',
          'Split into 5 containers and add sauce',
          'Fridge 3 for the next few days, freeze 2 for later in the week',
        ],
      },
      {
        heading: 'Food safety',
        list: [
          'Cool food quickly. Get it in the fridge within 2 hours of cooking',
          'Fridge meals: eat within 3-4 days',
          'Freezer meals: good for about 3 months. Defrost in the fridge overnight',
          'Reheat until steaming hot all the way through',
        ],
      },
    ],
    keyPoints: ['Protein + carb + veg + sauce', 'Fridge 3-4 days, freezer ~3 months', 'Pack a meal for every shift'],
  },
  {
    id: 'train-safely',
    title: 'How to train safely',
    summary: 'Lift for decades, not weeks. Your back needs to last a whole trade career.',
    minutes: 4,
    sections: [
      {
        heading: 'Before you lift',
        list: [
          'Warm up 5 minutes: bike, walk or rower',
          'Do 1-2 light warm-up sets of your first exercise of each muscle',
          'Set machines up properly: seat height, back pad and pins. Ask staff if unsure. Nobody minds',
        ],
      },
      {
        heading: 'While you lift',
        list: [
          'Control the weight both up and down. No swinging or bouncing',
          'Use a weight you can move with good form. Ego lifting causes injuries',
          'Keep a neutral spine on rows and Romanian deadlifts: chest up, hips back, no rounding',
          'Breathe: out on the hard part, in on the way back',
          'Stop 1-3 reps before failure on most sets',
        ],
      },
      {
        heading: 'Pain vs. effort',
        text: [
          'A burn in the muscle and soreness the next day or two are normal. Sharp pain, joint pain, or pain that changes how you move is not. Stop that exercise, and if it doesn’t settle in a few days, see a GP or physio.',
        ],
      },
      {
        heading: 'Start easier than you think',
        text: [
          'Your muscles get stronger faster than your tendons and joints. The first 4-8 weeks are about learning the movements. The weights will climb quickly anyway, so there’s no need to rush.',
        ],
      },
    ],
    keyPoints: ['Warm up every time', 'Controlled reps, neutral spine', 'Sharp or joint pain = stop'],
  },
  {
    id: 'recovery',
    title: 'How to recover',
    summary: 'Muscle is built while you rest, not while you lift.',
    minutes: 3,
    sections: [
      {
        heading: 'Training breaks, recovery builds',
        text: [
          'A workout creates small amounts of damage and fatigue. Your body rebuilds the muscle a little stronger over the next 48-72 hours, but only if you give it what it needs.',
        ],
      },
      {
        heading: 'The big three',
        list: [
          'Sleep: 8-10 hours for teenagers. This is when most repair and growth hormone release happens. It’s the most underrated muscle builder',
          'Food: enough protein (150-170g) and enough total calories. Under-eating kills recovery',
          'Rest days: train 3 days a week with a rest day in between, e.g. Mon/Wed/Fri',
        ],
      },
      {
        heading: 'Better sleep, simply',
        list: [
          'Same bedtime and wake time, even on weekends (roughly)',
          'Phone away 30 minutes before bed',
          'Cool, dark room',
          'No energy drinks or coffee after about 2pm',
        ],
      },
      {
        heading: 'Soreness (DOMS)',
        text: [
          'Feeling sore 1-2 days after a workout is normal, especially when you’re new. It fades as your body adapts. Light movement like walking helps. Soreness isn’t a sign of a good workout; progress in your log is.',
        ],
      },
    ],
    keyPoints: ['Sleep 8-10 hours', 'Eat enough, not too little', 'Rest days are part of the plan'],
  },
]

export const getArticle = (id) => ARTICLES.find((a) => a.id === id)
