import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'
import { SideJoin } from '../../../../components/site/Related'
import { RichText } from '../../../../components/site/RichText'
import { Arrow, Img, JsonLd, PageHead } from '../../../../components/site/ui'
import { MembersWall } from '../../../../components/site/MembersWall'
import { embedUrl, getMember } from '../../../../lib/member'
import { getVideo, mediaSrc, siteUrl } from '../../../../lib/payload'
import { breadcrumbLd, pageMeta } from '../../../../lib/seo'

type P = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const v = await getVideo((await params).slug)
  if (!v) return {}
  return pageMeta({ title: v.title, description: v.description, path: `/videos/${v.slug}`, doc: v, image: v.poster, noindex: Boolean(v.comingSoon) })
}

export default async function VideoPage({ params }: { params: P }) {
  const v = await getVideo((await params).slug)
  if (!v) notFound()
  const member = v.membersOnly ? await getMember() : null
  const locked = Boolean(v.membersOnly && !member)
  const poster = mediaSrc(v.poster, 'wide')
  const file = mediaSrc(v.videoFile)
  const embed = embedUrl(v.embedUrl)
  const ready = !v.comingSoon && (embed || file)
  return (
    <>
      {ready && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'VideoObject',
            name: v.title,
            description: v.description,
            thumbnailUrl: poster ? [poster.src.startsWith('http') ? poster.src : `${siteUrl()}${poster.src}`] : undefined,
            uploadDate: v.publishedAt ?? v.createdAt,
            duration: v.durationMinutes ? `PT${v.durationMinutes}M` : undefined,
            embedUrl: embed ?? undefined,
            contentUrl: file ? `${siteUrl()}${file.src}` : undefined,
            inLanguage: 'fr-FR',
          }}
        />
      )}
      <JsonLd data={breadcrumbLd([{ name: 'Vidéos d’astuces', path: '/videos' }, { name: v.title, path: `/videos/${v.slug}` }])} />
      <PageHead kicker={`03 · Vidéos d’astuces · ${v.audience ?? 'Tous métiers'}`} title={v.title} lead={v.description} crumbs={[{ href: '/videos', label: 'Vidéos d’astuces' }, { label: v.title }]} />
      <article className="pbody">
        <div className="cols">
          <div>
            {locked ? (
              <MembersWall
                title="Regarder la vidéo"
                text="Les vidéos d’astuces sont réservées aux membres de la communauté. L’inscription est gratuite."
                items={['La démonstration pas à pas', 'Les consignes à copier', 'La transcription complète']}
                next={`/videos/${v.slug}`}
              />
            ) : ready ? (
              <div className="player">
                {embed ? (
                  <iframe src={embed} title={v.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture" allowFullScreen loading="lazy" />
                ) : (
                  <video controls preload="metadata" poster={poster?.src} src={file!.src} />
                )}
              </div>
            ) : (
              <figure className="coverimg bw">
                <Img m={poster ?? { src: '/img/v1.jpg', alt: '' }} eager />
              </figure>
            )}
            {v.comingSoon && (
              <p className="notice" style={{ maxWidth: 740, marginBottom: 24 }}>
                Cette vidéo est en préparation. Les membres sont prévenus dès sa mise en ligne.
              </p>
            )}
            <RichText data={v.steps} />
            {v.transcript && !locked && (
              <details className="sources" style={{ marginTop: 32 }}>
                <summary style={{ cursor: 'pointer', fontWeight: 700 }}>Lire la transcription</summary>
                <p style={{ whiteSpace: 'pre-line', marginTop: 12 }}>{v.transcript}</p>
              </details>
            )}
            <p className="go2">
              <a className="btn b3" href="/videos">
                Toutes les vidéos
                <Arrow />
              </a>
            </p>
          </div>
          <aside>
            <SideJoin professions={v.professions as never} />
          </aside>
        </div>
      </article>
    </>
  )
}
