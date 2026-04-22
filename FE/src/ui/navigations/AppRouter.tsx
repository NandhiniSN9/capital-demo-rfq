import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import LandingScreen from '@/ui/screens/LandingScreen/LandingScreen.tsx'
import DashboardScreen from '@/ui/screens/DashboardScreen/DashboardScreen.tsx'
import type { PersonaTypeENUM } from '@/types/filters/FilterBO.ts'

function RfqFlow() {
  const [persona, setPersona] = useState<PersonaTypeENUM | null>(null)

  return (
    <AnimatePresence mode="wait">
      {persona === null ? (
        <motion.div
          key="landing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="h-screen"
        >
          <LandingScreen
            onNavigate={(p) => setPersona(p)}
          />
        </motion.div>
      ) : (
        <motion.div
          key="dashboard"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="h-screen"
        >
          <DashboardScreen
            persona={persona}
            onLogout={() => setPersona(null)}
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function AppRouter() {
  return (
    <BrowserRouter basename="/rfq">
      <Routes>
        <Route path="/" element={<RfqFlow />} />
        <Route path="/rfq/*" element={<RfqFlow />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
