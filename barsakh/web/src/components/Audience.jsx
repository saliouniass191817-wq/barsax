import { useTranslation } from 'react-i18next'
import Photo from './Photo'
import Icon from './Icon'
import { IMAGES } from '../lib/images'

function Panel({ title, text, tips, img, className, bullet }) {
  return (
    <section className={`px-4 py-16 sm:px-10 sm:py-20 lg:px-14 ${className}`}>
      <div className="mx-auto max-w-xl">
        <Photo src={img} alt="" className="mb-8 aspect-[16/10] w-full rounded-3xl object-cover" />
        <h2 className="text-5xl font-extrabold">{title}</h2>
        <p className="mt-4 text-lg">{text}</p>
        <ul className="mt-6 space-y-3">
          {tips.map((tip) => (
            <li key={tip} className="flex gap-3">
              <span className={`mt-1 grid size-6 shrink-0 place-items-center rounded-full ${bullet}`}><Icon name="check" className="size-3.5" strokeWidth={3} /></span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default function Audience() {
  const { t } = useTranslation()
  return (
    <div id="jeunes" className="grid lg:grid-cols-2">
      <Panel title={t('audience.youngTitle')} text={t('audience.youngText')} tips={t('audience.youngTips', { returnObjects: true })}
        img={IMAGES.jeunes} className="bg-jaune text-ink" bullet="bg-ink text-jaune" />
      <Panel title={t('audience.parentsTitle')} text={t('audience.parentsText')} tips={t('audience.parentsTips', { returnObjects: true })}
        img={IMAGES.parents} className="bg-vert-fonce text-white" bullet="bg-white text-vert-fonce" />
    </div>
  )
}
