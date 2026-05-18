import type { Config } from 'tailwindcss'

export default <Partial<Config>>{
  theme: {
    extend: {
      colors: {
        cerberus: {
          ink: '#0a0a0b',       // near-black background
          panel: '#141417',     // panel/card background
          line: '#262629',      // subtle borders
          ember: '#dc2626',     // red — Hades fire
          flame: '#f59e0b',     // amber — torch glow
          bone: '#e7e5e4',      // off-white text
          mute: '#a1a1aa',      // muted text
        },
      },
      fontFamily: {
        display: ['"Cinzel"', 'Georgia', 'serif'],
      },
    },
  },
}
