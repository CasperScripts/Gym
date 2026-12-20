// The shape of all Forge data, with starting values.
// Each top-level key is saved separately in storage (see StoreContext.jsx).
// They map neatly to future database tables/collections.

export const DEFAULT_STATE = {
  profile: {
    name: '',
    age: 16,
    sex: 'male',
    heightCm: 183,
    weightKg: 87,
    goal: 'recomp', // body recomposition: build muscle, slowly lose fat
  },

  settings: {
    proteinTarget: 160, // grams (suggested range 150-170g)
    calorieTarget: 2450, // kcal (suggested starting range 2300-2600)
    carbTarget: 270, // grams
    fatTarget: 75, // grams
    fiberTarget: 30, // grams
    waterTargetMl: 3000,
    sleepTargetHours: 8,
    creatineGrams: 5,
    gymDays: [1, 3, 5], // 0 = Sunday ... 6 = Saturday
    restSeconds: 90,
    reminders: {
      enabled: false,
      morning: { on: true, time: '07:00' }, // gym days only
      night: { on: true, time: '21:00' },
      sunday: { on: true, time: '10:00' },
    },
  },

  // Finished workouts (newest first). See `createSession` in selectors.js.
  sessions: [],
  // The workout in progress, kept separately so it survives closing the app.
  activeSession: null,

  // Food log, keyed by day: { "2026-12-20": { entries: [...], waterMl: 0 } }
  nutrition: {},

  // Manual habit ticks, keyed by day: { "2026-12-20": { creatine: true } }
  habits: {},

  // Meal prep containers in the fridge/freezer.
  meals: [],

  // Saved social media meal ideas.
  inspiration: [],

  progress: {
    weights: [], // { id, date, kg }
    measurements: [], // { id, date, waist, chest, arms, thighs } in cm
    photos: [], // { id, date, type: 'before' | 'current', dataUrl }
  },

  // Partner feature (future): see src/features/partner/partnerService.js.
  // Activity is recorded locally now so it can be shared once accounts exist.
  partner: {
    partnerName: '',
    sharedGoals: [],
    activityFeed: [],
  },
}
