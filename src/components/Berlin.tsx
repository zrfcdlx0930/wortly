import { Skyline } from './Skyline'
import { useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import type { StudyLevel } from '../domain/lexicon/study-levels'

// 外层负责进站，内层定位等级。重播场景不会触发学习命令。
const stops = { A1: 0, A2: 74, B1: 152, B2: 230 }
export function Berlin({
  level,
  city,
  cityName,
}: {
  level: StudyLevel
  city: number
  cityName: string
}) {
  const [replay, setReplay] = useState(0)
  const scene = useRef<SVGSVGElement>(null)
  const drag = useRef<{
    id: number
    x: number
    scale: number
    moved: boolean
  } | null>(null)

  function moveTrain(event: PointerEvent<HTMLButtonElement>) {
    const grip = drag.current
    if (!grip || grip.id !== event.pointerId) return
    const delta = event.clientX - grip.x
    if (!grip.moved) {
      if (Math.abs(delta) < 7) return
      grip.moved = true
      scene.current!.dataset.dragging = ''
      // 用户接手时先将进站动画停在站台，纵向触摸仍由浏览器滚动。
      scene
        .current!.querySelector('.arrival')!
        .getAnimations()
        .forEach((animation) => animation.finish())
    }
    const station = stops[level]
    const position = Math.max(-90, Math.min(342, station + delta * grip.scale))
    scene.current!.style.setProperty('--travel', position - station + 'px')
  }
  function releaseTrain(event: PointerEvent<HTMLButtonElement>) {
    if (drag.current?.id !== event.pointerId) return
    drag.current.id = -1
    scene.current!.removeAttribute('data-dragging')
    scene.current!.style.removeProperty('--travel')
  }
  return (
    <>
      <svg
        ref={scene}
        key={replay}
        className="berlin"
        viewBox="0 0 900 300"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <path
            id="evening-star"
            d="M0 -6 Q.5 -1 5 0 Q.5 1 0 6 Q-.5 1 -5 0 Q-.5 -1 0 -6"
          />
          <linearGradient id="headlight">
            <stop stopColor="#ffe4a1" stopOpacity="0" />
            <stop offset="1" stopColor="#fff6c8" stopOpacity=".95" />
          </linearGradient>
          <pattern
            id="bridge-etch"
            width="5"
            height="5"
            patternUnits="userSpaceOnUse"
          >
            <path d="M0 5 5 0" stroke="var(--sky)" strokeWidth="1.25" />
          </pattern>
          <pattern
            id="windows"
            width="12"
            height="15"
            patternUnits="userSpaceOnUse"
          >
            <path fill="var(--sky)" d="M2 2h4v8H2z" />
          </pattern>
          <pattern
            id="raster"
            width="4"
            height="4"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(32)"
          >
            <circle r="1" cx="2" cy="2" fill="currentColor" />
          </pattern>
          <pattern
            id="rails"
            width="14"
            height="12"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M1 0v12M0 0l15 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            />
          </pattern>
          <g id="carriage">
            <rect
              x="2"
              y="2"
              width="177"
              height="55"
              rx="6"
              fill="#ffbc32"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path d="M3 8h175v25H3zM7 49h165v9H7z" />
            {[0, 1, 2].map((n) => (
              <g key={n} transform={`translate(${n * 55 + 9} 0)`}>
                <path d="M0 13h13v15H0zm16 0h13v15H16z" fill="var(--glass)" />
                <path
                  d="M31 9h21v39H31z"
                  fill="#ffcc57"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <path d="M34 13h6v15h-6zm9 0h6v15h-6zM41 9h1v39h-1z" />
              </g>
            ))}
            <path fill="#fff5d7" d="M5 4h171v2H5zm2 33h166v2H7z" />
            <circle cx="22" cy="55" r="5" />
            <circle cx="154" cy="55" r="5" />
          </g>
          <g id="lime">
            <path d="M-2 0l-1-22-10-14 11 10 2-38 3 42 10-11L3-17 2 0Z" />
            <path d="M-8-28q-22 2-17-21-8-13 8-21-3-21 17-23 18 0 19 20 16 7 9 21 8 24-14 24L4-18Z" />
            <path
              stroke="var(--sky)"
              fill="none"
              d="M0-25v-45m0 26-12-11m12 3 10-13"
            />
          </g>
        </defs>
        <g fill="currentColor">
          <g className="atlas-clouds" fill="var(--cloud)">
            <path d="M236 113h-146c14-6 33-5 43-9 9-14 22-17 32-10 9-24 45-24 52 4 14-2 24 5 31 10l46 5z" />
            <path d="M582 94h265l-31-6q-10-13-31-10-16-44-54-19-28-7-39 19-22-2-37 10z" />
            <path d="M307 68h135l-26-4q-15-24-35-5-15-7-25 4z" />
          </g>
          <g className="evening-stars" fill="#fff4c9">
            {[
              [193, 138],
              [246, 41],
              [373, 85],
              [411, 30],
              [694, 59],
              [782, 101],
              [831, 32],
              [314, 102],
            ].map(([x, y]) => (
              <use key={x} href="#evening-star" x={x} y={y} />
            ))}
          </g>
          <g className="sunrise">
            <g className="solar-rings" fill="none" stroke="var(--sun)">
              <circle
                cx="551"
                cy="156"
                r="130"
                strokeWidth="1.5"
                strokeDasharray="3 5"
              />
              <circle cx="551" cy="156" r="140" opacity=".42" />
            </g>
            <circle cx="551" cy="156" r="120" fill="var(--sun)" />
            <circle
              cx="551"
              cy="156"
              r="120"
              fill="url(#raster)"
              opacity=".16"
            />
          </g>
          <path
            className="sky-streaks"
            fill="var(--sky)"
            d="M369 113h177l-51-4-10-5-27 1-14-4-24 9zm231 20h165l-66-5-34-3-15 5z"
          />
          <g className="swifts">
            {[
              [222, 94, 1],
              [300, 62, 0.76],
              [267, 126, 0.62],
            ].map(([x, y, size]) => (
              <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
                <path
                  className="wings"
                  d="M-20 -6 Q-10 -12 0 -2 Q6 -16 22 -12 Q7 -11 1 4 Q-9 -7 -20 -6Z"
                />
              </g>
            ))}
          </g>
          <path
            className="distant-hill"
            d="M75 290Q214 128 354 178T650 151Q764 108 920 180V310H75Z"
            fill="var(--hill)"
          />
          <path
            fill="var(--far)"
            d="M71 300v-36h20v-45h25v-15h14v15h20v-29h7v-25h6v25h25v19h22v-34h40v27h60v-21h20v-21h17v12h20v19h55v-27h32v20h20v-23h64v25h51v-30h13v-23h4v23h10v-36h5v36h19v21h90v-58h46v34h24v-18h56v34h56v131z"
          />
          <path
            fill="url(#raster)"
            d="M80 285v-37h33v-23h88v-24h37v22h79v-35h25v12h42v55h367v-90h70v-31h79v166H80z"
            opacity=".45"
          />
          {city === 0 ? (
            <>
              <path d="M487 237 494 88h6l8 149zM495 83l1-69h2l2 69z" />
              <path
                d="M496 21h2v8h-2zm-1 13h4v7h-4zm-1 14h6v7h-6z"
                fill="var(--sun)"
              />
              <g className="tower-light" fill="var(--vermillion)">
                <circle cx="497" cy="14" r="3" />
                <circle
                  className="signal"
                  key={level}
                  cx="497"
                  cy="14"
                  r="5"
                  strokeWidth="1.8"
                  fill="none"
                  stroke="currentColor"
                />
              </g>
              <circle cx="497" cy="89" r="20" />
              <path
                d="M479 83h36l2 4h-40zm1 11h34l-1 2h-32zm13 13 4 2v82h-6z"
                fill="var(--sky)"
              />
              <path d="M487 68h20v4h-20zm3-8h14v3h-14zm-3 50h20v3h-20z" />
              <g transform="translate(344 0)">
                <path d="M-68 240v-72h5q-4-9 7-19l2-13 2 13q10 9 7 19h6v-9h6q-3-28 27-39v-8l5-6 1-14 1 14 5 6v8q30 11 27 39h6v9h6q-3-9 7-19l2-13 2 13q11 10 7 19h5v72z" />
                <path
                  fill="var(--sky)"
                  d="M-32 157h64v3h-64zm3 6h58v3h-58zm-36 6h22v2h-22zm108 0h22v2H43zm-68-15q0-22 22-32-17 9-17 32zm16 0q0-21 8-32-5 14-5 32z"
                />
                {[-54, -24, -12, 0, 12, 24, 54].map((x) => (
                  <path
                    key={x}
                    transform={`translate(${x} 0)`}
                    fill="var(--sky)"
                    d="M-3 188v-12a3 3 0 0 1 6 0v12Z"
                  />
                ))}
              </g>
              {[
                [129, 220, 43],
                [183, 192, 55],
                [234, 209, 44],
                [394, 188, 64],
                [533, 170, 49],
                [657, 147, 54],
                [718, 173, 64],
                [795, 121, 54],
                [850, 138, 53],
              ].map(([x, y, w]) => (
                <g key={x} transform={`translate(${x} ${y})`}>
                  <path
                    d={`M0 0l9-16h${w! - 16}l9 16H0V90h${w}V0m-14-8v-15h6v15z`}
                  />
                  <rect
                    width={w! - 9}
                    height="82"
                    x="5"
                    y="4"
                    fill="url(#windows)"
                  />
                </g>
              ))}
            </>
          ) : (
            <Skyline city={city} />
          )}
          <g transform="rotate(-3 450 230)">
            <path d="M75 247H950v64H75z" fill="var(--sky)" />
            <g className="arrival">
              <g
                className="train"
                style={{ transform: `translateX(${stops[level]}px)` }}
              >
                <use href="#carriage" x="249" y="186" />
                <use href="#carriage" x="430" y="186" />
                <use href="#carriage" x="611" y="186" />
                <path
                  d="M217 241v-37q1-17 14-17h26v54z"
                  fill="#ffbc32"
                  stroke="currentColor"
                  strokeWidth="3"
                />
                <path d="M220 201q1-10 10-10h20v28h-30z" />
                <path d="M223 205h23v11h-23z" fill="var(--glass)" />
                <text
                  x="235"
                  y="202"
                  fontSize="12"
                  fontWeight="1000"
                  textAnchor="middle"
                  fill="#fff7da"
                >
                  {level}
                </text>
                <path d="M218 236h35v9h-35z" />
                <path
                  className="headlight"
                  fill="url(#headlight)"
                  d="M224 227 143 218v18l81-5z"
                />
                <circle cx="225" cy="229" r="3" fill="#fffce9" />
              </g>
            </g>
            <path d="M109 237h820v11H109z" fill="url(#rails)" />
            <path d="M104 235h840v2H104zm-5 10h854v11H99zm5 14h845v13H104z" />
            <path
              fill="url(#bridge-etch)"
              d="M104 260h845v9H104z"
              opacity=".54"
            />
            {[109, 202, 295, 388, 481, 574, 667, 760, 853].map((x) => (
              <path
                key={x}
                transform={`translate(${x} 270)`}
                d="M0 0h93v52h-6Q82 3 47 3T6 52H0z"
              />
            ))}
          </g>
          <use href="#lime" transform="translate(90 301) scale(.75)" />
          <use href="#lime" transform="translate(152 305) scale(1.13)" />
          <use href="#lime" transform="translate(201 311) scale(.81)" />
          <use href="#lime" transform="translate(836 306) scale(1.32)" />
          <use href="#lime" transform="translate(893 320) scale(1.87)" />
          <path d="M0 300q40-4 58-13l22 4 37-12 66-8 99 29zm723 0 61-19 75-4 41 3v20z" />
          <path d="M746 232l3-173h3l2 173zm-50-150h83v4h-83zM711 84l38 19v4l-41-23z" />
          <path
            d="M274 144Q529 161 749 80Q818 83 915 30M749 86q83 8 166-26"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </g>
      </svg>
      <button
        className="replay-sky"
        type="button"
        aria-label={`重播${cityName}列车进站动画`}
        title="点按重播，横向拖动列车"
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return
          event.currentTarget.setPointerCapture(event.pointerId)
          drag.current = {
            id: event.pointerId,
            x: event.clientX,
            scale: 900 / scene.current!.getBoundingClientRect().width,
            moved: false,
          }
        }}
        onPointerMove={moveTrain}
        onPointerUp={releaseTrain}
        onPointerCancel={releaseTrain}
        onLostPointerCapture={releaseTrain}
        onClick={(event) => {
          if (event.detail === 0 || !drag.current?.moved)
            setReplay((n) => n + 1)
        }}
      />
    </>
  )
}
