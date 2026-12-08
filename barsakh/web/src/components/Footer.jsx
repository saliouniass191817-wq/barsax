import { useTranslation } from 'react-i18next'
import { Container } from './Section'

const LINKS = [
  ['Caminando Fronteras', 'https://caminandofronteras.org'],
  ['OIM — Organisation internationale pour les migrations', 'https://www.iom.int'],
  ['CICR — Rétablissement des liens familiaux', 'https://familylinks.icrc.org'],
]

export default function Footer() {
  const { t } = useTranslation()
  return (
    <footer className="bg-abyss py-16 text-white/75">
      <Container>
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <p className="font-display text-3xl font-black text-white">Barça <span className="text-jaune">ou</span> Barsakh</p>
            <p className="mt-3">{t('footer.about')}</p>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-white">{t('footer.more')}</h3>
            <ul className="mt-3 space-y-2">
              {LINKS.map(([l, href]) => (
                <li key={href}><a href={href} target="_blank" rel="noreferrer" className="underline decoration-white/30 underline-offset-4 hover:text-white hover:decoration-jaune">{l}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-white">{t('footer.missingTitle')}</h3>
            <p className="mt-3">{t('footer.missingText')}</p>
          </div>
        </div>
        <p className="mt-12 border-t border-white/10 pt-6 text-sm text-white/50">© {new Date().getFullYear()} Barça ou Barsakh · {t('footer.note')}</p>
      </Container>
    </footer>
  )
}
