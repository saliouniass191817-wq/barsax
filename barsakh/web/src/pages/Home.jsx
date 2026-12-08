import Hero from '../components/Hero'
import RouteSection from '../components/RouteSection'
import Stats from '../components/Stats'
import Risks from '../components/Risks'
import Quote from '../components/Quote'
import Gallery from '../components/Gallery'
import Audience from '../components/Audience'
import VoicesPreview from '../components/VoicesPreview'

export default function Home() {
  return (
    <>
      <Hero />
      <RouteSection />
      <Stats />
      <Risks />
      <Quote />
      <Gallery />
      <Audience />
      <VoicesPreview />
    </>
  )
}
