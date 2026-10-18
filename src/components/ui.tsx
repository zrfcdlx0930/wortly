import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'quiet'
}) {
  return (
    <button
      type="button"
      className={`button button-${variant} ${className}`}
      {...props}
    />
  )
}

export function Progress({
  value,
  max,
  label,
}: {
  value: number
  max: number
  label: string
}) {
  const safeMax = Math.max(1, max)
  const safeValue = Math.max(0, Math.min(value, safeMax))
  return (
    <div
      className="progress"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={safeValue}
    >
      <span style={{ width: `${(safeValue / safeMax) * 100}%` }} />
    </div>
  )
}

export function PageHeading({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </div>
  )
}

export function BackLink() {
  return (
    <Link className="back-link" to="/">
      <ArrowLeft aria-hidden="true" size={20} />
      返回学习首页
    </Link>
  )
}

export function DemoNotice({
  children = '当前为交互样板，所有数字均为演示数据，不代表真实学习记录。',
}: {
  children?: ReactNode
}) {
  return (
    <p className="demo-notice">
      <span className="demo-label">演示</span>
      {children}
    </p>
  )
}

export function LearnLink({
  children = '继续学习',
  className = '',
}: {
  children?: ReactNode
  className?: string
}) {
  return (
    <Link className={`button button-primary ${className}`} to="/demo">
      {children}
      <ArrowRight size={20} aria-hidden="true" />
    </Link>
  )
}
