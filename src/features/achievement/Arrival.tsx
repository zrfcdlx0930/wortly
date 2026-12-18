import { useLayoutEffect, type ReactNode } from 'react'
import './arrival.css'

// 车站、列车与邮戳都随练习路由加载，静止时即是完整画面。
function Station() {
  return (
    <svg
      className="arrival-station"
      aria-hidden="true"
      viewBox="0 0 420 176"
      fill="currentColor"
    >
      <g className="arrival-sun">
        <circle
          cx="241"
          cy="96"
          r="81"
          fill="none"
          stroke="var(--spot)"
          strokeDasharray="2 5"
        />
        <circle cx="241" cy="96" r="74" fill="var(--sun)" />
      </g>
      <path
        fill="#fff9dc"
        d="M65 64q7-8 19-7c6-13 22-17 34-5q14-3 20 6l38 6zm198-16 37-6q10-13 24-7c16-19 34-15 41 1q21-2 27 12Z"
      />
      <path d="M135 30q8-3 13 3 3-7 13-7-9 3-12 11-5-6-14-7m-27 9q6-3 10 1 4-5 10-4-7 2-9 8-4-4-11-5" />
      <path
        fill="var(--far)"
        d="M16 160v-26h21v-17h25v-10h13V89h24v27h9V87l10-9 12 9v14h13V80h29v9h11V69h16v30h26V71h25v27h13V78l14-11 13 11v21h29V70h43V52h38v37h30v87Z"
      />
      <g fill="var(--night)">
        <path d="M137 117V93h5V72h3l4-29 4 29h3v19h4V75q10-20 22 0v16h4V72h3l4-29 4 29h3v32h7V82l10-10 10 10v30Zm97-4V92h9V73h10V59h32v54Zm-162 8V99l11-9 11 9v20h6V93h16v26Z" />
        <path d="M312 85h108v68H312zM302 84l34-25h45l39 25ZM365 13h55v11h-55zM404 0h16v160h-16z" />
      </g>
      <path
        fill="var(--glass)"
        d="M321 93h10v24h-10zm18 0h10v24h-10zm18 0h10v24h-10zm18 0h10v24h-10z"
      />
      <path
        stroke="var(--night)"
        strokeWidth="2"
        fill="none"
        d="M366 17v20m-269 74V62m0 9q128 20 218-9"
      />
      <g transform="translate(366 43)" stroke="#182421">
        <circle r="23" fill="#fff8d8" strokeWidth="5" />
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            d="M0-18v3"
            transform={`rotate(${i * 30})`}
            strokeWidth="2"
          />
        ))}
        <path d="M-9-5 0 0 10-10" fill="none" strokeWidth="3" />
        <circle r="2.8" fill="#e94a24" stroke="none" />
      </g>
      <g transform="rotate(-3 205 126)" fill="#182421">
        <path d="M0 140h420v9H0zm0 12h420v42H0z" />
        <path d="M0 149h420" stroke="#ffda77" strokeWidth="2" />
        <path
          fill="var(--stock)"
          d="M119 190q4-31 31-31t31 31m11 0q4-31 31-31t31 31m11 0q4-31 31-31t31 31m11 0q4-31 31-31t31 31"
        />
        <g className="arrival-train">
          {[37, 142, 247].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <path d="M0 124h108v6H0zm12-31 4-5h64l7 5z" />
              <rect
                x="2"
                y="92"
                width="101"
                height="42"
                rx="6"
                fill="#ffda72"
                stroke="#182421"
                strokeWidth="3"
              />
              <path d="M3 100h98v21H3zM8 132h89l-6 6H14z" />
              {[8, 25, 43, 61, 79].map((w) => (
                <path key={w} d={`M${w} 103h14v15h-14Z`} fill="#fff8dc" />
              ))}
              <path d="M5 108h91m-54-8v33m16-33v33" stroke="#182421" />
              <circle cx="21" cy="135" r="5" />
              <circle cx="81" cy="135" r="5" />
            </g>
          ))}
          <path
            d="M320 94h19q9 0 10 10l3 24q1 7-6 7h-26Z"
            fill="#ffca42"
            stroke="#182421"
            strokeWidth="3"
          />
          <path d="M323 100h23l2 20h-25Z" />
          <path fill="#e7efdc" d="M326 105h18l1 11h-19Z" />
          <circle cx="329" cy="127" r="3.5" fill="white" />
          <circle cx="346" cy="127" r="3.5" fill="white" />
        </g>
      </g>
      <path
        fill="var(--night)"
        d="M0 176q-2-20 17-20-2-20 16-20 6-30 24-20 6-14 16-2 13 1 12 16 22 0 18 23 17-1 19 23Zm371 0q-3-20 14-19-7-20 14-21-4-14 21-21v61Z"
      />
      <g transform="translate(83 89)">
        <path d="M-3 4h6v78h-6Z" fill="#182421" />
        <circle r="20" fill="#182421" />
        <circle r="16" fill="#ffda77" />
        <path
          d="m-10-4 5 13 5-10 5 10 5-13"
          fill="none"
          stroke="#182421"
          strokeWidth="4"
          strokeLinejoin="bevel"
        />
        <circle cx="-6" cy="-9" r="2.5" fill="#e94a24" />
        <circle cx="6" cy="-9" r="2.5" fill="#e94a24" />
      </g>
    </svg>
  )
}

export function Arrival({
  fresh,
  milestone = false,
  compact = false,
  greeting,
  children,
}: {
  fresh: boolean
  milestone?: boolean
  compact?: boolean
  greeting: string
  children: ReactNode
}) {
  useLayoutEffect(() => {
    if (fresh) {
      // 手机滚动整个页面，桌面仅滚动主内容区。
      document.documentElement.scrollTop = 0
      const main = document.querySelector('main')
      if (main) main.scrollTop = 0
    }
  }, [fresh])
  return (
    <div
      className="arrival-ticket"
      data-fresh={fresh}
      data-milestone={milestone}
      data-compact={compact}
    >
      <div className="arrival-copy">
        <div className="arrival-greeting" lang="de">
          {fresh ? greeting : 'Rückblick'}
          <span>.</span>
        </div>
        {children}
      </div>
      {compact ? (
        <svg
          className="arrival-stamp"
          aria-hidden="true"
          viewBox="0 0 126 90"
          fill="none"
          stroke="currentColor"
        >
          <circle cx="81" cy="45" r="40" strokeWidth="2.5" />
          <circle
            cx="81"
            cy="45"
            r="34"
            strokeDasharray="2 3"
            strokeWidth="2"
          />
          <path d="m60 45 14 13 26-27" strokeWidth="7" />
          <path
            d="M3 36q9-6 20 0t21 0m-41 9q9-6 20 0t21 0M3 54q9-6 20 0t21 0"
            strokeWidth="2"
          />
        </svg>
      ) : (
        <Station />
      )}
    </div>
  )
}
