# 제네시스(GENESIS) 홈페이지 리뉴얼 디자인 분석표

## 확인한 자료

- 디자인 원본: [홈페이지 리뉴얼 — Web_디자인1차 (Figma)](https://www.figma.com/design/Cmrggym0x9cPy4NNSdBEVk/%ED%99%88%ED%8E%98%EC%9D%B4%EC%A7%80-%EB%A6%AC%EB%89%B4%EC%96%BC?node-id=2983-2545&m=dev)
  - 파일 키: `Cmrggym0x9cPy4NNSdBEVk` / 대상 노드: `2983:2545` (`Web_디자인1차`, 1920×8346px)
  - 피그마 문서 전체 페이지 구성: `구현`(대상), `컨폼`(비어 있음), `레퍼런스 / 디자인 와이어프레임`, `와이어 프레임`, `Lean UX Canvas`, `Components`
- 확인한 화면:
  - `구현` 페이지 내 단일 데스크톱 메인 랜딩 페이지 (`Web_디자인1차`, 1920×8346px)
  - 섹션 구성: 메인 히어로(`main`) → 차량 추천(`Section 01`) → 브랜드 스토리(`Section 02`) → 오너십(`Section 03`) → 고객 서비스(`Section 04`) → 멤버십 소개(`Section 03`) → 고객 지원(`Section 05`) → 푸터(`Footer`)
- 실제 에셋 위치: 피그마 원본에서 38개 이미지·SVG 에셋 추출 및 로컬 저장 완료
  - 이미지·아이콘 저장 경로: `assets/images/` (PNG 21개, SVG 17개, 총 38개 파일 저장 및 HTML/CSS 연결 완료)
  - 비디오 폴더: `assets/vid/` (피그마 `Web_디자인1차` 내 비디오 에셋 없음 — 히어로 영역은 정적 PNG 이미지 `hero_gv80_bg.png` 사용)

---

## 화면 목록

| 화면(섹션) | 목적 | 주요 행동 | 필요한 상태 |
|---|---|---|---|
| **메인 히어로 (`main`)** | 대표 모델(GV80 하이브리드) 노출 및 주요 탐색 진입 | 햄버거 메뉴 열기, 상단 내비게이션 이동(뉴스룸·부티크·로그인), CTA 클릭(차량 자세히 보기·견적 내기·시승 신청) | 기본, 메뉴/링크 Hover(골드 밑줄), 햄버거 메뉴 열림 상태 |
| **Section 01 \| 차량 추천** | 라이프스타일 조건에 맞는 제네시스 차량 탐색·비교 | 선호 차종(승용/SUV)·주행 목적(출퇴근/패밀리카/장거리)·선호 연료(가솔린/HEV/EV) 필터 선택, 비교 추천 차량 확인, `나에게 맞는 차량 비교하기` 이동 | 기본(G80 vs GV70), 필터 버튼 선택/미선택, 조건 일치 결과 없음(빈 상태) |
| **Section 02 \| 브랜드 스토리** | 제네시스 브랜드 철학·디자인·미래 방향성 전달 | 5개 스토리 카드(01~05) Hover 및 클릭(`자세히 보기 →`) | 기본, 카드 Hover 전환, 상세 이동/로딩 |
| **Section 03 \| 오너십** | 차량 관리·정비·예약·디지털 케어 서비스 안내 | 4개 오너십 카드(01~04) 마우스 오버 및 `자세히 보기 →`, `제네시스 오너십 전체 보기 →` 클릭 | 기본, 카드별 Mouse Enter 확장/강조 전환 |
| **Section 04 \| 고객 서비스** | 고객 지원 카테고리별 빠른 진입 제공 | 6개 서비스 카드(차량 관련 문의·정비 서비스·거점 찾기·멤버십 문의·MY GENESIS·블루링크) Hover 및 `자세히 보기 →` 클릭 | 기본, 카드 Hover 전환 |
| **Section 03 \| 멤버십 소개** | 4대 멤버십 혜택 영역 소개 | 하단 4개 탭/항목(`01 VEHICLE CARE`, `02 LIFESTYLE`, `03 DINING & CULTURE`, `04 EXCLUSIVE`) 전환, `멤버십 자세히 보기 →` 클릭 | 기본(01 활성), 항목별 Mouse Enter 인터랙션 전환, 버튼 Hover |
| **Section 05 \| 고객 지원** | 자주 찾는 질문 확인, 최근 문의 조회, 1:1 상담 접수 | FAQ 항목 클릭·`전체 보기`, 최근 문의 내역 확인, 1:1 상담 폼 입력(이름·연락처·차종·차량번호·이메일·문의 유형 등) 및 제출 | 기본, 입력 포커스, 제출 중(로딩), 유효성 오류, 제출 완료, 비로그인/문의 없음(빈 상태) |
| **Footer \| 정보 · 정책** | 브랜드 정보·약관·SNS·저작권 안내 | 회사 정보 링크(브랜드 소개·뉴스룸·채용 정보·제휴 문의·글로벌 사이트), 정책 링크(사이트맵·쿠키 정책·이용약관·개인정보 처리방침·법적 고지), SNS 아이콘(Instagram·YouTube·Facebook) 이동 | 기본, 링크 Hover |

---

## 공통 영역

- **헤더 (`header`, `w: 1600px`, `top: 43px`)**
  - 좌측(`gap: 36px`): 햄버거 메뉴 아이콘(`28×19px`, 클릭 시 메뉴 상태 전환) + 제네시스 로고(`231×45px`)
  - 우측(`gap: 56px`): 텍스트 메뉴 3개 (`뉴스룸`, `부티크`, `로그인`)
  - 현재 메뉴 / Hover 표시 방식: 텍스트 아래 `1.5px` 높이의 골드 밑줄(`#c6a477`)이 좌측에서 펼쳐지는 인터랙션(`밑줄 펼침`)
- **푸터 (`Footer | 정보 · 정책`, `1920×466px`)**
  - 상단 좌측(`info`): 브랜드 소개, 뉴스룸, 채용 정보, 제휴 문의, 글로벌 사이트
  - 상단 중앙(`sns`): Instagram, YouTube, Facebook (`27×27px` 아이콘, `gap: 27px`)
  - 상단 우측: 제네시스 로고 (`304×80px`)
  - 중간 구분선 (`1649×1px`)
  - 하단 좌측(`info_3`): 사이트맵, 쿠키 정책, 이용약관, 개인정보 처리방침, 법적 고지
  - 하단 우측(`copy right`): 저작권 표기 영역
- **공통 버튼**
  - **히어로 텍스트 링크 CTA**: `차량 자세히 보기`, `견적 내기`, `시승 신청` — 흰색 텍스트 + Hover 시 `#c6a477` `1.5px` 밑줄 펼침
  - **필터 토글 버튼 (`Section 01`)**: `94×39px`, `rounded-[4.8px]`, 선택 시 `#d9cbb8` 배경 + `#141414` 텍스트, 기본/비선택 시 반투명 배경(`#ffffff0d`, `#ffffff12`) + 테두리(`#ffffff73`/`#ffffff80`) + 흰색 텍스트
  - **솔리드 CTA 버튼 (`Section 03 멤버십`)**: `184×44px`, Mouse Enter 시 컴포넌트 상태 전환(`2888:1802`)
  - **텍스트 + 화살표 링크**: `자세히 보기 →`, `전체 보기 →`, `나에게 맞는 차량 비교하기 →`, `제네시스 오너십 전체 보기 →`
  - *참고*: `focus`, `disabled` 상태 시안은 피그마에 별도로 정의되어 있지 않음
- **공통 카드**
  - **브랜드 스토리 카드 (`Section 02`)**: 비대칭 5카드 벤토 그리드(`1407×699px`) — 좌측 대형 1개(`680×699px`) + 우측 2×2 소형 4개(`337×337px`), 배경 이미지 + 어두운 그라데이션 오버레이 + 제목/설명/`자세히 보기 →`, Hover 시 컴포넌트 전환
  - **오너십 카드 (`Section 03`)**: 가로 4열 메뉴형 카드(`1800×650px`), 번호(`01`~`04`) + 제목 + 설명 + `자세히 보기 →`, Mouse Enter 시 활성 카드 전환
  - **고객 서비스 카드 (`Section 04`)**: 3열 × 2행 균등 그리드(`1584×676px`, 카드당 `509.3×326px`, 행 간격 `24px`, 열 간격 `28px`), 배경 이미지 + 제목 + 부제 + `자세히 보기 →`, Hover 시 상태 전환

---

## 디자인 토큰

> 피그마 Variables(`get_variable_defs`)는 비어 있으며(`{}`), 아래 값은 `Web_디자인1차` 각 섹션 노드에서 직접 추출한 실제 스타일 값입니다.

- **배경색**
  - 다크 히어로 / 딥 블랙: `#070b08`, `#1a1a1a`, `#1c1b19`
  - 다크 차콜 / 웜 다크: `#242321`, `#242522`, `#262421`, `#3a3a3a`
  - 라이트 / 웜 아이보리(오너십·고객지원 패널): `#f5f4f0`, `#f8f7f4`, `#f6f3ef`, `#e9e9e9`, `#e4e4e4`, `#dbdbdb`
  - 반투명/오버레이: `#ffffff0d`, `#ffffff12`, `#2b2b2b4d`, `#77766f66`, `rgba(0, 0, 0, 0.16 ~ 0.79)`
- **본문색**
  - 다크 배경 위 주 텍스트: `#ffffff`, `#f5f4f0`, `#f6f3ef`, `#cfcfcf`
  - 다크 배경 위 보조 텍스트: `#d6d1cb`, `#b8b6b0`, `#b7b4ae`, `#b6aea1`
  - 라이트 배경 위 주/보조 텍스트: `#141414`, `#171717`, `#242424`, `#242321` / `#535353`, `#5c5c5c`, `#625d54`, `#636363`, `#727272`
- **강조색 / 보더**
  - 골드·베이지 포인트: `#c6a477` (헤더/히어로 밑줄), `#d9cbb8` (필터 활성), `#d8c7ae`, `#e6d6b8`, `#b7a88b`, `#b49a79`
  - 구분선/테두리: `#ddd8ce`, `#d5d1c9`, `#d6cfc7`, `#c4c4c4`, `#89857e`, `#1414141a`
- **제목 폰트**
  - `GenesisSans_Text_KR_OTF` (`Regular`, `Medium`, `Bold`)
  - 주요 크기: `111px` (GV80 히어로 모델명), `60px` (섹션 메인 타이틀), `40px` / `39px` (히어로 서브 타이틀), `32px` / `29px` / `28px` / `25px` (서브 헤딩·영문 라벨)
- **본문 폰트**
  - `GenesisSans_Text_KR_OTF` (`Regular`, `Medium`), `Noto_Sans_KR` (`Regular`, `Medium`), `Inter` (`Medium`), `Pretendard_Variable` (`ExtraLight`)
  - 주요 크기: `24px`, `20px`, `19px`, `18px`, `17px`, `16px`, `15px`, `14px`, `13px`
- **기본 간격**
  - 데스크톱 캔버스 폭 `1920px`, 주요 콘텐츠 컨테이너 폭 `1600px` (좌우 여백 `160px`, 8.33%)
  - 확인된 간격 규칙: `4px` / `8px` 기반 중심 (`6px`, `8px`, `10px`, `12px`, `14px`, `16px`, `24px`, `28px`, `33px`, `36px`, `40px`, `52px`, `54px`, `56px`)
- **라운드 (`border-radius`)**
  - 버튼/작은 요소: `4px`, `4.8px`, `8px`
  - 카드/입력창: `10px`, `12px`, `20px`
  - 대형 패널 (`Section 05 고객지원 패널`): `32px`
- **그림자 (`box-shadow`)**
  - 확인된 값: `0px 4px 4px #0000002b` (단일 그림자 패턴 확인, 그 외 대부분은 그라데이션 오버레이 및 보더로 깊이 표현)

---

## 반응형

- 피그마 `구현` 페이지 및 전체 문서를 확인한 결과, **현재 디자인된 시안은 데스크톱 `1920px` 단일 해상도(`Web_디자인1차`, 1920×8346px)만 존재**합니다.
- 태블릿(`1024px`, `768px`) 및 모바일(`390px`, `375px`) 전용 프레임이나 브레이크포인트 가이드는 피그마에 정의되어 있지 않습니다.
- 실제 구현 시 데스크톱 `1920px` (콘텐츠 폭 `1600px`)을 기준으로 반응형 브레이크포인트별 그리드 축소 규칙(예: 3열→2열→1열, 4열→2열→1열, 1:1 상담 2단→1단)을 별도로 확정해야 합니다.

---

## 인터랙션

> `get_interaction_context`로 `Web_디자인1차` 내 총 **31건의 프로토타입 인터랙션**을 직접 확인했습니다. 키프레임 모션(`get_motion_context`)은 0건입니다.

- **메뉴**
  - 햄버거 버튼(`ham`): `ON_CLICK` → `CHANGE_TO 2891:1863` (전체 메뉴 열기/전환)
  - 헤더 내비게이션(`뉴스룸`, `부티크`, `로그인`): `ON_HOVER` → 각 Hover Variant로 전환 (하단 `#c6a477` 골드 밑줄 펼침)
- **버튼**
  - 히어로 CTA 3종(`차량 자세히 보기`, `견적 내기`, `시승 신청`): `ON_HOVER` → 각 Hover Variant로 전환 (`#c6a477` 골드 밑줄 펼침)
  - 멤버십 `CTA Button` (`멤버십 자세히 보기 →`): `MOUSE_ENTER` → `CHANGE_TO 2888:1802`
  - *미정의*: `pressed`, `disabled` 상태 인터랙션은 피그마에 없음
- **카드 / 탭 인터랙션**
  - 브랜드 스토리 카드 5종(`01`~`05`): `ON_HOVER` → 각 Hover Variant 전환 (`ON_CLICK`은 현재 `NONE`)
  - 오너십 카드 4종(`01`~`04`): `MOUSE_ENTER` → 각 활성 Variant 전환 (`2378:194`, `2378:231`, `2378:268`, `2378:305`)
  - 고객 서비스 카드 6종: `ON_HOVER` → 각 Hover Variant 전환
  - 멤버십 탭 3종(`LIFESTYLE`, `DINING & CULTURE`, `EXCLUSIVE`): `MOUSE_ENTER` → 각 인터랙션 Variant 전환 (`2886:1785`, `2886:1794`, `2886:1803`)
- **스크롤**
  - 피그마 프로토타입에 명시된 스크롤 트리거/패럴랙스 동작은 없음 (일반 세로 스크롤 구조)
- **애니메이션**
  - 피그마 타임라인 키프레임 애니메이션(`get_motion_context`): 없음 (`0건`)
  - 프로토타입 컴포넌트 Variant 전환(`CHANGE_TO`) 기반의 Hover/Mouse Enter 전환만 존재

---

## 에셋

> 에셋 저장 경로: `C:\Users\EZEN\.gemini\antigravity\scratch\genesis\assets\` (`assets/images/`에 38개 파일 저장 및 웹 페이지 연결 완료, `assets/vid/` 폴더 생성 완료)

- **로고**
  - 헤더 로고 (PNG): `assets/images/genesis_logo_header.png` (식별 완료)
  - 푸터 로고: `Footer | 정보 · 정책` 노드(`2983:2751`)에 존재하나 세부 추출 권한 거부로 미추출
- **이미지 (총 21개 PNG 식별)**
  - 히어로: `assets/images/hero_gv80_bg.png`, `assets/images/hero_gv60_bg.png`, `assets/images/hero_gv90_bg.png`
  - 차량 추천: `assets/images/sec01_vehicle_bg.png`
  - 브랜드 스토리: `assets/images/sec02_brand_bg.png`, `sec02_brand_card01_origin.png` ~ `sec02_brand_card05_future.png`
  - 오너십: `assets/images/sec03_ownership_banner_bg.png`, `sec03_ownership_card01_status.png`, `sec03_ownership_card02_maintenance.png`, `sec03_ownership_card03_reservation.png`, `sec03_ownership_card04_digital.png`, `sec03_ownership_extra.png`
  - 고객 서비스: `assets/images/sec04_service_card01_inquiry.png` ~ `sec04_service_card06_bluelink.png`
  - 멤버십: `assets/images/sec03_membership_01_vehicle.png`, `sec03_membership_02_lifestyle.png`, `sec03_membership_03_dining.png`, `sec03_membership_04_exclusive.png`
  - 고객 지원: `assets/images/sec05_support_bg.png`
- **비디오 (`assets/vid/`)**
  - 피그마 `Web_디자인1차` 내 포함된 비디오 파일 없음 (`assets/vid/` 빈 폴더로 생성됨)
- **아이콘 / SVG (총 17개 SVG 식별)**
  - 헤더/히어로: `icon_hamburger.svg` 및 텍스트 마스크 SVG 6종(`header_nav_*_mask.svg`, `hero_cta_*_mask.svg`)
  - 화살표/장식: `icon_arrow_right_vehicle.svg`, `icon_arrow_right_sm.svg`, `icon_arrow_right_md.svg`, `icon_support_accent.svg`
  - 멤버십 아이콘 4종: `icon_membership_01_car.svg`, `icon_membership_02_lifestyle.svg`, `icon_membership_03_dining.svg`, `icon_membership_04_exclusive.svg`
  - 푸터 SNS 아이콘(`simple-icons:instagram`, `simple-icons:youtube`, `simple-icons:facebook`): 메타데이터에서 이름 확인(Simple Icons 세트 사용)
- **폰트**
  - `GenesisSans_Text_KR_OTF` (제네시스 전용 폰트 — 라이선스/로컬 폰트 파일 별도 필요)
  - `Noto Sans KR` (Google Fonts: `https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500&display=swap`)
  - `Inter` (Google Fonts: `https://fonts.googleapis.com/css2?family=Inter:wght@500&display=swap`)
  - `Pretendard Variable` (공식 CDN: `https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/variable/pretendardvariable.min.css`)

---

## 확인된 사실

- 피그마 파일(`홈페이지 리뉴얼`)의 `구현` 페이지에는 데스크톱 1920px 단일 메인 화면(`Web_디자인1차`, 1920×8346px)이 배치되어 있음.
- 디자인 토큰은 Figma Variables가 아닌 레이어별 직접 스타일로 적용되어 있으며, 다크 톤(`#070b08`, `#242321`, `#262421`)과 라이트 아이보리 톤(`#f5f4f0`, `#f8f7f4`) 및 골드 포인트(`#c6a477`, `#d9cbb8`) 조합을 사용함.
- 총 31개의 프로토타입 인터랙션(Hover/Mouse Enter/Click 기반 Variant 전환)이 설정되어 있으며, 키프레임 타임라인 애니메이션은 없음.
- `Section 03` 번호가 피그마 레이어명에서 `Section 03 | 오너십`과 `Section 03 | 멤버십 소개` 두 곳에 중복 표기되어 있음.
- 메인 히어로를 포함해 모든 미디어 요소가 정적 이미지(PNG/SVG)이며 비디오 레이어는 없음.

---

## 아직 확인하지 못한 내용

- **비디오 에셋 출처**: `assets/vid/`에 넣을 제네시스 영상 파일(예: 히어로 배경 영상 등)이 별도로 있는지 확인이 필요합니다.
- **푸터 상세 스타일·에셋**: `Footer | 정보 · 정책` 섹션의 `get_design_context` 권한이 거부되어 푸터 배경색, 정확한 폰트 크기, 푸터 로고 이미지 및 SNS 아이콘 파일은 아직 추출하지 못했습니다.
- **서브 페이지 및 햄버거 메뉴 열린 화면**: 상세 페이지, 검색 페이지, 견적/시승 페이지, 햄버거 메뉴 펼침 시 화면(`2891:1863` 등)의 상세 구성은 아직 확인하지 않았습니다.
- **반응형 브레이크포인트 기준**: 태블릿/모바일 시안이 없어 어떤 해상도에서 어떻게 레이아웃을 전환할지 결정이 필요합니다.
- **전용 폰트 파일**: `GenesisSans_Text_KR_OTF` 폰트 파일(OTF/WOFF2) 보유 여부 또는 대체 폰트(`Pretendard` / `Noto Sans KR`) 사용 여부 확인이 필요합니다.
- **폼·필터 동작 규칙**: `Section 01` 차량 추천 필터 조합별 추천 결과 데이터 및 `Section 05` 1:1 상담 폼의 필수 입력 항목·유효성 검사·제출 후 동작 정의가 필요합니다.
