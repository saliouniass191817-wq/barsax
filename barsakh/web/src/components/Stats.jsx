import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Section from './Section'

const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')

// Compteur animé qui démarre quand le chiffre arrive à l'écran
function Counter({ value }) {
  const ref = useRef(null)
  const [n, setN] = useState(value)
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    let raf
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const tick = (t) => {
        const p = Math.min((t - t0) / 1300, 1)
        setN(Math.round(value * (1 - (1 - p) ** 3)))
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }, { threshold: 0.5 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [value])
  return <span ref={ref} className="tabular-nums">{fmt(n)}</span>
}

export default function Stats() {
  const { t } = useTranslation()
  const rows = t('stats.rows', { returnObjects: true })
  const max = Math.max(...rows.map((r) => r.value))

  return (
    <Section id="chiffres" title={t('stats.title')} lead={t('stats.lead')} className="bg-sable-2">
      <div className="mt-12 grid gap-6">
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 md:grid-cols-[16rem_1fr_7rem]">
            <span className="font-semibold">{r.label}</span>
            <div className="col-span-2 row-start-2 h-9 overflow-hidden rounded-lg bg-ligne/60 md:col-span-1 md:row-start-auto">
              <div className={`bar-grow h-full rounded-lg ${r.danger ? 'bg-rouge' : 'bg-vert'}`} style={{ width: `${(r.value / max) * 100}%` }} />
            </div>
            <span className={`text-right font-display text-3xl font-extrabold whitespace-nowrap ${r.danger ? 'text-rouge' : ''}`}><Counter value={r.value} /></span>
          </div>
        ))}
      </div>
      <p className="mt-8 max-w-3xl text-sm text-soft">{t('stats.source')}</p>
    </Section>
  )
}
