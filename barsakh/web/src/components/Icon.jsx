const PATHS = {
  wave: 'M4 14c3-3 5-3 8 0s5 3 8 0M4 19c3-3 5-3 8 0s5 3 8 0M12 3v7',
  drop: 'M12 3c-4 5-6 8-6 11a6 6 0 0 0 12 0c0-3-2-6-6-11zM9 18l6-9',
  money: 'M7 17V9a5 5 0 0 1 10 0v8M4 17h16M12 17v4',
  bars: 'M5 4h14v16H5zM9 4v16M12 4v16M15 4v16',
  mind: 'M9 9a3 3 0 1 1 5 2.2c-1 .8-2 1.4-2 2.8M12 18v.5',
  family: 'M8 8a2.5 2.5 0 1 0 0-.1M16 8a2.5 2.5 0 1 0 0-.1M3 20c0-4 2-6 5-6s5 2 5 6M11 20c0-4 2-6 5-6s5 2 5 6',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  check: 'M5 12l5 5L20 7',
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  quote: 'M7 7h4v4c0 3-1 5-4 6M15 7h4v4c0 3-1 5-4 6',
}

export default function Icon({ name, className = 'size-6', strokeWidth = 2 }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
