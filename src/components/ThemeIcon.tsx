import type { themes } from '../domain/themes'

// 双色邮票，齿孔与票面只作装饰，主题名称由相邻文字提供。
const prints = {
  chat: (
    <>
      <path
        fill="#fff5d8"
        d="M12 29q0-14 18-14t18 14-16 14l-11 8 2-10Q12 39 12 29Z"
      />
      <path
        fill="#182421"
        d="M23 40q0-12 14-12t14 12q0 8-7 10l2 7-10-5q-13 0-13-12Z"
      />
      <path stroke="#fff5d8" d="M29 38h15m-14 6h10" />
      <path d="M21 23h14" />
    </>
  ),
  apple: (
    <>
      <path d="M32 26Q12 14 14 34t15 20l4-2q13 7 17-15t-18-11" fill="#e85b34" />
      <path d="M32 28 29 14m4 8q0-12 13-10-2 10-13 10Z" fill="#245545" />
      <path stroke="#fff5d8" d="M23 29q-5 3-3 10" />
    </>
  ),
  users: (
    <>
      <circle cx="38" cy="25" r="10" fill="#fff5d8" />
      <path d="M19 51q3-19 19-18t16 18Z" fill="#49786b" />
      <circle cx="24" cy="31" r="9" fill="#ffbd62" />
      <path d="M10 55q0-16 14-16t14 16Z" fill="#e85b34" />
      <path d="M18 30q3-10 13-5M30 22q7-8 15-1" />
    </>
  ),
  house: (
    <>
      <path d="M15 31v23h35V28L32 15Z" fill="#fff5d8" />
      <path d="M10 32 32 11l10 9v-6h6v13l6 5-4 4-18-16-18 16Z" fill="#e85b34" />
      <path d="M21 54V40h9v14m6-16h8v8h-8Z" fill="#245545" />
    </>
  ),
  map: (
    <>
      <path d="M10 50 24 24l15 5 11-2 5 23-15 5-16-5Z" fill="#fff5d8" />
      <path d="m14 44 14-6 11 6 13-5M24 50l4-12m12 17-1-11" fill="none" />
      <path d="M35 41q-22-30 0-30t0 30Z" fill="#e85b34" />
      <circle cx="35" cy="21" r="4" fill="#fff5d8" />
    </>
  ),
  clock: (
    <>
      <circle cx="32" cy="35" r="19" fill="#fff5d8" />
      <path
        d="M11 22q-1-11 10-11l3 3-10 10Zm29-8 3-3q11 0 10 11l-3 2Z"
        fill="#e85b34"
      />
      <path d="M19 49l-5 6m31-6 5 6M32 22v13l9 6" fill="none" />
      <circle cx="32" cy="35" r="2" />
    </>
  ),
  sun: (
    <>
      <path d="M10 49h44M16 55h32M12 41h40" fill="none" />
      <circle cx="32" cy="32" r="11" fill="#ffcd48" />
      <path
        d="M32 11v5m-16 1 5 5m22 0 5-5M10 32h5m34 0h5M10 43q10-6 22 0 11 5 22 0v4H10Z"
        fill="#fff5d8"
      />
    </>
  ),
  ball: (
    <>
      <circle cx="32" cy="33" r="21" fill="#fff5d8" />
      <path
        d="M24 29l9-6 8 7-4 10H26Zm9-6V12m8 18 11-4M37 40l8 10m-19-10-8 8m6-19-12-3"
        fill="#182421"
      />
      <path
        d="M16 19l-2 7 5 1 4-6-2-5Zm34 5-6 4 4 7 5-2M28 54l-5-5 10 1 4 4Z"
        fill="#182421"
      />
    </>
  ),
}
export function ThemeIcon({ name }: { name: (typeof themes)[number]['icon'] }) {
  return (
    <svg viewBox="0 0 64 72" aria-hidden="true">
      <rect width="64" height="72" fill="#fff9e5" />
      <rect x="5" y="5" width="54" height="62" fill="currentColor" />
      <g
        stroke="#182421"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="2.3"
        fill="#182421"
      >
        {prints[name]}
      </g>
      <path
        d="M14 61h36"
        stroke="#182421"
        strokeWidth="1.5"
        strokeDasharray="2 2"
      />
    </svg>
  )
}
