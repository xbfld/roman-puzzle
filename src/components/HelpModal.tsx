import styled from 'styled-components'
import { GameDialog } from './GameDialog'
import { Icon } from './Icon'

const Guide = styled.div`
  color: var(--mist);
  font-size: .91rem;
  line-height: 1.7;
  strong, h3 { color: var(--ivory); }
  h3 { font-size: 1rem; margin: 22px 0 6px; }
  p + p { margin-top: 8px; }
  a { display: inline-flex; gap: 8px; align-items: center; min-height: 44px; }
  details { font-size: .82rem; color: var(--muted); border-top: 1px solid var(--line); }
  summary { display: list-item; padding: 12px 0; min-height: 44px; }
  dl { display: grid; grid-template-columns: auto 1fr; gap: 6px 16px; font-size: .86rem; }
  dt { font-weight: 600; color: var(--gold); }
`

const builtAt = new Intl.DateTimeFormat('ko-KR', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Seoul',
}).format(new Date(__BUILD_INFO__.builtAt))

export function HelpModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return (
    <GameDialog open={isOpen} title="게임 방법" onClose={onClose}>
      <Guide>
        <p><strong>로마 숫자를 순서대로 밟고 빈칸으로 돌아오세요.</strong> 레벨 4의 목표는 IV입니다. I와 V를 차례로 밟은 뒤 빈칸에 도착하면 레벨 5가 됩니다.</p>
        <h3>타일을 아끼는 법</h3>
        <p>금색 칸이 내 위치입니다. 화살표가 있는 빈칸으로 이동하면 타일 하나를 써서 다음 글자를 놓습니다. 이미 놓인 글자를 다시 밟으면 타일이 들지 않아요.</p>
        <p>마지막 글자를 밟은 뒤에는 빈칸이 쉼터가 됩니다. 쉼터에 도착하면 타일 하나를 얻습니다.</p>
        <h3>다른 길 시도하기</h3>
        <p>타임라인에서 이전 수로 돌아가 다른 곳으로 이동하면 새 전략이 생깁니다. 상단의 전략 이름을 눌러 전략을 바꾸거나 두 경로를 비교할 수 있어요. 비교 중에는 원래 기록이 유지됩니다.</p>
        <p>경로 추천은 현재 위치에서 약 12초 동안 최대 10레벨 앞까지 탐색합니다. 도달이나 최적 경로는 보장하지 않아요. 추천 전략을 열면 한 수씩 따라갈 수 있습니다.</p>
        <h3>조작과 단축키</h3>
        <dl>
          <dt>이동</dt><dd>칸 누르기, 방향키 또는 WASD</dd>
          <dt>화면 이동</dt><dd>보드 드래그 또는 보드에 초점을 두고 Shift + 방향키</dd>
          <dt>확대·축소</dt><dd>마우스 휠 또는 두 손가락</dd>
          <dt>한 수 이동</dt><dd>Z 되돌리기, Y 다시 실행</dd>
          <dt>레벨 이동</dt><dd>Shift + Z 또는 Shift + Y</dd>
          <dt>수동 슬롯</dt><dd>1~3 불러오기, Shift + 1~3 저장</dd>
        </dl>
        <a href="./docs/index.html"><Icon name="book" size={17} />문서 · 탐색 방법</a>
        <details>
          <summary>업데이트 정보</summary>
          <a href="https://github.com/xbfld" target="_blank" rel="noopener noreferrer">Made by @xbfld</a>
          <p>버전 {__BUILD_INFO__.version} · 빌드 {__BUILD_INFO__.commit}</p>
          <p><time dateTime={__BUILD_INFO__.builtAt}>{builtAt}</time> (한국 시간)에 생성한 배포본입니다.</p>
          <p>경로 탐색은 이동·회전·반전으로 같은 보드의 중복을 제거합니다. 찾은 경로는 원래 좌표와 방향으로 재생됩니다.</p>
        </details>
      </Guide>
    </GameDialog>
  )
}
