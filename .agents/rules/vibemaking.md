---
trigger: always_on
---

# VibeMaking 프로젝트 작업 규칙 (bokbootlab.com/vibemaking)

## 1. 작업 전 확인 및 변경 원칙
- 모든 작업 전에 `PRD.md`, `IA.md`, `design-analysis.md`, `AGENTS.md`와 기존 폴더 구조·공통 스타일·에셋을 먼저 확인한다.
- 확인된 사실과 추정을 명확히 구분한다.
- 사용자가 요청한 범위만 수정하며, 시안에 없는 기능·화면·에셋을 임의로 추가하지 않는다.
- 기존 코드·공통 스타일·에셋을 우선 재사용하고, 요청 없이 외부 패키지나 라이브러리를 추가하지 않는다.

## 2. 기술 스택
- 시맨틱 HTML, CSS Grid·Flexbox(CSS 변수 활용), 바닐라 JavaScript를 사용한다.
- React, Vue, TypeScript, Tailwind는 임의로 추가하지 않는다.
- 추가 모션 라이브러리(GSAP, ScrollTrigger, Lenis, Swiper 등)는 명시적으로 채택한 경우에만 사용한다.

## 3. 명명 규칙 (Identifiers)
- **CSS `class` 및 HTML `id`**: `snake_case` (예: `menu_button`, `site_nav`, `product_list`)
- **상태 클래스**: `is_active`, `is_open`, `is_selected` / **오류 클래스**: `has_error`
- **JavaScript 변수·함수·속성**: `camelCase` (예: `menuButton`, `siteNav`)
- **불리언(Boolean)**: `is`, `has`, `can`, `should`로 시작 (예: `isOpen`, `hasError`)
- **이벤트 처리 함수**: `handle`로 시작 (예: `handleMenuToggle`, `handleCategoryChange`)
- **JavaScript 클래스**: `PascalCase` / **전역 고정 상수**: `UPPER_SNAKE_CASE`
- 외부 라이브러리 API·필수 클래스, `aria-*` 및 `data-*` 속성은 원래 표기를 유지한다.

## 4. HTML · CSS · JavaScript · 접근성
- 시맨틱 태그(`header`, `nav`, `main`, `section`, `article`, `footer`)를 사용하고, 동작은 `button`, 이동은 `a`를 사용한다.
- 모든 입력은 `label`과 연결하고, 아이콘 대신 이모지를 사용하지 않는다.
- 기존 CSS 변수·디자인 토큰을 우선 사용하며 불필요한 `!important`를 쓰지 않는다.
- `focus-visible`, `prefers-reduced-motion`, 색상 외 상태 표시(텍스트/아이콘/ARIA)를 준수한다.
- 임시 `console.log`는 완료 전에 제거한다.

## 5. 검수 기준
- 시안별 실제 너비(1920px, 1024px/768px, 390px/360px)와 중간 너비에서 잘림·겹침·가로 스크롤·키보드 조작을 확인한다.
- 실행하지 않은 검증은 통과했다고 보고하지 않으며, 확인하지 못한 부분은 솔직히 구분해 보고한다.
