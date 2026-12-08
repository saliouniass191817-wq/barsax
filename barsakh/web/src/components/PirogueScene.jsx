import { useMemo } from 'react'

// Scène illustrée : nuit, lune, houle et pirogue peinte aux couleurs du Sénégal
export default function PirogueScene({ className = '' }) {
  const { stars, people } = useMemo(() => {
    let seed = 7
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const stars = Array.from({ length: 70 }, () => ({
      x: rnd() * 1200, y: rnd() * 230, r: rnd() * 1.4 + 0.3, o: rnd() * 0.6 + 0.2,
    }))
    const people = Array.from({ length: 24 }, (_, i) => {
      const h = 15 + rnd() * 8
      return { x: 448 + i * 13 + rnd() * 4, h }
    })
    return { stars, people }
  }, [])

  const wave = (y, a) => {
    let d = `M0 ${y}`
    for (let x = 0; x <= 1200; x += 60) d += ` Q${x + 30} ${y - a} ${x + 60} ${y}`
    return `${d} V460 H0Z`
  }

  return (
    <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className={className}
      role="img" aria-label="Une pirogue peinte seule sur l'océan, la nuit">
      <defs>
        <radialGradient id="moon"><stop offset="0" stopColor="#fff7d6" /><stop offset="1" stopColor="#f5e3a0" /></radialGradient>
        <radialGradient id="glow"><stop offset="0" stopColor="#f5e3a0" stopOpacity=".35" /><stop offset="1" stopColor="#f5e3a0" stopOpacity="0" /></radialGradient>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#123a5c" /><stop offset="1" stopColor="#04111d" /></linearGradient>
      </defs>
      {stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={s.o} />)}
      <circle cx="930" cy="110" r="110" fill="url(#glow)" />
      <circle cx="930" cy="110" r="44" fill="url(#moon)" />
      <path d="M610 300 L1040 300 L980 460 L700 460Z" fill="#f5e3a0" opacity=".07" />
      <path d={wave(300, 10)} fill="url(#sea)" />
      <g transform="translate(600 318) scale(1.55) translate(-600 -318)">
        <g className="boat-bob">
          {people.map((p, i) => (
            <g key={i} fill="#0a1622">
              <circle cx={p.x} cy={314 - p.h} r="5" />
              <rect x={p.x - 5} y={314 - p.h + 4} width="10" height={p.h + 2} rx="4" />
            </g>
          ))}
          <path d="M380 312 C420 318 700 318 780 304 L800 290 C790 330 760 352 700 356 L470 356 C420 352 390 336 380 312Z" fill="#0a8f4a" />
          <path d="M386 322 C440 330 720 330 792 312 L788 322 C720 342 450 342 392 334Z" fill="#f5c400" />
          <path d="M398 338 C460 346 700 346 778 330 L770 340 C700 356 470 356 404 348Z" fill="#e03a2f" />
          <path d="M380 312 C384 300 376 286 360 278 L384 300Z" fill="#0a8f4a" />
          <path d="M800 290 C808 280 822 276 836 278 L806 296Z" fill="#0a8f4a" />
          <g fill="#fff" opacity=".9">{[520, 560, 600, 640].map((x) => <circle key={x} cx={x} cy="344" r="3" />)}</g>
        </g>
      </g>
      <path d={wave(352, 12)} fill="#0b2c47" opacity=".95" />
      <path d={wave(392, 16)} fill="#082238" />
      <path d={wave(430, 14)} fill="#051827" />
    </svg>
  )
}
