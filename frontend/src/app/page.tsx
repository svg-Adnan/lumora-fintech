import { Nav } from '@/components/Nav'
import { Hero } from '@/components/Hero'
import { Stats } from '@/components/Stats'
import { Features } from '@/components/Features'
import { HowItWorks, Security } from '@/components/Security'
import { Pricing } from '@/components/Pricing'
import { About } from '@/components/About'
import { Faq } from '@/components/Faq'
import { Contact } from '@/components/Contact'
import { Footer } from '@/components/Footer'

export default function Home() {
  return (
    <>
      <Nav />
      <main id="main">
        <Hero />
        <Stats />
        <Features />
        <HowItWorks />
        <Security />
        <Pricing />
        <About />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
