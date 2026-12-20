import { useState } from 'react'
import { Page, Tabs } from '../components/ui'
import Inspiration from './mealprep/Inspiration'
import MealIdeas from './mealprep/MealIdeas'
import MyPrep from './mealprep/MyPrep'

export default function MealPrep() {
  const [tab, setTab] = useState('prep')
  // A recipe picked in "Ideas" opens the add form in "My prep" pre-filled.
  const [draft, setDraft] = useState(null)

  return (
    <Page title="Meal Prep" subtitle="Make the healthy choice the easy choice">
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'prep', label: 'My prep' },
          { value: 'ideas', label: 'Meal ideas' },
          { value: 'inspiration', label: 'Inspiration' },
        ]}
      />
      {tab === 'prep' && <MyPrep draft={draft} clearDraft={() => setDraft(null)} />}
      {tab === 'ideas' && (
        <MealIdeas
          onPrep={(recipe) => {
            setDraft(recipe)
            setTab('prep')
          }}
        />
      )}
      {tab === 'inspiration' && <Inspiration />}
    </Page>
  )
}
