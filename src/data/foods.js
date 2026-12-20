// Quick-add foods for the nutrition log.
// Numbers are typical averages (Australian products), so check your labels.
// protein/carbs/fats/fiber in grams, calories in kcal.

export const PROTEIN_SHAKE = {
  name: 'Whey protein shake (1 scoop, water)',
  protein: 25,
  calories: 120,
  carbs: 3,
  fats: 1.5,
  fiber: 0,
}

export const QUICK_FOODS = [
  PROTEIN_SHAKE,
  { name: 'Chicken breast (150g cooked)', protein: 46, calories: 240, carbs: 0, fats: 5, fiber: 0 },
  { name: 'Lean beef mince (150g raw)', protein: 32, calories: 210, carbs: 0, fats: 9, fiber: 0 },
  { name: '2 eggs', protein: 12, calories: 140, carbs: 1, fats: 10, fiber: 0 },
  { name: 'Greek yoghurt (170g tub)', protein: 17, calories: 110, carbs: 7, fats: 1, fiber: 0 },
  { name: 'Tuna can (95g)', protein: 18, calories: 85, carbs: 0, fats: 1, fiber: 0 },
  { name: 'Light milk (250ml)', protein: 9, calories: 120, carbs: 12, fats: 3, fiber: 0 },
  { name: 'Oats (50g)', protein: 6.5, calories: 190, carbs: 32, fats: 3.5, fiber: 5 },
  { name: 'Cooked rice (1 cup)', protein: 4, calories: 240, carbs: 53, fats: 0.5, fiber: 0.6 },
  { name: 'Potato (200g)', protein: 4, calories: 155, carbs: 35, fats: 0.2, fiber: 4 },
  { name: 'Wholemeal bread (2 slices)', protein: 8, calories: 190, carbs: 32, fats: 2.5, fiber: 5 },
  { name: 'Mixed veg (1 cup)', protein: 3, calories: 60, carbs: 11, fats: 0.5, fiber: 4 },
  { name: 'Banana', protein: 1, calories: 105, carbs: 27, fats: 0.4, fiber: 3 },
]
