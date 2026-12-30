import type { Metadata } from 'next'
import React from 'react'
import { PodcastArt } from '../../components/site/Podcast'
import { Marquee, Wave } from '../../components/site/Marquee'
import { Arrow, ArrowLeft, JsonLd, Kick, Split } from '../../components/site/ui'
import { ARTICLE_CATEGORIES, PROFESSIONS, labelOf } from '../../lib/constants'
import { DEFAULT_FAQ, DEFAULT_STATS, DEFAULT_UNE, FORUM_ROOMS, MARQUEE_JOBS, SIX, TESTS_BY_CATEGORY } from '../../lib/defaults'
import { frDate, getHome, listArticles, listEpisodes, listMasterclasses, listProfessions, listVideos, mediaSrc, siteUrl } from '../../lib/payload'

export const metadata: Metadata = {
  title: { absolute: 'IA en santé : la communauté francophone des soignants' },
  description: 'Information, bancs d’essai, vidéos d’astuces, masterclass, podcast et forum sur l’IA en santé : la communauté francophone gratuite, par et pour les soignants.',
  alternates: { canonical: '/' },
}

const FALLBACK_VIDEOS = [
  ['Médecine générale', 'Dicter un courrier d’adressage entre deux patients'],
  ['Infirmiers', 'Préparer sa tournée : les transmissions en trois minutes'],
  ['Tous métiers', 'Retirer les données identifiantes avant de coller un texte'],
  ['Pharmacie', 'Transformer une recommandation en fiche conseil'],
  ['Infirmiers', 'Monter un support d’éducation thérapeutique'],
  ['Hôpital et cadres', 'Préparer une réunion de service à partir de ses notes'],
]

export default async function HomePage() {
  const now = new Date().toISOString()
  const [home, articles, videos, upcoming, episodes, professions] = await Promise.all([
    getHome(),
    listArticles({ limit: 4 }),
    listVideos(undefined, 12),
    listMasterclasses({ or: [{ startsAt: { greater_than_equal: now } }, { startsAt: { exists: false } }] }, 1),
    listEpisodes(undefined, 4),
    listProfessions(),
  ])

  const une = home?.une?.length ? home.une : DEFAULT_UNE
  const stats = home?.stats?.length ? home.stats : DEFAULT_STATS
  const faq = home?.faq?.length ? home.faq : DEFAULT_FAQ
  const l2 = home?.titleLine2 ?? 'entre soignants.'
  const next = upcoming[0]
  let k = 0

  const url = siteUrl()
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
          url,
        }}
      />

      {/* PREMIER ÉCRAN. Média : public/img/hero.jpg et public/media-site/hero-1080.mp4 / hero-720.mp4 */}
      <section className="hero" id="accueil">
        <div className="media" aria-hidden="true">
          <div className="kb">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <picture style={{ display: 'contents' }}>
              <source media="(max-width: 700px)" type="image/webp" srcSet="/img/hero-960.webp" />
              <source type="image/webp" srcSet="/img/hero.webp" />
              <img src="/img/hero.jpg" alt="" width={1536} height={1024} id="heroimg" fetchPriority="high" />
            </picture>
            <video id="herovid" muted loop playsInline preload="none" poster="/img/hero.webp" data-hd="/media-site/hero-1080.mp4" data-sd="/media-site/hero-720.mp4" />
          </div>
        </div>
        <p className="kick">{home?.kicker ?? 'La première communauté francophone'}</p>
        <h1 aria-label={`${home?.titleLine1 ?? 'L’IA en santé,'} ${l2}`}>
          <span className="l1" aria-hidden="true">
            {home?.titleLine1 ?? 'L’IA en santé,'}
          </span>
          <span className="l2" aria-hidden="true" id="l2">
            {l2.split(' ').map((word, wi) => (
              <React.Fragment key={wi}>
                {wi > 0 && ' '}
                <span className="wd">
                  {word.split('').map((c, ci) => (
                    <span className="ch" key={ci} style={{ ['--i' as string]: k++ }}>
                      {c}
                    </span>
                  ))}
                </span>
              </React.Fragment>
            ))}
          </span>
        </h1>
        <p className="lead">{home?.lead ?? 'Testée et discutée par celles et ceux qui soignent.'}</p>
        <div className="cta">
          <a className="btn b1 mag" href="/rejoindre">
            Rejoindre gratuitement
            <Arrow />
          </a>
          <a className="btn b2" href="#sommaire">
            Voir ce qu’on y trouve
          </a>
        </div>
        <ul className="une" aria-label="À la une">
          {une.map((u) => (
            <li key={u.title}>
              <a href={u.href}>
                <span>{u.kicker}</span>
                <b>{u.title}</b>
              </a>
            </li>
          ))}
        </ul>
        <div className="rubw" id="rubw">
          <ul className="rub" aria-label="Rubriques">
            {[0, 1, 2, 3].map((copy) =>
              SIX.map((r, i) => (
                <React.Fragment key={`${copy}-${r.href}`}>
                  {(i > 0 || copy > 0) && <li className={`sep${copy ? ' copy' : ''}`} aria-hidden="true" />}
                  <li className={copy ? 'copy' : undefined} aria-hidden={copy ? true : undefined}>
                    <a href={r.href} tabIndex={copy ? -1 : undefined}>
                      {r.title === 'Vidéos d’astuces' ? 'Astuces vidéo' : r.title}
                    </a>
                  </li>
                </React.Fragment>
              )),
            )}
          </ul>
        </div>
      </section>

      {/* CHIFFRES */}
      <section className="sec why t-paper" id="pourquoi">
        <div className="whyh">
          <Kick big={false}>Pourquoi maintenant</Kick>
          <Split text={home?.statsTitle ?? 'L’IA est déjà dans les cabinets et les services.'} em={home?.statsTitleEm ?? 'Reste à bien s’en servir.'} />
        </div>
        <div className="nums">
          {stats.map((s, i) => (
            <div className="rv" key={i} style={{ ['--d' as string]: i * 1.5 }}>
              <b>
                <span data-count={s.value}>{s.value}</span>
                <small>{s.unit}</small>
              </b>
              <i className="gauge" style={{ ['--v' as string]: s.gauge ?? 0.5 }} />
              <p>{s.text}</p>
              <cite>{s.source}</cite>
            </div>
          ))}
        </div>
      </section>

      <Marquee items={MARQUEE_JOBS} variant="sm" />

      {/* SIX RAISONS */}
      <section className="sec idx t-ink" id="sommaire">
        <Kick big={false}>Ce qu’on y trouve</Kick>
        <Split text="Six raisons d’y passer" em="chaque semaine." />
        <div className="wrap">
          <ol id="rows">
            {SIX.map((r) => (
              <li key={r.n}>
                <a data-img={r.img} href={r.href}>
                  <span className="cl">
                    <span className="n">{r.n}</span>
                  </span>
                  <span className="cl b">
                    <h3>{r.title}</h3>
                  </span>
                  <p>{r.text}</p>
                  <Arrow className="go" />
                </a>
              </li>
            ))}
          </ol>
          <div className="view" id="view" aria-hidden="true">
            {SIX.map((r, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={r.img} className={i === 0 ? 'on' : undefined} data-k={r.img} src={`/img/${r.img}.jpg`} alt="" loading="lazy" />
            ))}
            <span className="cap" id="cap">
              <b>01</b>Bancs d’essai
            </span>
          </div>
        </div>
      </section>

      {/* 01 BANCS D'ESSAI */}
      <section className="sec t-paper" id="bancs">
        <div className="two">
          <div>
            <Kick n="01">Bancs d’essai</Kick>
            <Split text="Quel outil," em="pour quelle tâche ?" className="h m" />
            <p className="sub rv">
              Chaque outil passe la même grille, sur de vraies tâches de soignants. Nous ne sommes liés à aucun éditeur, et nous disons aussi ce qui ne marche pas.
            </p>
            <div className="chips rv" role="group" aria-label="Catégorie d’outils" id="cats" data-tests={JSON.stringify(TESTS_BY_CATEGORY.map((c) => c.tests))}>
              {TESTS_BY_CATEGORY.map((c, i) => (
                <button key={c.label} type="button" data-i={i} aria-pressed={i === 0}>
                  {c.label}
                </button>
              ))}
            </div>
            <ul className="tests" id="tests" aria-live="polite">
              {TESTS_BY_CATEGORY[0].tests.map((t, i) => (
                <li key={t} style={{ ['--i' as string]: i }}>
                  {t}
                </li>
              ))}
            </ul>
            <p className="go2 rv">
              <a className="btn b3" href="/bancs-essai">
                Accéder aux bancs d’essai
                <Arrow />
              </a>
            </p>
          </div>
          <div>
            <figure className="ph rvi" data-par="26">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/bench.jpg" alt="Sur un bureau, une tablette et un ordinateur comparés côte à côte, une liste de contrôle à la main" loading="lazy" width={1100} height={733} />
            </figure>
            <div className="card rv" id="card">
              <header>
                <strong>Comment lire une fiche</strong>
                <span className="demo">Exemple, outil fictif</span>
              </header>
              {[
                ['Utilité clinique', 4],
                ['Fiabilité', 3],
                ['Données', 5],
                ['Prise en main', 4],
                ['Prix', 2],
              ].map(([label, v], i) => (
                <div className="sc" key={label} style={{ ['--i' as string]: i }}>
                  <span>{label}</span>
                  <i style={{ ['--v' as string]: Number(v) / 5 }} />
                  <b>
                    <span data-count={v}>{v}</span>/5
                  </b>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 02 FORUM */}
      <section className="sec t-white" id="forum">
        <div className="two rev">
          <div>
            <figure className="ph rvi" data-par="26">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/forum.jpg" alt="Une médecin et un infirmier discutent près d’une fenêtre, un café à la main" loading="lazy" width={1100} height={733} />
            </figure>
            <div className="asks" id="asks">
              <small>Le genre de questions qu’on s’y pose</small>
              <p style={{ ['--i' as string]: 0 }}>Quel outil pour dicter mes comptes rendus sans envoyer de données hors d’Europe ?</p>
              <p style={{ ['--i' as string]: 1 }}>Comment expliquez-vous à vos patients que vous utilisez une IA ?</p>
              <p style={{ ['--i' as string]: 2 }}>Vos meilleures consignes pour un courrier d’adressage ?</p>
            </div>
          </div>
          <div>
            <Kick n="02">Forum</Kick>
            <Split text="La réponse vient d’un confrère," em="pas d’une plaquette." className="h m" />
            <p className="sub rv">Des espaces par métier et par sujet. Une seule règle non négociable : aucune donnée de patient.</p>
            <div className="rooms rv">
              {FORUM_ROOMS.map((r) => (
                <a key={r} href="/forum">
                  {r}
                  <Arrow />
                </a>
              ))}
            </div>
            <p className="go2 rv">
              <a className="btn b3" href="/forum">
                Aller sur le forum
                <Arrow />
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* 03 VIDÉOS */}
      <section className="sec vids t-black" id="videos">
        <div className="pin">
          <div className="vh">
            <div>
              <Kick n="03">Vidéos d’astuces</Kick>
              <Split text="Une astuce," em="deux à trois minutes." className="h m" />
              <p className="sub rv">Filmées par des soignants, pensées pour être refaites dans la journée. Voici les premières au programme.</p>
            </div>
            <div className="vnav">
              <a className="btn b1" href="/videos">
                Voir toutes les vidéos
                <Arrow />
              </a>
              <div className="vprog" aria-hidden="true">
                <span id="vn">01</span>
                <i id="vp" />
                <span>{String(videos.length || 6).padStart(2, '0')}</span>
              </div>
              <button type="button" id="prev" aria-label="Vidéos précédentes">
                <ArrowLeft />
              </button>
              <button type="button" id="next" aria-label="Vidéos suivantes">
                <Arrow />
              </button>
            </div>
          </div>
          <div className="reel" id="reel" tabIndex={0} aria-label="Vidéos d’astuces">
            {(videos.length
              ? videos.map((v, i) => ({
                  key: String(v.id),
                  href: `/videos/${v.slug}`,
                  img: mediaSrc(v.poster, 'card')?.src ?? `/img/v${(i % 6) + 1}.jpg`,
                  audience: v.audience ?? 'Tous métiers',
                  dur: v.durationMinutes ? `${v.durationMinutes} min` : '2 à 3 min',
                  title: v.title,
                  soon: Boolean(v.comingSoon),
                }))
              : FALLBACK_VIDEOS.map(([a, t], i) => ({ key: t, href: '/videos', img: `/img/v${i + 1}.jpg`, audience: a, dur: '2 à 3 min', title: t, soon: true }))
            ).map((v, i) => (
              <article className="vc" key={v.key}>
                <a href={v.href} style={{ textDecoration: 'none', color: 'inherit', display: 'contents' }}>
                  <figure className="ph">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={v.img} alt="" loading="lazy" width={720} height={480} />
                    <span className="num" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    {v.soon && <span className="soon">Bientôt</span>}
                  </figure>
                  <p className="tag">
                    {v.audience} · {v.dur}
                  </p>
                  <h3>{v.title}</h3>
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 04 ACTUALITÉS */}
      <section className="sec news t-paper" id="actus">
        <Kick n="04">Actualités</Kick>
        <Split text="Ce qui change," em="et ce que ça change pour vous." />
        <p className="sub rv">Chaque information est datée et renvoie à sa source.</p>
        <ul>
          {articles.docs.map((a) => (
            <li className="rv" key={a.id}>
              <time dateTime={a.publishedAt}>{frDate(a.publishedAt)}</time>
              <span className="cat">{labelOf(ARTICLE_CATEGORIES, a.category)}</span>
              <div>
                <h3>
                  <a href={`/actualites/${a.slug}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                    {a.title}
                  </a>
                </h3>
                <p>{a.excerpt}</p>
              </div>
            </li>
          ))}
        </ul>
        {articles.docs.length === 0 && <p className="empty">Les premières actualités arrivent.</p>}
        <p className="go2 rv">
          <a className="btn b3" href="/actualites">
            Toutes les actualités
            <Arrow />
          </a>
        </p>
      </section>

      {/* 05 MASTERCLASS */}
      <section className="sec mc t-ink" id="masterclass">
        <div className="two">
          <div>
            <Kick n="05">Masterclass</Kick>
            <Split text="Une heure avec un praticien" em="qui s’y est mis." className="h m" />
            <p className="sub rv">En direct pour poser vos questions, puis en replay pour les membres.</p>
            <div className="next rv">
              <span className="tag">Prochaine séance</span>
              <h3>{next?.title ?? 'Consultation augmentée : ce qui marche vraiment'}</h3>
              <dl>
                <dt>Date</dt>
                <dd>{next?.startsAt ? frDate(next.startsAt, true) : 'Annoncée prochainement'}</dd>
                {next?.speakerName && (
                  <>
                    <dt>Avec</dt>
                    <dd>
                      {next.speakerName}
                      {next.speakerRole ? `, ${next.speakerRole}` : ''}
                    </dd>
                  </>
                )}
                <dt>Format</dt>
                <dd>En direct, en ligne, questions ouvertes</dd>
              </dl>
              <a className="btn b1" href={next ? `/masterclass/${next.slug}` : '/masterclass'}>
                Réserver ma place
                <Arrow />
              </a>
            </div>
          </div>
          <figure className="ph rvi" data-par="30">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mediaSrc(next?.cover, 'card')?.src ?? '/img/masterclass.jpg'} alt="Une médecin présente devant une douzaine de professionnels de santé" loading="lazy" width={1100} height={733} />
          </figure>
        </div>
      </section>

      {/* 06 PODCAST */}
      <section className="sec pod t-white" id="podcast">
        <div className="two rev">
          <div className="rv">
            <PodcastArt />
          </div>
          <div>
            <Kick n="06">Podcast</Kick>
            <Split text="Santé et IA," em="l’innovation médicale décryptée." className="h m" />
            <p className="sub rv">
              Une annonce, un outil ou une notion d’IA en santé, expliqués aux soignants avec les sources. Des épisodes courts, à écouter ici entre deux consultations.
            </p>
            <ol className="eps">
              {episodes.length === 0 && (
                <li className="rv">
                  <span className="n">01</span>
                  <h3>Les épisodes arrivent depuis Spotify.</h3>
                </li>
              )}
              {episodes.map((e, i) => (
                <li className="rv" key={e.id} style={{ ['--d' as string]: i }}>
                  <span className="n">{String(e.number).padStart(2, '0')}</span>
                  <h3>
                    <a href={`/podcast/${e.slug}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                      {e.title}
                    </a>
                  </h3>
                  <a className="st" href={`/podcast/${e.slug}`} aria-label={`Écouter : ${e.title}`}>
                    ▶ Écouter
                  </a>
                  <p>
                    {frDate(e.publishedAt)}
                    {e.durationMinutes ? ` · ${e.durationMinutes} min` : ''}
                  </p>
                </li>
              ))}
            </ol>
            <div className="foot rv">
              <a className="btn b3" href="/podcast">
                Écouter le podcast
                <Arrow />
              </a>
              <p>
                Un podcast du Dr Lounes Bensid, radiologue et cofondateur d’Elliacare. <a href="#elliacare">Les formations Elliacare</a> prennent le relais.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* MÉTIERS */}
      <section className="sec jobs t-paper" id="metiers">
        <Kick big={false}>Par métier</Kick>
        <Split text="L’IA en santé," em="vue depuis votre exercice." />
        <p className="sub rv">Un guide par métier : les cas d’usage, les outils testés, les discussions du forum et les vidéos qui vous concernent.</p>
        <div className="g">
          {(professions.length ? professions : PROFESSIONS.slice(0, 8).map((p) => ({ id: p.value, name: p.label, slug: '' }))).slice(0, 8).map((p, i) => (
            <a className="rv" key={p.id} href={p.slug ? `/metiers/${p.slug}` : '/metiers'}>
              <span>
                <small>{String(i + 1).padStart(2, '0')}</small>
                {p.name}
              </span>
              <Arrow />
            </a>
          ))}
        </div>
      </section>

      {/* CHARTE */}
      <section className="sec rules t-ink" id="charte">
        <Kick big={false}>La charte</Kick>
        <h2 className="big" id="lit" aria-label="L’IA assiste. Le clinicien décide.">
          {['L’IA assiste.', 'Le clinicien décide.'].map((line, li) => (
            <span key={line} className={li ? 'o' : undefined} aria-hidden="true">
              {line.split(' ').map((t, ti) => (
                <React.Fragment key={ti}>
                  {ti > 0 && ' '}
                  <span className="lw">{t}</span>
                </React.Fragment>
              ))}
            </span>
          ))}
        </h2>
        <ul>
          <li className="rv">
            <strong>Aucune donnée de patient</strong>Ni sur le forum, ni dans les exemples, ni dans les exercices.
          </li>
          <li className="rv" style={{ ['--d' as string]: 1 }}>
            <strong>Indépendance</strong>Aucun banc d’essai payé par un éditeur. Les liens d’intérêt sont affichés.
          </li>
          <li className="rv" style={{ ['--d' as string]: 2 }}>
            <strong>Pas de promesse magique</strong>Les gains dépendent de l’usage, des données et de l’organisation.
          </li>
          <li className="rv" style={{ ['--d' as string]: 3 }}>
            <strong>Des sources, toujours</strong>Chaque chiffre est daté et renvoie à son origine.
          </li>
        </ul>
      </section>

      {/* QUESTIONS */}
      <section className="sec faq t-paper" id="faq">
        <div className="g">
          <div>
            <Kick big={false}>Questions fréquentes</Kick>
            <Split text="L’essentiel," em="sans détour." className="h m" />
          </div>
          <div className="rv">
            {faq.map((f, i) => (
              <details key={f.question} open={i === 0}>
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Marquee items={['Bancs d’essai', 'Forum', 'Vidéos d’astuces', 'Actualités', 'Masterclass', 'Podcast']} variant="o" dir="right" />

      {/* REJOINDRE */}
      <section className="sec join t-ac" id="rejoindre">
        <div className="w">
          <div>
            <Kick big={false} style={{ color: 'var(--acfg)' }}>
              Rejoindre
            </Kick>
            <Split text="Votre place est gratuite." em="Il ne manque que vous." />
            <p className="sub rv">Une adresse, votre métier, et vous recevez chaque semaine le banc d’essai, l’astuce et l’actualité qui vous concernent.</p>
          </div>
          <form className="rv" action="/rejoindre" method="get">
            <label htmlFor="mail">
              Adresse e-mail professionnelle
              <input id="mail" name="email" type="email" autoComplete="email" placeholder="prenom.nom@exemple.fr" required />
            </label>
            <label htmlFor="job">
              Votre métier
              <select id="job" name="metier" defaultValue="medecin-generaliste">
                {PROFESSIONS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
            <button className="btn b3" type="submit">
              Rejoindre la communauté
              <Arrow />
            </button>
          </form>
        </div>
      </section>
    </>
  )
}
