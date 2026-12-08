import { useTranslation } from 'react-i18next'
import { Container } from './Section'

export default function Quote() {
  const { t } = useTranslation()
  return (
    <section className="bg-night py-20 text-white sm:py-28">
      <Container>
        <div className="max-w-4xl">
          <blockquote className="font-display text-5xl leading-[1.05] font-extrabold sm:text-6xl lg:text-7xl">
            <span className="text-jaune">{t('quote.line1')}</span><br />{t('quote.line2')}
          </blockquote>
          <p className="mt-6 max-w-2xl text-lg text-white/70">{t('quote.text')}</p>
        </div>
      </Container>
    </section>
  )
}
