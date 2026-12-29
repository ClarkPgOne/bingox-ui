// The 1 : 0.46 projection is shared by the arch, plinth and stair treads.
// All surface colors inherit from the selected site theme.
export function Assembly() {
  return (
    <svg
      class="hero-art"
      aria-hidden="true"
      viewBox="0 0 480 234"
      fill="none"
      stroke="currentColor"
      stroke-linejoin="round"
      stroke-width="1.1"
    >
      <defs>
        <pattern id="bx-rules" patternUnits="userSpaceOnUse" width="3.2" height="4">
          <path d="M1 0v4" stroke-width="1.15" />
        </pattern>
        <pattern id="bx-diagonal" patternUnits="userSpaceOnUse" width="4.5" height="4.14">
          <path d="M-1 5.06 5.5-.92" stroke-width=".86" />
        </pattern>
        <pattern id="bx-dot" patternUnits="userSpaceOnUse" width="3.1" height="3.1">
          <circle cx=".78" cy=".78" r=".61" fill="currentColor" stroke="none" />
          <circle cx="2.33" cy="2.33" r=".61" fill="currentColor" stroke="none" />
        </pattern>
        <radialGradient id="bx-density" cx=".25" cy=".22" r=".83">
          <stop offset=".3" stop-color="white" stop-opacity="0" />
          <stop offset=".81" stop-color="white" stop-opacity=".47" />
          <stop offset="1" stop-color="white" />
        </radialGradient>
        <mask id="bx-tone">
          <circle cx="95" cy="74" r="41" fill="url(#bx-density)" stroke="none" />
        </mask>
      </defs>

      <g class="draft" stroke-width=".78">
        <path d="M6 147 288 17.3M11 157l153 70.38M60 215l366-168.36M121 151l170 78.2M206 160.2 354 228.3M307 226.9 463 155.14M23 77l214 98.44M269 15l191 87.86" />
        <path
          d="M95 9v204M149 34v138M319 25v151M429 48v143M389 168v47M23 115.5h129M12 74h131M244 65h214"
          stroke-dasharray="3 4"
        />
        <path
          d="M9 156h8m-4-4v8M91 25h8m-4-4v8M145 42h8m-4-4v8M425 45h8m-4-4v8M441 164h8m-4-4v8M102 213h8m-4-4v8M285 216h8m-4-4v8"
          stroke-width="1.4"
        />
      </g>

      <g class="arch" transform="translate(149 137) skewY(24.70243)">
        <path
          fill="var(--paper)"
          d="M18.4-107.95l56-51.52A57 57 0 0 1 170-117.52v66L114 0v-66a57 57 0 0 0-95.6-41.95Z"
        />
        <path
          fill="url(#bx-diagonal)"
          d="M18.4-107.95l56-51.52A57 57 0 0 1 170-117.52v66L114 0v-66a57 57 0 0 0-95.6-41.95Z"
        />
        <path fill="var(--paper)" d="M31 0v-66a26 26 0 0 1 52 0v18.16Z" />
        <path d="M31 0v-66a26 26 0 0 1 52 0v18.16Z" fill="url(#bx-rules)" />
        <path fill="currentColor" d="M0 0v-66a57 57 0 0 1 114 0V0H83v-66a26 26 0 0 0-52 0V0Z" />
      </g>

      <g class="plinth">
        <path d="M41 115.5 95 90.66l54 24.84v52.5l-54 24.84L41 168Z" fill="var(--paper)" />
        <path d="M41 115.5 95 140.34l54-24.84M95 140.34v52.5" />
        <path d="M95 140.34l54-24.84v52.5l-54 24.84Z" fill="url(#bx-rules)" />
        <ellipse cx="101" cy="115.5" rx="27" ry="7" fill="url(#bx-dot)" stroke="none" />
        <circle cx="95" cy="74" r="41.5" fill="var(--print)" stroke="none" />
        <circle cx="95" cy="74" r="41.5" fill="url(#bx-dot)" mask="url(#bx-tone)" stroke="none" />
      </g>

      <g transform="translate(273 191)" class="stair">
        <path
          d="M56 25.76v-16l20-9.2v-16l20-9.2v-16l20-9.2v-16l20-9.2v-16l20-9.2v80Z"
          fill="var(--print)"
        />
        <path
          d="M56 25.76v-16l20-9.2v-16l20-9.2v-16l20-9.2v-16l20-9.2v-16l20-9.2v80Z"
          fill="url(#bx-dot)"
          opacity=".6"
        />
        <g transform="translate(0 0)">
          <path d="M0 0V-16L56 9.76V25.76Z" fill="var(--print)" />
          <path d="M0 -16l20 -9.2L76 .56 56 9.76Z" fill="var(--paper)" />
        </g>
        <g transform="translate(20 -25.2)">
          <path d="M0 0V-16L56 9.76V25.76Z" fill="var(--print)" />
          <path d="M0 -16l20 -9.2L76 .56 56 9.76Z" fill="var(--paper)" />
        </g>
        <g transform="translate(40 -50.4)">
          <path d="M0 0V-16L56 9.76V25.76Z" fill="var(--print)" />
          <path d="M0 -16l20 -9.2L76 .56 56 9.76Z" fill="var(--paper)" />
        </g>
        <g transform="translate(60 -75.6)">
          <path d="M0 0V-16L56 9.76V25.76Z" fill="var(--print)" />
          <path d="M0 -16l20 -9.2L76 .56 56 9.76Z" fill="var(--paper)" />
        </g>
        <g transform="translate(80 -100.8)">
          <path d="M0 0V-16L56 9.76V25.76Z" fill="var(--print)" />
          <path d="M0 -16l20 -9.2L76 .56 56 9.76Z" fill="var(--paper)" />
        </g>
      </g>
    </svg>
  )
}
