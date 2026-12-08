import { useTranslation } from 'react-i18next'
import { Container } from '../components/Section'
import TestimonialForm from '../components/TestimonialForm'
import { VoicesList } from '../components/VoicesPreview'
import useTemoignages from '../hooks/useTemoignages'

export default function Temoignages() {
  const { t } = useTranslation()
  const state = useTemoignages(50)
  return (
    <>
      <section className="bg-gradient-to-b from-abyss to-night pt-32 pb-16 text-white">
        <Container>
          <h1 className="text-6xl font-black sm:text-7xl">{t('voices.title')}</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/75">{t('voices.lead')}</p>
        </Container>
      </section>

      <section className="py-16">
        <Container><VoicesList {...state} /></Container>
      </section>

      <section id="formulaire" className="bg-sable-2 py-16 sm:py-24">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <h2 className="text-5xl font-extrabold">{t('form.title')}</h2>
            <p className="mt-4 text-lg text-soft">{t('form.lead')}</p>
          </div>
          <TestimonialForm />
        </Container>
      </section>
    </>
  )
}
