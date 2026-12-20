// The training plan: a 3 day Push / Pull / Legs split.
//
// Each exercise has a rep range (repMin-repMax). The progressive overload
// logic uses it: hit the top of the range on every set and it suggests
// adding `increment` kg next session.
// `bodyweight: true` means the exercise usually starts with no added weight.

export const WORKOUT_DAYS = [
  {
    id: 'push',
    name: 'Push',
    focus: 'Chest, shoulders & triceps',
    exercises: [
      { id: 'machine-chest-press', name: 'Machine Chest Press', muscle: 'Chest', sets: 3, repMin: 8, repMax: 12, increment: 2.5 },
      { id: 'machine-incline-press', name: 'Machine Incline Chest Press', muscle: 'Chest', sets: 3, repMin: 8, repMax: 12, increment: 2.5 },
      { id: 'db-shoulder-press', name: 'Dumbbell Shoulder Press', muscle: 'Shoulders', sets: 3, repMin: 8, repMax: 12, increment: 2 },
      { id: 'db-lateral-raise', name: 'Dumbbell Lateral Raise', muscle: 'Shoulders', sets: 3, repMin: 10, repMax: 15, increment: 1 },
      { id: 'tricep-pushdown', name: 'Tricep Pushdown', muscle: 'Triceps', sets: 3, repMin: 10, repMax: 15, increment: 2.5 },
      { id: 'overhead-tricep-ext', name: 'Overhead Tricep Extension', muscle: 'Triceps', sets: 3, repMin: 10, repMax: 15, increment: 2.5 },
    ],
  },
  {
    id: 'pull',
    name: 'Pull',
    focus: 'Back & biceps',
    exercises: [
      { id: 'lat-pulldown-neutral', name: 'Lat Pulldown (Neutral Grip)', muscle: 'Back', sets: 3, repMin: 8, repMax: 12, increment: 2.5 },
      { id: 'single-arm-cable-row', name: 'Single Arm Cable Row', muscle: 'Back', sets: 3, repMin: 8, repMax: 12, increment: 2.5 },
      { id: 't-bar-row', name: 'T Bar Row', muscle: 'Back', sets: 3, repMin: 8, repMax: 12, increment: 2.5 },
      { id: 'face-pull', name: 'Face Pulls', muscle: 'Rear delts', sets: 3, repMin: 12, repMax: 15, increment: 2.5 },
      { id: 'db-curl', name: 'Dumbbell Curl', muscle: 'Biceps', sets: 3, repMin: 8, repMax: 12, increment: 1 },
      { id: 'hammer-curl', name: 'Hammer Curl', muscle: 'Biceps', sets: 3, repMin: 8, repMax: 12, increment: 1 },
    ],
  },
  {
    id: 'legs',
    name: 'Legs + Core',
    focus: 'Legs & core',
    exercises: [
      { id: 'romanian-deadlift', name: 'Romanian Deadlift', muscle: 'Hamstrings', sets: 3, repMin: 8, repMax: 12, increment: 2.5 },
      { id: 'leg-press', name: 'Leg Press', muscle: 'Quads', sets: 3, repMin: 8, repMax: 12, increment: 5 },
      { id: 'leg-extension', name: 'Leg Extension', muscle: 'Quads', sets: 3, repMin: 10, repMax: 15, increment: 2.5 },
      { id: 'seated-leg-curl', name: 'Seated Leg Curl', muscle: 'Hamstrings', sets: 3, repMin: 10, repMax: 15, increment: 2.5 },
      { id: 'standing-calf-raise', name: 'Standing Calf Raise', muscle: 'Calves', sets: 3, repMin: 10, repMax: 15, increment: 2.5 },
      { id: 'weighted-ab-crunch', name: 'Weighted Ab Crunch', muscle: 'Core', sets: 3, repMin: 10, repMax: 15, increment: 2.5 },
      { id: 'hanging-leg-raise', name: 'Hanging Leg Raise', muscle: 'Core', sets: 3, repMin: 8, repMax: 15, increment: 0, bodyweight: true },
    ],
  },
]

/** Days in rotation order: after Push comes Pull, then Legs, then Push again. */
export const DAY_ORDER = WORKOUT_DAYS.map((day) => day.id)

export const getDay = (dayId) => WORKOUT_DAYS.find((day) => day.id === dayId)

/** Lookup table: exercise id -> exercise details. */
export const EXERCISES = Object.fromEntries(
  WORKOUT_DAYS.flatMap((day) => day.exercises.map((ex) => [ex.id, { ...ex, dayId: day.id }])),
)
