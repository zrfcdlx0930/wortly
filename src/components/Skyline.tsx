// 版画共用高架桥和车厢。三组轮廓分别取自汉堡港、科隆双塔和慕尼黑的山景。
export function Skyline({ city }: { city: number }) {
  return (
    <g>
      <defs>
        <pattern
          id="glass-grid"
          width="12"
          height="11"
          patternUnits="userSpaceOnUse"
        >
          <path d="M2 1h6v7H2z" fill="var(--glass)" />
          <path d="M8 1 2 8h6Z" fill="var(--hill)" />
        </pattern>
        <pattern id="brick" width="16" height="8" patternUnits="userSpaceOnUse">
          <path
            d="M0 0h16M0 4h16M4 0v4m8 0v4"
            stroke="currentColor"
            opacity=".24"
          />
        </pattern>
        <g id="spire">
          <path d="M-30 0v-70l6-55 4 25L-15-122-1-218 1-222 16-123 19-101 25-129 29-72V0Z" />
          <path
            stroke="var(--glass)"
            fill="none"
            strokeWidth="2"
            d="M-18-27v-42l8-21 8 21v44m5 0v-44l8-21 8 21v42M-22-98h44m-36-10 13-70 13 70zM0-180v72m-12 45v32m23-32v32"
          />
          <path d="M-32-20h64v6h-64zm30-200v-9h4v9zm-4-6H6v2H-6z" />
        </g>
        <g id="dome">
          <path d="M-18 0v-113l5-16h26l5 16V0Z" />
          <path
            d="M-20-115Q-23-132-8-141L0-155l8 14q15 10 12 26Z"
            fill="var(--roof)"
            stroke="currentColor"
            strokeWidth="3"
          />
          <path
            fill="var(--glass)"
            d="M-12-107h5v19h-5zm9 0h5v19h-5zm9 0h5v19H6zm-24 25h36v3h-36Z"
          />
          <circle r="3" cy="-155" />
          <path d="M-2-155v-10h4v10z" />
        </g>
        <g id="crane" stroke="currentColor" fill="none">
          <path
            strokeWidth="7"
            d="M0 0 16-68 58 0M14-68l18-50 27 48M-12-70h99"
          />
          <path
            strokeWidth="4"
            d="M31-114l111-42 8 6-92 80M9-48l37 20-43 10m-3-61 41-37"
          />
          <path
            strokeWidth="1.8"
            d="M144-147v68m5-69v66m-117-32 69 6 38-44-45 22 7 22m-84 39 42 1-18-36"
          />
          <path
            d="M-17-73h30v-21h-30zm66-5h24v-13H49zm92 0h12v7h-12z"
            fill="currentColor"
          />
        </g>
      </defs>
      {city === 1 ? (
        <>
          <use href="#crane" transform="translate(540 197) scale(.96)" />
          <use href="#crane" transform="translate(756 194) scale(-.68 .68)" />
          <path
            fill="var(--roof)"
            stroke="currentColor"
            strokeWidth="4"
            d="M260 228V104q36 21 87-35 40 57 112-9v154z"
          />
          <path
            d="M261 130q50 7 91-26 38 29 106-22v63H261z"
            fill="url(#glass-grid)"
          />
          <path d="M258 147h204v74H258z" />
          <path fill="var(--glass)" d="M261 143h199v8H261z" />
          <path d="M263 153h194v60H263z" fill="#bd5536" />
          <path d="M263 153h194v60H263z" fill="url(#brick)" />
          <path d="M193 242v-75h14v-38l5-43 5 43v37h9v72Z" />
          <g stroke="currentColor" strokeWidth="3">
            <path d="M137 214h113l-12 15h-83zM202 133v76h-45zM211 147l26 62h-26z" />
          </g>
          {[637, 744, 851].map((x, i) => (
            <g key={x} transform={`translate(${x} ${166 - i * 17})`}>
              <path d="M0 40V0h32l20-26L73 0h32v52z" />
              <path d="M3 6h97v41H3z" fill="url(#windows)" />
            </g>
          ))}
        </>
      ) : city === 2 ? (
        <>
          <path d="M218 214v-55l78-50 25 15 56-33 65 31 60-20 74 43v67z" />
          <path d="M311 128h130v60H311z" fill="url(#windows)" />
          <use href="#spire" transform="translate(450 222) scale(.88)" />
          <use href="#spire" transform="translate(523 225) scale(.94)" />
          <path d="M464 177v-45l22-40 26 40v45Z" />
          <circle
            cx="486"
            cy="139"
            r="14"
            stroke="var(--glass)"
            strokeWidth="3"
          />
          <path
            d="M472 139h28m-14-14v28m-9-23 18 18m0-18-18 18"
            stroke="var(--glass)"
            strokeWidth="2"
          />
          <g stroke="currentColor" strokeWidth="6" fill="none">
            <path d="M544 194q74-172 166-5 92-172 198-4m-376 5h376" />
            <path d="M544 194q74-144 166-5 92-144 198-4" strokeWidth="2" />
          </g>
          {[
            576, 592, 608, 624, 640, 656, 672, 688, 736, 752, 768, 784, 800,
            816, 832, 848, 864,
          ].map((x) => (
            <path
              key={x}
              d={`M${x} 182v-${62 - 0.013 * (x - (x < 700 ? 624 : 798)) ** 2}`}
              stroke="currentColor"
              strokeWidth="3"
            />
          ))}
          <path d="M618 197V97l5-7 5 7v100zm185 0V83l6-7 5 7v110z" />
        </>
      ) : (
        <>
          <path
            d="M90 267 230 132l34 22L369 49l64 60 24-17 39 33L616 16l111 99 60-47 130 88v133Z"
            fill="var(--roof)"
          />
          <path
            d="m271 147 98-98 64 60-44-24 6 21-27-18-31 30 12-29zm227-23L616 16l111 99-94-59 26 37-55-29-65 48 21-26zm235-12 54-44 85 61-74-32-13 19-5-23z"
            fill="var(--glass)"
          />
          <path
            d="M108 248q239-217 481-78 171-103 321-21v111H113z"
            fill="var(--far)"
          />
          <path d="M250 205v-40l38-25 32 10 28-38 34 34 46-29 94 46v61Z" />
          <use href="#dome" transform="translate(404 206)" />
          <use href="#dome" transform="translate(455 199)" />
          <path d="M412 167h126l-29-41h-62z" fill="var(--sun)" />
          <path
            fill="url(#windows)"
            d="M267 163h132v28H267zm148 9h106v32H415z"
          />
          {[166, 193, 227, 578, 613, 665, 712, 750, 807, 850, 885].map(
            (x, i) => (
              <path
                key={x}
                transform={`translate(${x} ${x < 300 ? 234 : 185}) scale(${0.6 + (i % 4) * 0.25})`}
                d="M-24 3l17-23h-11l13-23h-8l14-37 15 37H7l13 23H8L25 3Z"
              />
            ),
          )}
        </>
      )}
    </g>
  )
}
