import React from 'react'
import { Arrow } from '../../components/site/ui'

export default function NotFound() {
  return (
    <section className="phead nf">
      <p className="kick">Erreur 404</p>
      <h1 className="h ptitle">Cette page n’existe pas<em> (ou plus).</em></h1>
      <p className="plead">Elle a peut-être changé d’adresse. Repartez de l’accueil ou d’une rubrique.</p>
      <p className="go2" style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        <a className="btn b1" href="/">Retour à l’accueil<Arrow /></a>
        <a className="btn b2" href="/actualites">Les actualités</a>
      </p>
    </section>
  )
}
