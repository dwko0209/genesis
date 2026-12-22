---
description: Standard Genesis web project folder structure (asset/img, asset/video, asset/font, css/reset|common|main_style|media, js/common.js, index.html)
---

# 웹 프로젝트 표준 폴더 및 파일 정리 규칙

이 프로젝트를 수정하거나 커밋/푸시할 때는 항상 아래 폴더 및 파일 구조를 유지한다.

```text
genesis/
├── asset/
│   ├── img/            # 모든 이미지 및 SVG 아이콘
│   ├── video/          # 모든 영상 파일(.mp4)
│   └── font/           # 로컬 폰트 파일(.otf)
├── css/
│   ├── reset.css       # @font-face, :root CSS 변수, 기본 리셋
│   ├── common.css      # 공통 레이아웃, 헤더/드로어, 푸터, 공통/로그인 모달
│   ├── main_style.css  # 메인 페이지 섹션별 스타일
│   └── media.css       # 반응형 미디어 쿼리
├── js/
│   └── common.js       # 공통 및 메인 인터랙션 스크립트
└── index.html          # 루트 HTML (CSS 로드 순서: reset -> common -> main_style -> media)
```

## 적용 원칙
- CSS 내부 경로: `../asset/img/`, `../asset/video/`, `../asset/font/`
- HTML/JS 내부 경로: `./asset/img/`, `./asset/video/`, `./asset/font/`
- 커밋·푸시 전 모든 신규 파일이 위 폴더에 분류되어 있고 깨진 경로가 없는지 확인한다.
