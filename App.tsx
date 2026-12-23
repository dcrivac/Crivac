import { MotionConfig } from 'framer-motion'
import { Toaster } from 'sonner'
import { Navigation } from './components/Navigation'
import { HeroSection } from './components/HeroSection'
import { AboutSection } from './components/AboutSection'
import { SkillsSection } from './components/SkillsSection'
import { ProjectsSection } from './components/ProjectsSection'
import { ContactSection } from './components/ContactSection'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="dark min-h-screen bg-black text-white">
        <Toaster position="top-right" theme="dark" richColors />
        <Navigation />
        <main className="overflow-x-clip">
          <HeroSection />
          <AboutSection />
          <SkillsSection />
          <ProjectsSection />
          <ContactSection />
        </main>
      </div>
    </MotionConfig>
  )
}