import { ArrowLeft } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import './grammar-back-link.css'

export function GrammarBackLink({
  to,
  children,
}: {
  to: string
  children: ReactNode
}) {
  return (
    <Link className="button button-secondary grammar-back-link" to={to}>
      <ArrowLeft size={18} weight="bold" aria-hidden="true" />
      {children}
    </Link>
  )
}
