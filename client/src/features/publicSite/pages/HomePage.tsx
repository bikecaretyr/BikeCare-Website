import { BookingSection } from '../components/BookingSection'
import { BranchesSection } from '../components/BranchesSection'
import { ContactSection } from '../components/ContactSection'
import { HeroSection } from '../components/HeroSection'
import { ServicesSection } from '../components/ServicesSection'
import { TrackSection } from '../components/TrackSection'
import { WhyUsSection } from '../components/WhyUsSection'

export function HomePage() {
  return (
    <>
      <HeroSection />
      <ServicesSection />
      <BookingSection />
      <TrackSection />
      <BranchesSection />
      <WhyUsSection />
      <ContactSection />
    </>
  )
}
