const landscape = '(orientation: landscape) and (min-width: 540px) and (max-height: 630px)'
const stacked = '799px'

export const theme = {
  media: {
    landscape,
    compact: `(max-width: ${stacked}), ${landscape}`,
  },
  colors: {
    primary: '#f5d391',
    primaryLight: '#ffebbd',
    success: '#84e3cf',
    successDark: '#abe8d9',
    successLight: '#183a42',
    warning: '#ffc768',
    warningDark: '#ffda8a',
    warningLight: '#42311f',
    danger: '#ffac9e',
    dangerLight: '#432635',
    info: '#a7d7ff',
    infoLight: '#1e3855',

    shelter: '#243957',
    shelterDark: '#415571',
    roman: '#3e526e',
    romanBorder: '#91a6bd',
    romanI: '#ffedbe',
    romanV: '#9de8da',
    romanX: '#efbba4',
    romanL: '#c0e7a5',
    romanC: '#a1d8ff',
    romanD: '#d5c3ff',
    romanM: '#f1afdb',

    text: '#fff6e5',
    textLight: '#d3ddec',
    textMuted: '#a7bad2',
    textDisabled: '#8597ae',
    background: '#0b162c',
    backgroundAlt: '#182b46',
    border: '#344863',
    borderDark: '#253751',
    player: '#f6c16a',
    autoSlot: '#bad3ed',
    autoSlotBg: '#14253b',
  },
  sizes: {
    gridGap: '2px',
    borderRadius: '10px',
    borderRadiusSmall: '5px',
  },
  breakpoints: {
    mobile: '400px',
    tablet: '500px',
    stacked,
  },
  shadows: {
    small: '0 3px 8px #02081255',
    medium: '0 6px 20px #02081266',
    large: '0 16px 48px #02081280',
  },
}

export type Theme = typeof theme
