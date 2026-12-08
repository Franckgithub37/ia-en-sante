'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/**
 * Toutes les animations du site (portées de la maquette validée).
 * Chaque effet ne s'active que si ses éléments sont présents sur la page.
 * Sans JavaScript ou avec « mouvement réduit », la page reste complète et lisible.
 */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T | null
const all = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => Array.from(c.querySelectorAll<T & Element>(s)) as T[]

function useMenu() {
  const pathname = usePathname()
  useEffect(() => {
    const burger = $('burger')
    const menu = $('menu')
    const scrim = $('scrim')
    const closeB = $('close')
    if (!burger || !menu || !scrim || !closeB) return
    const ac = new AbortController()
    const o = { signal: ac.signal }
    const root = document.documentElement
    const setMenu = (open: boolean) => {
      menu.classList.toggle('open', open)
      scrim.classList.toggle('on', open)
      if (open) menu.removeAttribute('inert')
      else menu.setAttribute('inert', '')
      burger.setAttribute('aria-expanded', open ? 'true' : 'false')
      root.style.overflow = open ? 'hidden' : ''
      if (open) setTimeout(() => closeB.focus(), 90)
      else if (document.activeElement && menu.contains(document.activeElement)) burger.focus()
    }
    setMenu(false)
    burger.addEventListener('click', () => setMenu(true), o)
    closeB.addEventListener('click', () => { setMenu(false); burger.focus() }, o)
    scrim.addEventListener('click', () => setMenu(false), o)
    menu.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) setMenu(false) }, o)
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus() } }, o)
    let tx: number | null = null
    menu.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX }, { ...o, passive: true })
    menu.addEventListener('touchmove', (e) => { if (tx !== null && e.touches[0].clientX - tx > 70) { tx = null; setMenu(false) } }, { ...o, passive: true })
    return () => { ac.abort(); root.style.overflow = '' }
  }, [pathname])
}

export function Effects() {
  useMenu()
  const pathname = usePathname()

  useEffect(() => {
    const d = document
    const w = window
    const root = d.documentElement
    const motion = root.classList.contains('js')
    const fine = w.matchMedia('(hover: hover) and (pointer: fine)').matches
    const ac = new AbortController()
    const o = { signal: ac.signal }
    const observers: IntersectionObserver[] = []
    const timers: number[] = []
    let alive = true
    const raf = (fn: FrameRequestCallback) => { if (alive) requestAnimationFrame(fn) }

    const top = $('top')
    const hero = $('accueil')
    const menu = $('menu')

    // ---------- compteurs ----------
    const count = (el: HTMLElement) => {
      const end = Number(el.getAttribute('data-count'))
      const t0 = performance.now()
      const dur = end > 20 ? 2000 : 1300
      const run = (t: number) => {
        const p = clamp((t - t0) / dur, 0, 1)
        el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 4))))
        if (p < 1) raf(run)
      }
      run(t0)
    }
    if (motion) all<HTMLElement>('[data-count]').forEach((el) => { el.textContent = '0' })

    // ---------- six raisons : image qui suit la rubrique ----------
    const view = $('view')
    const rows = $('rows')
    const cap = $('cap')
    let curK = view?.querySelector('img.on')?.getAttribute('data-k') ?? ''
    const setView = (a: HTMLElement | null) => {
      if (!a || !view || !cap) return
      const k = a.dataset.img
      if (!k || k === curK) return
      curK = k
      all<HTMLImageElement>('img', view).forEach((im) => { im.classList.toggle('prev', im.classList.contains('on')); im.classList.remove('on') })
      const im = view.querySelector<HTMLImageElement>(`img[data-k="${k}"]`)
      if (!im) return
      im.classList.remove('prev')
      void im.offsetWidth
      im.classList.add('on')
      cap.innerHTML = `<b>${a.querySelector('.n')?.textContent ?? ''}</b>${a.querySelector('h3')?.textContent ?? ''}`
    }
    rows?.addEventListener('pointerover', (e) => setView((e.target as Element).closest('a')), o)
    rows?.addEventListener('focusin', (e) => setView((e.target as Element).closest('a')), o)

    // ---------- apparitions ----------
    let lastRowY = 0
    const revealSel = '.rv,.sp,.rvi,#rows li,.asks,.card'
    if (motion && 'IntersectionObserver' in w) {
      const io = new IntersectionObserver(
        (es) => {
          es.forEach((en) => {
            if (!en.isIntersecting) return
            const el = en.target as HTMLElement
            io.unobserve(el)
            el.classList.add('in')
            if ((el.parentNode as HTMLElement)?.id === 'rows' && w.scrollY >= lastRowY) { lastRowY = w.scrollY; setView(el.querySelector('a')) }
            all<HTMLElement>('[data-count]', el).forEach(count)
            if (el.hasAttribute('data-count')) count(el)
          })
        },
        { threshold: 0.18, rootMargin: '0px 0px -7% 0px' },
      )
      observers.push(io)
      all(revealSel).forEach((el) => io.observe(el))
    } else {
      all(revealSel).forEach((el) => el.classList.add('in'))
      all<HTMLElement>('[data-count]').forEach((el) => { el.textContent = el.getAttribute('data-count') })
    }

    // ---------- premier écran ----------
    const himg = $<HTMLImageElement>('heroimg')
    const hvid = $<HTMLVideoElement>('herovid')
    let started = false
    const startVideo = () => {
      if (!motion || !hvid || !hero) return
      const src = hvid.getAttribute(w.innerWidth < 900 ? 'data-sd' : 'data-hd')
      if (!src) return
      hvid.addEventListener('playing', () => hero.classList.add('vid'), { once: true, signal: ac.signal })
      hvid.addEventListener('error', () => hvid.remove(), { once: true, signal: ac.signal })
      hvid.src = src
      hvid.load()
      hvid.play()?.catch(() => {})
    }
    const go = () => {
      if (started || !hero) return
      started = true
      hero.classList.add('go')
      top?.classList.add('go')
      timers.push(w.setTimeout(startVideo, 2300))
    }
    if (hero && motion) {
      if (himg?.complete && himg.naturalWidth) raf(go)
      else { himg?.addEventListener('load', go, o); himg?.addEventListener('error', go, o) }
      timers.push(w.setTimeout(go, 1600))
      if (fine) {
        hero.addEventListener('pointermove', (e) => {
          const r = hero.getBoundingClientRect()
          hero.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
          hero.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
        }, o)
        hero.addEventListener('pointerleave', () => { hero.style.setProperty('--mx', '0'); hero.style.setProperty('--my', '0') }, o)
      }
      if (hvid && 'IntersectionObserver' in w) {
        const hio = new IntersectionObserver((es) => { if (!hvid.src) return; if (es[0].isIntersecting) hvid.play()?.catch(() => {}); else hvid.pause() }, { threshold: 0.05 })
        hio.observe(hero)
        observers.push(hio)
      }
    } else {
      top?.classList.add('go')
    }

    // ---------- emplacements vidéo (data-video sur une figure) ----------
    if (motion && 'IntersectionObserver' in w) {
      const vio = new IntersectionObserver(
        (es) => {
          es.forEach((en) => {
            const f = en.target as HTMLElement
            let v = f.querySelector('video')
            if (en.isIntersecting && !v) {
              v = d.createElement('video')
              v.muted = true
              v.loop = true
              v.playsInline = true
              v.setAttribute('playsinline', '')
              v.src = f.getAttribute('data-video') ?? ''
              v.addEventListener('playing', () => f.classList.add('playing'), { once: true })
              f.insertBefore(v, f.querySelector('img')?.nextSibling ?? null)
            }
            if (v) { if (en.isIntersecting) v.play()?.catch(() => {}); else v.pause() }
          })
        },
        { threshold: 0.25 },
      )
      observers.push(vio)
      all<HTMLElement>('[data-video]').forEach((f) => { if (f.getAttribute('data-video')) vio.observe(f) })
    }

    // ---------- bande des rubriques : défilement lent ----------
    const rubw = $('rubw')
    const rubDur = () => {
      const rub = rubw?.querySelector<HTMLElement>('.rub')
      if (rubw && rub) rubw.style.setProperty('--dur', Math.max(18, Math.round(rub.scrollWidth / 2 / 38)) + 's')
    }
    if (motion && rubw) {
      rubw.classList.add('run')
      rubDur()
      w.addEventListener('resize', rubDur, o)
      d.fonts?.ready.then(rubDur)
    }

    // ---------- bandeaux défilants (vitesse liée au défilement) ----------
    const mqs = all<HTMLElement>('.mq').map((el) => ({ el, x: 0, half: 0, on: false, dir: el.dataset.dir === 'right' ? 1 : -1, parts: Number(el.dataset.parts || 2) }))
    const mqSize = () => mqs.forEach((m) => { m.half = m.el.scrollWidth / m.parts })
    let lastY = w.scrollY
    let vel = 0
    let mqRun = false
    const mqTick = () => {
      const y = w.scrollY
      vel += (y - lastY - vel) * 0.12
      lastY = y
      let any = false
      mqs.forEach((m) => {
        if (!m.on || !m.half) return
        any = true
        const sign = Math.abs(vel) > 0.6 ? (vel > 0 ? 1 : -1) : 1
        m.x += m.dir * sign * (0.9 + Math.min(18, Math.abs(vel)) * 0.5)
        if (m.x <= -m.half) m.x += m.half
        if (m.x > 0) m.x -= m.half
        m.el.style.transform = `translate3d(${m.x.toFixed(1)}px,0,0)`
      })
      if (any) raf(mqTick)
      else mqRun = false
    }
    if (motion && mqs.length && 'IntersectionObserver' in w) {
      const mio = new IntersectionObserver((es) => {
        es.forEach((en) => mqs.forEach((m) => { if (m.el.parentNode === en.target) m.on = en.isIntersecting }))
        if (!mqRun && mqs.some((m) => m.on)) { mqRun = true; lastY = w.scrollY; raf(mqTick) }
      })
      observers.push(mio)
      mqs.forEach((m) => mio.observe(m.el.parentNode as Element))
    }

    // ---------- bancs d'essai : catégories de l'accueil ----------
    const cats = $('cats')
    const tests = $('tests')
    if (cats && tests) {
      const data = JSON.parse(cats.dataset.tests || '[]') as string[][]
      cats.addEventListener('click', (e) => {
        const b = (e.target as Element).closest('button')
        if (!b) return
        all('button', cats).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'))
        tests.innerHTML = (data[Number(b.dataset.i)] ?? []).map((t, i) => `<li style="--i:${i}">${t}</li>`).join('')
      }, o)
    }

    // ---------- filtres des pages liste (bancs d'essai, actualités) ----------
    all<HTMLElement>('[data-filter]').forEach((group) => {
      const target = $(group.dataset.filter!)
      if (!target) return
      group.addEventListener('click', (e) => {
        const b = (e.target as Element).closest<HTMLButtonElement>('button')
        if (!b) return
        all('button', group).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'))
        const v = b.dataset.v
        all<HTMLElement>('[data-cat]', target).forEach((it) => { it.hidden = Boolean(v) && it.dataset.cat !== v })
      }, o)
    })

    // ---------- podcast : onde sonore ----------
    const wave = $('wave')
    if (wave && 'IntersectionObserver' in w) {
      const pio = new IntersectionObserver((es) => wave.closest('.pod')?.classList.toggle('live', es[0].isIntersecting), { threshold: 0.2 })
      pio.observe(wave)
      observers.push(pio)
    }

    // ---------- vidéos : défilement horizontal épinglé (ordinateur) ou balayage ----------
    const vids = $('videos')
    const reel = $('reel')
    let pinok = false
    let travel = 0
    const slide = (dir: number) => reel?.scrollBy({ left: dir * Math.min(reel.clientWidth * 0.8, 720), behavior: 'smooth' })
    $('prev')?.addEventListener('click', () => slide(-1), o)
    $('next')?.addEventListener('click', () => slide(1), o)
    reel?.addEventListener('keydown', (e) => { if (pinok) return; if (e.key === 'ArrowRight') slide(1); if (e.key === 'ArrowLeft') slide(-1) }, o)

    // ---------- défilement ----------
    const bar0 = $('bar0')
    const dock = $('dock')
    const join = $('rejoindre')
    const wm = $('wm')
    const lit = $('lit')
    const litW = lit ? all<HTMLElement>('.lw', lit) : []
    const pars = motion && fine ? all<HTMLElement>('[data-par]') : []
    let heroH = 0
    let docH = 1
    let prevY = w.scrollY
    let ticking = false

    const layout = () => {
      const want = Boolean(vids && reel && motion && fine && w.innerWidth >= 1024 && w.innerHeight >= 620)
      if (want !== pinok) {
        pinok = want
        root.classList.toggle('pinok', want)
        if (!want) { vids?.style.removeProperty('--travel'); reel?.style.removeProperty('--x') }
      }
      if (pinok && reel && vids) { travel = Math.max(0, reel.scrollWidth - w.innerWidth); vids.style.setProperty('--travel', travel + 'px') }
      mqSize()
      heroH = hero?.offsetHeight ?? 0
      docH = d.documentElement.scrollHeight - w.innerHeight
    }

    const frame = () => {
      ticking = false
      const y = w.scrollY
      const vh = w.innerHeight
      if (bar0) bar0.style.transform = `scaleX(${clamp(y / (docH || 1), 0, 1).toFixed(4)})`
      top?.classList.toggle('solid', y > 40)
      if (top && !menu?.classList.contains('open')) {
        const limit = Math.max(heroH * 0.6, 240)
        top.classList.toggle('hide', y > limit && y > prevY + 2 ? true : y < prevY - 2 ? false : top.classList.contains('hide'))
      }
      prevY = y
      if (dock) {
        const jr = join?.getBoundingClientRect()
        dock.classList.toggle('on', y > Math.max(heroH * 0.85, 320) && (!jr || jr.top > vh * 0.9) && !d.querySelector('[data-no-dock]'))
      }
      if (!motion) return
      if (hero && y < heroH) hero.style.setProperty('--sp', (y / heroH).toFixed(3))
      if (pinok && vids && reel) {
        const r = vids.getBoundingClientRect()
        const p = clamp(-r.top / (r.height - vh || 1), 0, 1)
        reel.style.setProperty('--x', (p * travel).toFixed(1))
        const total = reel.children.length || 1
        $('vp')?.style.setProperty('--p', p.toFixed(3))
        const vn = $('vn')
        if (vn) vn.textContent = String(1 + Math.min(total - 1, Math.floor(p * total))).padStart(2, '0')
      }
      if (lit && litW.length) {
        const lr = lit.getBoundingClientRect()
        if (lr.top < vh && lr.bottom > 0) {
          const lp = clamp((vh * 0.92 - lr.top) / (vh * 0.62), 0, 1) * (litW.length + 0.5)
          litW.forEach((el, i) => el.style.setProperty('--o', clamp(lp - i, 0, 1).toFixed(2)))
        }
      }
      pars.forEach((f) => {
        const r = f.getBoundingClientRect()
        if (r.bottom < -80 || r.top > vh + 80) return
        f.style.setProperty('--py', ((((r.top + r.height / 2) - vh / 2) / vh) * -Number(f.dataset.par)).toFixed(1))
      })
      if (wm) {
        const wr = wm.getBoundingClientRect()
        if (wr.top < vh) wm.style.setProperty('--o', clamp((vh - wr.top) / (wr.height * 1.1), 0, 1).toFixed(3))
      }
    }
    const onScroll = () => { if (!ticking) { ticking = true; raf(frame) } }
    w.addEventListener('scroll', onScroll, { ...o, passive: true })
    w.addEventListener('resize', () => { layout(); onScroll() }, o)
    w.addEventListener('load', () => { layout(); onScroll() }, o)
    d.fonts?.ready.then(() => { if (alive) { layout(); onScroll() } })
    layout()
    frame()

    // ---------- boutons aimantés ----------
    if (fine && motion) {
      all<HTMLElement>('.mag').forEach((b) => {
        b.addEventListener('pointermove', (e) => {
          const r = b.getBoundingClientRect()
          b.style.translate = `${((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1)}px`
        }, o)
        b.addEventListener('pointerleave', () => { b.style.translate = '' }, o)
      })
    }

    return () => {
      alive = false
      ac.abort()
      observers.forEach((x) => x.disconnect())
      timers.forEach((t) => clearTimeout(t))
      root.classList.remove('pinok')
    }
  }, [pathname])

  return null
}
