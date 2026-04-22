import { motion } from 'framer-motion'
import { TrendingUp, Users, PieChart, BarChart3 } from 'lucide-react'
import DotGrid from '@/ui/reusables/DotGrid/DotGrid.tsx'
import ZebLogo from '@/assets/img-zeb.svg'
import DatabricksLogo from '@/assets/img-databricks-logo.svg'
import type { PersonaTypeENUM, PersonaMetaBO } from '@/types/filters/FilterBO.ts'
import { useLandingScreenVM } from './LandingScreen.vm.ts'

interface LandingScreenProps {
  onNavigate: (persona: PersonaTypeENUM) => void
}

const ICON_MAP = { TrendingUp, Users, PieChart, BarChart3 } as const

export default function LandingScreen({ onNavigate }: LandingScreenProps) {
  const { personas, currentDate, selectPersona } = useLandingScreenVM()

  function PersonaCard({ personaType, meta }: { personaType: PersonaTypeENUM; meta: PersonaMetaBO }) {
    const Icon = ICON_MAP[meta.icon]

    return (
      <button
        onClick={() => selectPersona(personaType, onNavigate)}
        className="group relative flex flex-col items-start gap-4 p-6 h-full rounded-xl border border-[#282332] bg-[#150F1F] text-left transition-all duration-200 cursor-pointer overflow-hidden hover:border-[#145D70]/40 hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-[#145D70]/40 focus:ring-offset-2 focus:ring-offset-slate-950"
        aria-label={`Select ${meta.label} persona - ${meta.side}`}
      >

        <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-[#FF5F46]/10 border border-[#FF5F46]/20 text-[#FF5F46]">
          <Icon size={24} strokeWidth={1.25} />
        </div>

        <div className="flex flex-col items-start gap-1.5">
          <h3 className="text-lg font-semibold text-gray-100 group-hover:text-white transition-colors">
            {meta.label}
          </h3>
          <span className={`text-[10px] font-semibold uppercase tracking-widest px-2.5 py-0.5 rounded-full ${
            meta.side === 'Sell-Side'
              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
              : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
          }`}>
            {meta.side}
          </span>
        </div>

        <p className="text-sm text-gray-500 leading-relaxed group-hover:text-gray-400 transition-colors line-clamp-2">
          {meta.description}
        </p>
      </button>
    )
  }

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen bg-[#080212] px-6 overflow-hidden">
      {/* Dot grid background — DBX-Deal style */}
      <DotGrid
        dotSize={2}
        gap={10}
        baseColor="#282332"
        activeColor="#ff5f46"
        proximity={150}
        shockRadius={200}
        shockStrength={4}
      />

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-[2] text-center mb-6"
      >
        <div className="flex items-center justify-center gap-4 mb-6">
          <img src={ZebLogo} alt="ZEB company logo" className="h-8" />
          <span className="text-gray-600 text-lg" aria-hidden="true">|</span>
          <img src={DatabricksLogo} alt="Databricks company logo" className="h-8" />
        </div>
        <div className="flex items-center justify-center gap-3 mb-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-accent-profit animate-pulse-glow" aria-hidden="true" />
          <h1 className="text-2xl font-extrabold tracking-wide text-gray-100 font-display">
            RFQ INTELLIGENCE AGENT
          </h1>
        </div>
        <p className="text-sm text-gray-500 font-mono tracking-wide">
          FICC &amp; Equities
        </p>
        <p className="text-gray-400 mt-8 text-base">
          Select your trading persona to get started
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="relative z-[2] grid grid-cols-4 gap-5 w-full max-w-6xl auto-rows-fr"
        role="group"
        aria-label="Trading persona selection"
      >
        {personas.map(([type, meta], i) => (
          <motion.div
            key={type}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 + i * 0.1 }}
          >
            <PersonaCard personaType={type} meta={meta} />
          </motion.div>
        ))}
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.7 }}
        className="relative z-[2] mt-12 text-xs text-gray-600 font-mono"
      >
        {currentDate}
      </motion.p>
    </div>
  )
}
