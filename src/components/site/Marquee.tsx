import React from 'react'

/** Bandeau défilant. Le contenu est répété côté serveur ; le script ne fait que le déplacer. */
export function Marquee({ items, variant, dir = 'left' }: { items: string[]; variant: 'sm' | 'o'; dir?: 'left' | 'right' }) {
  const parts = variant === 'o' ? 4 : 2
  const cls = variant === 'o' ? 'mqw o' : 'mqw sm t-ac'
  return (
    <div className={cls} aria-hidden="true">
      <div className="mq" data-parts={parts} data-dir={dir}>
        {Array.from({ length: parts }).flatMap((_, k) => items.map((t, i) => <span key={`${k}-${i}`}>{t}</span>))}
      </div>
    </div>
  )
}

/** Onde sonore décorative du podcast (barres calculées une fois, côté serveur). */
export function Wave({ n = 48 }: { n?: number }) {
  return (
    <span className="wave" id="wave" aria-hidden="true">
      {Array.from({ length: n }).map((_, i) => {
        const h = 22 + Math.round(70 * Math.abs(Math.sin(i * 0.47) * Math.cos(i * 0.21 + 1)))
        const style = { ['--h' as string]: h, ['--s' as string]: (0.5 + ((i * 37) % 9) / 10).toFixed(2), ['--o' as string]: (((i * 53) % 10) / 10).toFixed(2) }
        return <i key={i} style={style} />
      })}
    </span>
  )
}
