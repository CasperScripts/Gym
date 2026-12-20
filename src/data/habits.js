// Habits tracked by Forge.
//
// - `checklist: true` habits appear on the Dashboard daily checklist.
// - `weeklyTarget` habits (like the gym) aren't meant to be done every day.
//   Their streak counts weeks in a row that hit the target instead of days.
// - Some habits tick themselves off from other data (see `isHabitDone` in
//   store/habitLogic.js): gym from finished workouts, protein and water from
//   the nutrition log. Saving a meal prep ticks "Meal prep" for that day.

export const HABITS = [
  { id: 'gym', label: 'Gym completed', short: 'Gym', checklist: true, weeklyTarget: 3 },
  { id: 'protein', label: 'Protein goal completed', short: 'Protein', checklist: true },
  { id: 'creatine', label: 'Creatine taken', short: 'Creatine', checklist: true },
  { id: 'water', label: 'Water goal completed', short: 'Water', checklist: true },
  { id: 'mealPrep', label: 'Meal prep completed', short: 'Meal prep', checklist: true, weeklyTarget: 2 },
  { id: 'sleep', label: 'Sleep goal completed', short: 'Sleep', checklist: true },
  { id: 'cleanRoom', label: 'Cleaned room', short: 'Clean room' },
  { id: 'morningRoutine', label: 'Morning routine', short: 'Morning routine' },
]

export const CHECKLIST_HABITS = HABITS.filter((h) => h.checklist)

export const getHabit = (id) => HABITS.find((h) => h.id === id)
