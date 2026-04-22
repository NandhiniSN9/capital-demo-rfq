import { useCallback } from 'react'
import secureLocalStorage from 'react-secure-storage'
import { PERSONA_META, PERSONA_API_VALUES, type PersonaTypeENUM, type PersonaMetaBO } from '@/types/filters/FilterBO.ts'

export function useLandingScreenVM() {
  const personas = Object.entries(PERSONA_META) as [PersonaTypeENUM, PersonaMetaBO][]

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  const selectPersona = useCallback((personaType: PersonaTypeENUM, onNavigate: (persona: PersonaTypeENUM) => void) => {
    // Clear stale session data so DashboardScreen calls createSession (not restoreSession)
    secureLocalStorage.removeItem('session_id')
    secureLocalStorage.removeItem('conversation_id')
    secureLocalStorage.setItem('user_persona', PERSONA_API_VALUES[personaType])
    onNavigate(personaType)
  }, [])

  return {
    personas,
    currentDate,
    selectPersona,
  }
}
