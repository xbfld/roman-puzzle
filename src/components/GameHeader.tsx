import styled from 'styled-components'
import { theme } from '../styles/theme'
import { Icon } from './Icon'

const Header = styled.header`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  margin-bottom: clamp(18px, 3.8svh, 48px);
  gap: 12px;
  button {
    display: flex;
    min-height: 44px;
    min-width: 44px;
    align-items: center;
    justify-content: center;
    gap: 9px;
    padding: 0 10px;
    border-radius: 8px;
    font-weight: 600;
    color: var(--ivory);
    text-shadow: 0 2px 5px #030e21;
  }
  button:hover { background: #243852; }
  button svg { color: var(--gold); }
  > button { justify-self: start; max-width: 100%; background: #0a192e99; }
  span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  nav { display: flex; justify-self: end; gap: 4px; }
  h1 { width: clamp(166px, 24svh, 226px); line-height: 0; color: var(--gold); }
  h1 svg { filter: drop-shadow(0 3px 6px #040c1c); }
  @media ${theme.media.compact} {
    margin-bottom: 5px;
    gap: 0;
    h1 { width: clamp(110px, 34vw, 158px); }
    button { padding: 0; gap: 5px; font-size: .8rem; }
    > button { padding: 0 8px; }
    > button svg:last-child, nav span { display: none; }
    nav { gap: 0; background: #09172d66; border-radius: 8px; }
  }
  @media ${theme.media.landscape} {
    grid-area: header;
    margin: 0;
    h1 { width: clamp(90px, 13vw, 128px); }
  }
`

function Wreath() {
  return <g>
    <path d="M39 61C11 54 3 31 16 11" fill="none" stroke="currentColor" strokeWidth="1.3"/>
    <path d="M14 15Q13 8 24 2Q23 11 14 15M12 20Q5 16 7 6Q14 12 12 20M12 25Q12 16 22 13Q20 21 12 25M10 31Q1 27 1 17Q10 22 10 31M12 37Q10 29 20 22Q20 32 12 37M14 43Q4 42 0 32Q10 34 14 43M18 48Q14 40 21 32Q24 41 18 48M23 53Q12 55 6 46Q14 45 23 53M29 57Q20 51 25 42Q32 50 29 57M35 60Q27 66 16 57Q25 55 35 60Z"/>
  </g>
}

function Wordmark() {
  return (
    <svg viewBox="0 0 232 68" width="100%" aria-hidden="true" fill="currentColor">
      <Wreath />
      <g transform="translate(232 0) scale(-1 1)"><Wreath /></g>
      <g fill="#ffe6ad" transform="translate(41 7)">
        <path d="M3 12C6 3 13 0 20 0C34 0 40 15 23 24C44 28 35 55 12 55C5 55 0 53 0 49C0 45 5 45 9 49C12 52 15 53 19 51C33 45 28 25 11 27L11 25C29 21 28 6 17 6C12 6 8 8 5 13Z"/>
        {[38, 77, 116].map(x => (
          <path key={x} transform={`translate(${x} 0)`} fillRule="evenodd"
            d="M3 54C17 50 25 39 27 26C16 37 0 31 0 17C0 6 8 0 18 0C31 0 36 11 35 23C34 38 22 53 3 56ZM27 22C28 12 25 3 17 3C10 3 8 10 8 16C8 29 19 32 27 22Z"/>
        ))}
      </g>
    </svg>
  )
}

interface HeaderProps {
  strategy: string
  sound: boolean
  onSound: () => void
  onStrategy: () => void
  onHelp: () => void
}

export function GameHeader({ strategy, sound, onSound, onStrategy, onHelp }: HeaderProps) {
  return (
    <Header>
      <button onClick={onStrategy} aria-haspopup="dialog" aria-label={`전략 관리, 현재 ${strategy}`} title="전략 관리">
        <Icon name="branch" size={18} /><span>{strategy}</span><Icon name="chevron" size={14} rotate={180} />
      </button>
      <h1 aria-label="3999"><Wordmark /></h1>
      <nav aria-label="게임 설정과 안내">
        <button onClick={onSound} aria-label="효과음" title={sound ? '효과음 끄기' : '효과음 켜기'} aria-pressed={sound}>
          <Icon name={sound ? 'sound' : 'muted'} size={21} />
        </button>
        <button onClick={onHelp} aria-label="게임 방법" title="게임 방법" aria-haspopup="dialog">
          <Icon name="help" size={21} /><span>게임 방법</span>
        </button>
      </nav>
    </Header>
  )
}
