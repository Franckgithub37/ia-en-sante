import { type JSXConvertersFunction, RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import React from 'react'
import { mediaSrc } from '../../lib/payload'

/** Une image insérée dans le texte devient une figure, avec son crédit en légende. */
const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  upload: (args) => {
    const value = args.node.value as unknown
    const m = mediaSrc(value, 'wide')
    if (!m || (value as { mimeType?: string }).mimeType?.startsWith('image/') === false) {
      const base = defaultConverters.upload
      return typeof base === 'function' ? base(args) : (base ?? null)
    }
    const credit = (value as { credit?: string | null }).credit
    return (
      <figure className={m.kind === 'diagram' ? 'fig diagram' : 'fig'}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={m.src} alt={m.alt} width={m.width} height={m.height} loading="lazy" decoding="async" />
        {credit && <figcaption>{credit}</figcaption>}
      </figure>
    )
  },
})

export function RichText({ data, className = 'prose' }: { data: unknown; className?: string }) {
  if (!data || typeof data !== 'object') return null
  return (
    <div className={className}>
      <LexicalRichText converters={converters} data={data as SerializedEditorState} />
    </div>
  )
}
