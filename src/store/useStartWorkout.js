import { useNavigate } from 'react-router-dom'
import { useStore } from './StoreContext'
import { createSession } from './workoutLogic'

/** Returns a function that starts (or resumes) a workout and opens it. */
export function useStartWorkout() {
  const { state, update } = useStore()
  const navigate = useNavigate()

  return (dayId) => {
    if (!state.activeSession) update('activeSession', createSession(dayId, state.sessions))
    navigate('/workouts/session')
  }
}
