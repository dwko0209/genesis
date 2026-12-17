(() => {
  // 0. 도입부 전시장 슬라이딩 도어 인트로 (0~240vh) + 메인 히어로 300vh 스크롤/영상 종료 자동 전환
  const siteHeader = document.getElementById('siteHeader');
  const heroTrack = document.getElementById('hero');
  const heroSlidesWrap = document.querySelector('#hero .hero-slides');
  const heroSlides = document.querySelectorAll('.hero-slide');
  const heroContents = document.querySelectorAll('.hero-slide .hero__content');
  const heroProgressEl = document.querySelector('#hero .hero-progress');
  const heroVideos = document.querySelectorAll('.hero-slide .hero_bg_video');
  const heroDots = document.querySelectorAll('.hero-dot');
  const heroProgressFill = document.getElementById('heroProgressFill');

  const introDoorOverlay = document.getElementById('intro_door_overlay');
  const introDoorScene = document.getElementById('intro_door_scene');
  const introDoorOpen = document.getElementById('intro_door_open');
  const introHeadlampIgnition = document.getElementById('intro_headlamp_ignition');
  const introDoorLeft = document.getElementById('intro_door_left');
  const introDoorRight = document.getElementById('intro_door_right');
  const introDoorFloorFade = document.getElementById('intro_door_floor_fade');
  const introDoorGuide = document.getElementById('intro_door_guide');
  const introHeadlampBloom = document.getElementById('intro_headlamp_bloom');
  const introIvoryVeil = document.getElementById('intro_ivory_veil');

  const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
  const easeOutCubicHero = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOutSineHero = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  // cubic-bezier(0.16, 1, 0.3, 1) 감속 커브 보간 (초반 부드럽게 출발 -> 후반부 묵직하게 감속 안착)
  const easeDoorDecel = (x) => {
    const t = clamp(x, 0, 1);
    if (t === 0 || t === 1) return t;
    let u = t;
    for (let i = 0; i < 6; i += 1) {
      const inv = 1 - u;
      const cx = 3 * inv * inv * u * 0.16 + 3 * inv * u * u * 0.3 + u * u * u;
      const dx = 3 * inv * inv * 0.16 + 6 * inv * u * (0.3 - 0.16) + 3 * u * u * (1 - 0.3);
      if (Math.abs(dx) < 1e-6) break;
      u = clamp(u - (cx - t) / dx, 0, 1);
    }
    const inv = 1 - u;
    return 3 * inv * inv * u * 1 + 3 * inv * u * u * 1 + u * u * u;
  };
  const isHeroReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let activeHeroIndex = -1;
  let lastScrollHeroIndex = 0;
  let hasTriggeredHeroAdvance = false;
  let hasIntroEnteredHero = isHeroReducedMotion;
  let heroCleanupTimer = null;
  let heroScrollLockTimer = null;
  let isHeroProgrammaticScroll = false;

  const getHeroPhaseMetrics = () => {
    const vh = Math.max(1, window.innerHeight);
    const totalScrollable = heroTrack ? Math.max(1, heroTrack.offsetHeight - vh) : 1;
    const introSpan = isHeroReducedMotion || !introDoorOverlay ? 0 : Math.min(totalScrollable * 0.66, vh * 3.5);
    const heroSpan = Math.max(1, totalScrollable - introSpan);
    const scrolled = heroTrack ? clamp(-heroTrack.getBoundingClientRect().top, 0, totalScrollable) : 0;
    const introP = introSpan > 0 ? clamp(scrolled / introSpan, 0, 1) : 1;
    const heroP = clamp((scrolled - introSpan) / heroSpan, 0, 1);
    return { vh, totalScrollable, introSpan, heroSpan, scrolled, introP, heroP };
  };

  const isHeroInViewport = () => {
    if (!heroTrack) return true;
    const rect = heroTrack.getBoundingClientRect();
    return rect.bottom > window.innerHeight * 0.15 && rect.top < window.innerHeight * 0.85;
  };

  const getHeroScrollIndex = () => {
    if (!heroTrack || heroSlides.length === 0) return 0;
    const { heroP } = getHeroPhaseMetrics();
    if (heroP < 1 / 3) return 0;
    if (heroP < 2 / 3) return 1;
    return 2;
  };

  const playVideoSafely = (videoEl) => {
    if (!videoEl) return;
    videoEl.muted = true;
    videoEl.playsInline = true;
    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  };

  const activateHeroSlide = (nextIndex, options = {}) => {
    if (heroSlides.length === 0) return;
    const { forceRestart = false } = options;
    const total = heroSlides.length;
    const targetIdx = ((nextIndex % total) + total) % total;

    if (!forceRestart && targetIdx === activeHeroIndex) {
      playVideoSafely(heroVideos[targetIdx]);
      return;
    }

    activeHeroIndex = targetIdx;
    hasTriggeredHeroAdvance = false;
    clearTimeout(heroCleanupTimer);

    // 다음 영상을 먼저 0초부터 재생 시작해 크로스페이드 시 검은 화면 깜빡임 방지
    const activeVideo = heroVideos[targetIdx];
    if (activeVideo) {
      try {
        activeVideo.currentTime = 0;
      } catch {}
      playVideoSafely(activeVideo);
    }

    heroSlides.forEach((slide, idx) => {
      slide.classList.toggle('is-active', idx === targetIdx);
    });

    heroDots.forEach((dot, idx) => {
      const isAct = idx === targetIdx;
      dot.classList.toggle('is-active', isAct);
      dot.setAttribute('aria-selected', String(isAct));
    });

    if (heroProgressFill) {
      heroProgressFill.style.width = '0%';
    }

    // 크로스페이드(650ms) 종료 후 비활성 영상 일시정지 및 0초 대기
    heroCleanupTimer = setTimeout(() => {
      heroVideos.forEach((vid, idx) => {
        if (idx !== activeHeroIndex) {
          vid.pause();
          try {
            vid.currentTime = 0;
          } catch {}
        }
      });
    }, 680);
  };

  const lockAllHeroVideos = () => {
    clearTimeout(heroCleanupTimer);
    heroVideos.forEach((vid) => {
      vid.pause();
      try {
        vid.currentTime = 0;
      } catch {}
    });
    if (heroProgressFill) {
      heroProgressFill.style.width = '0%';
    }
  };

  const advanceHeroToNext = () => {
    const { introP } = getHeroPhaseMetrics();
    if (introP < 0.92 || hasTriggeredHeroAdvance || !isHeroInViewport()) return;
    hasTriggeredHeroAdvance = true;
    activateHeroSlide(activeHeroIndex + 1, { forceRestart: true });
  };

  // 스크롤 관성 보간 상태 (rAF lerp: 묵직하고 부드러운 감쇠)
  const INTRO_LERP_FACTOR = 0.08;
  let introTargetP = 0;
  let introCurrentP = 0;
  let introRafId = null;

  const renderIntroDoorSequence = (p) => {
    if (isHeroReducedMotion || !introDoorOverlay) {
      if (siteHeader) siteHeader.classList.remove('is_intro_hidden');
      return;
    }

    // 1) 12% ~ 50%: 물리적 좌·우 문 슬라이딩 (easeInOutCubic, 0% -> ±52%)
    const doorRaw = clamp((p - 0.12) / 0.38, 0, 1);
    const doorEased = easeInOutCubic(doorRaw);
    const doorShift = (doorEased * 52).toFixed(3);
    const isDoorsGone = doorEased >= 0.999;

    if (introDoorLeft) {
      introDoorLeft.style.transform = `translate3d(-${doorShift}%, 0, 0)`;
      introDoorLeft.style.visibility = isDoorsGone ? 'hidden' : 'visible';
    }
    if (introDoorRight) {
      introDoorRight.style.transform = `translate3d(${doorShift}%, 0, 0)`;
      introDoorRight.style.visibility = isDoorsGone ? 'hidden' : 'visible';
    }

    // 하단 다크 페이드 & WELCOME TO GENESIS 텍스트: 12% ~ 42% 부드럽게 위로 사라짐
    const guideT = easeInOutCubic(clamp((p - 0.12) / 0.3, 0, 1));
    const guideOpacity = Number((1 - guideT).toFixed(3));
    if (introDoorGuide) {
      introDoorGuide.style.opacity = String(guideOpacity);
      introDoorGuide.style.transform = `translate3d(-50%, ${(-guideT * 12).toFixed(2)}px, 0)`;
      introDoorGuide.style.visibility = guideOpacity > 0.002 ? 'visible' : 'hidden';
    }
    if (introDoorFloorFade) {
      introDoorFloorFade.style.opacity = String(guideOpacity);
      introDoorFloorFade.style.visibility = guideOpacity > 0.002 ? 'visible' : 'hidden';
    }

    // 2) 배경 씬 스케일:
    //    12% ~ 50% 미세 전진 (1.0 -> 1.08) / 65% ~ 88% 헤드라이트 중심 줌인 (1.08 -> 3.4)
    const advanceT = easeInOutCubic(doorRaw);
    const zoomT = easeInOutCubic(clamp((p - 0.65) / 0.23, 0, 1));
    const sceneScale = (1 + advanceT * 0.08 + zoomT * 2.32).toFixed(4);
    if (introDoorScene) {
      introDoorScene.style.transform = `scale(${sceneScale})`;
    }

    // 3) 50% ~ 65%: 두 줄 헤드라이트 점등 세레머니 (brightness 0.55 -> 1.0, LED 발광 0 -> 1)
    const igniteT = easeInOutSineHero(clamp((p - 0.5) / 0.15, 0, 1));
    if (introDoorOpen) {
      const brightnessVal = (0.55 + igniteT * 0.45).toFixed(3);
      introDoorOpen.style.filter = `brightness(${brightnessVal})`;
    }
    if (introHeadlampIgnition) {
      const igniteOpacity = Number(igniteT.toFixed(3));
      introHeadlampIgnition.style.opacity = String(igniteOpacity);
    }

    // 4) 65% ~ 88%: 헤드라이트 방사형 글로우 (opacity 0 -> 1, scale 0.4 -> 4.5)
    if (introHeadlampBloom) {
      const isBloomActive = p >= 0.65 && p < 0.89;
      const bloomT = easeInOutSineHero(clamp((p - 0.65) / 0.21, 0, 1));
      const bloomScale = (0.4 + bloomT * 4.1).toFixed(4);
      introHeadlampBloom.style.opacity = isBloomActive ? String(Number(bloomT.toFixed(3))) : '0';
      introHeadlampBloom.style.transform = `scale(${bloomScale})`;
      introHeadlampBloom.style.visibility = isBloomActive ? 'visible' : 'hidden';
    }

    // 5) 65% ~ 100%: 웜 아이보리 화이트 플래시 (65%->86% 확산 / 86%->88% 유지 / 88%->100% 페이드아웃)
    let veilOpacity = 0;
    if (p >= 0.65 && p < 0.86) {
      veilOpacity = easeInOutSineHero((p - 0.65) / 0.21);
    } else if (p >= 0.86 && p <= 0.88) {
      veilOpacity = 1;
    } else if (p > 0.88 && p < 1) {
      veilOpacity = 1 - easeInOutSineHero((p - 0.88) / 0.12);
    }
    const veilVal = Number(veilOpacity.toFixed(3));
    if (introIvoryVeil) {
      introIvoryVeil.style.opacity = String(veilVal);
      introIvoryVeil.style.visibility = veilVal > 0.002 ? 'visible' : 'hidden';
    }

    // 화이트 완전 덮임 시점(86%)에 인트로 오버레이 숨김
    introDoorOverlay.style.display = p >= 0.86 ? 'none' : '';

    // 0% ~ 86% Main Hero 영상 차단/정지 잠금 -> 87%부터 노출 및 재생 시작
    const isHeroVideoUnlocked = p >= 0.87;
    if (heroSlidesWrap) {
      heroSlidesWrap.style.opacity = isHeroVideoUnlocked ? '1' : '0';
      heroSlidesWrap.style.visibility = isHeroVideoUnlocked ? 'visible' : 'hidden';
      heroSlidesWrap.style.transform = '';
    }

    if (isHeroVideoUnlocked && !hasIntroEnteredHero) {
      hasIntroEnteredHero = true;
      activateHeroSlide(0, { forceRestart: true });
    } else if (p < 0.85) {
      if (hasIntroEnteredHero || activeHeroIndex !== -1) {
        hasIntroEnteredHero = false;
        activeHeroIndex = -1;
      }
      lockAllHeroVideos();
    }

    // 92% ~ 100% 히어로 타이틀 & 인디케이터 등장
    const uiFadeT = easeOutCubicHero(clamp((p - 0.92) / 0.08, 0, 1));
    heroContents.forEach((el) => {
      el.style.opacity = p >= 0.995 ? '' : String(Number(uiFadeT.toFixed(3)));
      el.style.transform = p >= 0.995 ? '' : `translate3d(0, ${((1 - uiFadeT) * 14).toFixed(1)}px, 0)`;
    });
    if (heroProgressEl) {
      heroProgressEl.style.opacity = p >= 0.995 ? '' : String(Number(uiFadeT.toFixed(3)));
      heroProgressEl.style.pointerEvents = p >= 0.94 ? 'auto' : 'none';
    }

    // 상단 메뉴바 양방향 연동: currentProgress < 0.92 숨김 / >= 0.92 노출
    if (siteHeader) {
      siteHeader.classList.toggle('is_intro_hidden', p < 0.92);
    }
  };

  const tickIntroRaf = () => {
    const diff = introTargetP - introCurrentP;
    if (Math.abs(diff) < 0.0004) {
      introCurrentP = introTargetP;
      renderIntroDoorSequence(introCurrentP);
      introRafId = null;
      return;
    }
    introCurrentP += diff * INTRO_LERP_FACTOR;
    renderIntroDoorSequence(introCurrentP);
    introRafId = requestAnimationFrame(tickIntroRaf);
  };

  const updateIntroDoorSequence = (immediate = false) => {
    if (isHeroReducedMotion || !introDoorOverlay) {
      if (siteHeader) siteHeader.classList.remove('is_intro_hidden');
      return;
    }
    introTargetP = getHeroPhaseMetrics().introP;
    if (immediate) {
      introCurrentP = introTargetP;
      renderIntroDoorSequence(introCurrentP);
      return;
    }
    if (introRafId === null) {
      introRafId = requestAnimationFrame(tickIntroRaf);
    }
  };

  const syncHeroWithScroll = () => {
    if (!heroTrack || heroSlides.length === 0) return;
    updateIntroDoorSequence(true);
    if (isHeroProgrammaticScroll || !isHeroInViewport()) return;

    const { introP } = getHeroPhaseMetrics();
    if (introP < 0.95) {
      lastScrollHeroIndex = 0;
      return;
    }

    const scrollIdx = getHeroScrollIndex();
    if (scrollIdx !== lastScrollHeroIndex) {
      lastScrollHeroIndex = scrollIdx;
      activateHeroSlide(scrollIdx);
    }
  };

  heroVideos.forEach((videoEl, idx) => {
    videoEl.loop = false;
    videoEl.muted = true;
    videoEl.playsInline = true;

    videoEl.addEventListener('timeupdate', () => {
      if (idx !== activeHeroIndex || !isHeroInViewport()) return;
      const { introP } = getHeroPhaseMetrics();
      if (introP < 0.9) return;

      const dur = videoEl.duration;
      if (!Number.isFinite(dur) || dur <= 0) return;

      const pct = clamp((videoEl.currentTime / dur) * 100, 0, 100);
      if (heroProgressFill) {
        heroProgressFill.style.width = `${pct.toFixed(1)}%`;
      }

      // 영상을 끝까지 시청한 경우 종료 0.42초 전 선제 크로스페이드로 다음 영상 자동 전환
      if (!hasTriggeredHeroAdvance && dur > 1 && videoEl.currentTime >= dur - 0.42) {
        advanceHeroToNext();
      }
    });

    videoEl.addEventListener('ended', () => {
      if (idx !== activeHeroIndex || !isHeroInViewport()) return;
      advanceHeroToNext();
    });
  });

  heroDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const targetIdx = Number(dot.dataset.slideTarget);
      if (Number.isNaN(targetIdx)) return;

      lastScrollHeroIndex = targetIdx;
      hasIntroEnteredHero = true;
      activateHeroSlide(targetIdx, { forceRestart: true });

      if (heroTrack) {
        const { introSpan, heroSpan } = getHeroPhaseMetrics();
        const ratios = [0, 0.5, 1];
        const targetScrollY = heroTrack.offsetTop + introSpan + heroSpan * (ratios[targetIdx] ?? 0);
        isHeroProgrammaticScroll = true;
        clearTimeout(heroScrollLockTimer);
        window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
        heroScrollLockTimer = setTimeout(() => {
          isHeroProgrammaticScroll = false;
          lastScrollHeroIndex = getHeroScrollIndex();
          updateIntroDoorSequence(true);
        }, 700);
      }
    });
  });

  window.addEventListener('scroll', syncHeroWithScroll, { passive: true });
  window.addEventListener('resize', syncHeroWithScroll);

  if (heroSlides.length > 0) {
    lastScrollHeroIndex = getHeroScrollIndex();
    if (isHeroReducedMotion || getHeroPhaseMetrics().introP >= 0.87) {
      hasIntroEnteredHero = true;
      activateHeroSlide(lastScrollHeroIndex, { forceRestart: true });
    } else {
      lockAllHeroVideos();
    }
    updateIntroDoorSequence(true);
  }

  // 1. 헤더 스크롤 상태 & 햄버거 드로어
  const hamBtn = document.getElementById('hamBtn');
  const navDrawer = document.getElementById('navDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const drawerClose = document.getElementById('drawerClose');
  const drawerLinks = document.querySelectorAll('.drawer-link, .nav-drawer__utility a');

  const onScroll = () => {
    if (window.scrollY > 40) {
      siteHeader.classList.add('is-scrolled');
    } else {
      siteHeader.classList.remove('is-scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setDrawer = (open) => {
    navDrawer.classList.toggle('is-open', open);
    drawerBackdrop.classList.toggle('is-open', open);
    navDrawer.setAttribute('aria-hidden', String(!open));
    drawerBackdrop.setAttribute('aria-hidden', String(!open));
    hamBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  hamBtn.addEventListener('click', () => setDrawer(true));
  drawerClose.addEventListener('click', () => setDrawer(false));
  drawerBackdrop.addEventListener('click', () => setDrawer(false));
  drawerLinks.forEach((link) =>
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          setDrawer(false);
          setTimeout(() => {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 180);
          return;
        }
      }
      setDrawer(false);
    })
  );

  // 2. Section 01: 차량 추천 (6종 정측면+측면 12개 에셋 알파 바운딩 박스 기반 동일 전장·동일 접지선 정규화)
  // 각 PNG의 실제 불투명 차체(Alpha > 180) fillW 및 타이어 하단 여백(padBot)을 측정해
  // targetFillW = 0.80 기준으로 모든 차량이 동일한 시각적 전장과 0px 오차 수평 접지선을 갖도록 정규화
  const VEHICLE_DATA = [
    {
      id: 'g70',
      name: 'G70 · 스포츠 세단',
      threeQuarter: './assets/images/g70-left.png?v=2',
      defaultFacing: 'left',
      side: './assets/images/g70-side-left.png?v=2',
      sideFacing: 'left',
      normalizeScale: { threeQuarter: 1.0, side: 0.867 },
      shiftY: { threeQuarter: '19.6%', side: '20.0%' },
      tags: { type: '승용', purposes: ['출퇴근', '장거리'], fuels: ['가솔린'] },
      tieBadge: '다이내믹 주행 추천',
      meta: '2.5 / 3.3 터보 가솔린 · 역동적인 럭셔리 스포츠 세단',
      price: '4,347만 원~',
      power: '304~370마력',
      drive: '후륜 / AWD',
    },
    {
      id: 'g70_shooting',
      name: 'G70 슈팅 브레이크 · 스포츠 왜건',
      threeQuarter: './assets/images/g70shooting-right.png?v=2',
      defaultFacing: 'right',
      side: './assets/images/g70shooting-side-right.png?v=2',
      sideFacing: 'right',
      normalizeScale: { threeQuarter: 1.031, side: 0.863 },
      shiftY: { threeQuarter: '20.6%', side: '19.2%' },
      tags: { type: '승용', purposes: ['출퇴근', '패밀리카', '장거리'], fuels: ['가솔린'] },
      tieBadge: '일상·실용성 추천',
      meta: '2.5 터보 가솔린 · 넉넉한 적재 공간의 스포츠 왜건',
      price: '4,544만 원~',
      power: '304마력',
      drive: '후륜 / AWD',
    },
    {
      id: 'g80',
      name: 'G80 · 프리미엄 세단',
      threeQuarter: './assets/images/g80-left.png',
      defaultFacing: 'left',
      side: './assets/images/g80-side-left.png',
      sideFacing: 'left',
      normalizeScale: { threeQuarter: 1.095, side: 0.950 },
      shiftY: { threeQuarter: '18.68%', side: '23.03%' },
      tags: { type: '승용', purposes: ['출퇴근', '패밀리카', '장거리'], fuels: ['가솔린', 'HEV', 'EV'] },
      tieBadge: '비즈니스·일상 추천',
      wheels: {
        threeQuarter: [
          { cx: 52.3, cy: 68.6, rx: 3.1, ry: 8.8 },
          { cx: 81.8, cy: 59.4, rx: 2.1, ry: 6.0 },
        ],
        side: [
          { cx: 21.7, cy: 64.8, rx: 3.9, ry: 6.9, outerRy: 10.2 },
          { cx: 74.6, cy: 64.8, rx: 3.9, ry: 6.9, outerRy: 10.2 },
        ],
      },
      meta: '2.5 터보 가솔린 · 복합연비 10.6km/L',
      price: '5,890만 원~',
      power: '304마력',
      drive: '후륜 / AWD',
    },
    {
      id: 'g90',
      name: 'G90 · 플래그십 세단',
      threeQuarter: './assets/images/g90-left.png',
      defaultFacing: 'left',
      side: './assets/images/g90-side-left.png',
      sideFacing: 'left',
      normalizeScale: { threeQuarter: 1.150, side: 0.920 },
      shiftY: { threeQuarter: '21.72%', side: '22.43%' },
      tags: { type: '승용', purposes: ['패밀리카', '장거리'], fuels: ['가솔린', 'HEV'] },
      tieBadge: '플래그십 쇼퍼 추천',
      wheels: {
        threeQuarter: [
          { cx: 47.9, cy: 66.6, rx: 3.1, ry: 8.5 },
          { cx: 79.7, cy: 58.6, rx: 2.1, ry: 5.9 },
        ],
        side: [
          { cx: 20.6, cy: 64.6, rx: 3.9, ry: 6.9, outerRy: 10.2 },
          { cx: 75.6, cy: 64.6, rx: 3.9, ry: 6.9, outerRy: 10.2 },
        ],
      },
      meta: '최상위 쇼퍼드리븐 플래그십 세단',
      price: '9,540만 원~',
      power: '380마력',
      drive: 'AWD',
    },
    {
      id: 'gv70',
      name: 'Electrified GV70 · 전동화 SUV',
      threeQuarter: './assets/images/gv70-left.png?v=2',
      defaultFacing: 'left',
      side: './assets/images/gv70-side-left.png',
      sideFacing: 'left',
      normalizeScale: { threeQuarter: 0.847, side: 0.856 },
      shiftY: { threeQuarter: '7.46%', side: '16.8%' },
      tags: { type: 'SUV', purposes: ['출퇴근', '패밀리카', '장거리'], fuels: ['EV'] },
      tieBadge: '퍼포먼스·전동화 추천',
      wheels: {
        threeQuarter: [
          { cx: 50.8, cy: 71.2, rx: 3.6, ry: 10.2 },
          { cx: 89.2, cy: 62.0, rx: 2.5, ry: 7.2 },
        ],
        side: [
          { cx: 21.1, cy: 67.5, rx: 4.4, ry: 7.8, outerRy: 12.0 },
          { cx: 77.6, cy: 67.5, rx: 4.4, ry: 7.8, outerRy: 12.0 },
        ],
      },
      meta: '부스트 모드 490마력 · 정숙한 전동화 SUV',
      price: '7,332만 원~',
      power: '490마력',
      drive: 'AWD',
    },
    {
      id: 'gv80',
      name: 'GV80 · 준대형 HEV SUV',
      threeQuarter: './assets/images/gv90-left.png',
      defaultFacing: 'right',
      side: './assets/images/gv90-side-left.png',
      sideFacing: 'left',
      normalizeScale: { threeQuarter: 0.947, side: 0.922 },
      shiftY: { threeQuarter: '10.71%', side: '18.38%' },
      tags: { type: 'SUV', purposes: ['패밀리카', '장거리'], fuels: ['HEV', '가솔린'] },
      tieBadge: '일상·패밀리 추천',
      wheels: {
        threeQuarter: [
          { cx: 13.8, cy: 62.0, rx: 2.5, ry: 7.4 },
          { cx: 49.3, cy: 71.2, rx: 3.7, ry: 10.3 },
        ],
        side: [
          { cx: 21.5, cy: 67.6, rx: 4.3, ry: 7.6, outerRy: 11.6 },
          { cx: 75.6, cy: 67.6, rx: 4.3, ry: 7.6, outerRy: 11.6 },
        ],
      },
      meta: '2.5 터보 하이브리드 · 여유로운 럭셔리 패밀리 SUV',
      price: '7,480만 원~',
      power: '362마력 (시스템 합산)',
      drive: 'AWD',
    },
    {
      id: 'gv90',
      name: 'GV90 · 플래그십 EV SUV',
      threeQuarter: './assets/images/gv90_1-left.png?v=2',
      defaultFacing: 'left',
      side: './assets/images/gv90_1-side-left.png?v=2',
      sideFacing: 'left',
      normalizeScale: { threeQuarter: 1.2, side: 0.959 },
      shiftY: { threeQuarter: '18.1%', side: '13.6%' },
      tags: { type: 'SUV', purposes: ['패밀리카', '장거리'], fuels: ['EV'] },
      tieBadge: '플래그십 EV 추천',
      meta: '차세대 전동화 아키텍처 · 퍼스트 클래스 인테리어 · 플래그십 대형 럭셔리 SUV',
      price: '1억 3,500만 원~',
      power: '450kW (환산 약 612마력)',
      drive: 'AWD (듀얼 모터)',
    },
    {
      id: 'gv60',
      name: 'GV60 · 럭셔리 전기 SUV',
      threeQuarter: './assets/images/gv60-right.png',
      defaultFacing: 'right',
      side: './assets/images/gv60-side-right.png',
      sideFacing: 'right',
      normalizeScale: { threeQuarter: 0.911, side: 0.912 },
      shiftY: { threeQuarter: '8.15%', side: '15.68%' },
      tags: { type: 'SUV', purposes: ['출퇴근', '패밀리카'], fuels: ['EV'] },
      tieBadge: '도심·전동화 추천',
      wheels: {
        threeQuarter: [
          { cx: 11.2, cy: 62.4, rx: 2.5, ry: 7.4 },
          { cx: 51.4, cy: 73.8, rx: 3.8, ry: 10.4 },
        ],
        side: [
          { cx: 20.8, cy: 68.8, rx: 4.6, ry: 8.2, outerRy: 12.6 },
          { cx: 78.2, cy: 68.8, rx: 4.6, ry: 8.2, outerRy: 12.6 },
        ],
      },
      meta: 'E-GMP 전용 전기차 · 민첩한 도심 주행',
      price: '6,433만 원~',
      power: '228~490마력',
      drive: 'RWD / AWD',
    },
    {
      id: 'gv60_magma',
      name: 'GV60 Magma · 고성능 럭셔리 전기 SUV',
      threeQuarter: './assets/images/gv60-magma-right.png',
      defaultFacing: 'right',
      side: './assets/images/gv60-magma-side-right.png',
      sideFacing: 'right',
      normalizeScale: { threeQuarter: 1.062, side: 0.921 },
      shiftY: { threeQuarter: '17.00%', side: '18.23%' },
      tags: { type: 'SUV', purposes: ['출퇴근'], fuels: ['EV'] },
      tieBadge: '고성능 퍼포먼스 추천',
      wheels: {
        threeQuarter: [
          { cx: 16.6, cy: 63.2, rx: 2.4, ry: 6.9 },
          { cx: 48.1, cy: 69.8, rx: 3.3, ry: 9.2 },
        ],
        side: [
          { cx: 22.0, cy: 67.5, rx: 4.3, ry: 7.6, outerRy: 11.8 },
          { cx: 77.2, cy: 67.5, rx: 4.3, ry: 7.6, outerRy: 11.8 },
        ],
      },
      meta: '마그마 퍼포먼스 고성능 전동화 SUV',
      price: '예정',
      power: '고출력 듀얼 모터 AWD',
      drive: 'AWD',
    },
  ];

  const getVehicleById = (id) => VEHICLE_DATA.find((v) => v.id === id) || VEHICLE_DATA[0];

  const filterState = {
    type: 'SUV',
    purpose: '패밀리카',
    fuel: 'HEV',
  };

  let viewAngle = 'threeQuarter'; // 기본값: 정측면 보기 ('threeQuarter' | 'side')
  let leftCarId = 'gv80';         // 기본값: GV80 · 준대형 HEV SUV
  let rightCarId = 'gv70';        // 기본값: Electrified GV70 · 전동화 SUV

  const primaryCarName = document.getElementById('primaryCarName');
  const compareCarName = document.getElementById('compareCarName');
  const vehicleStageCars = document.getElementById('vehicleStageCars');
  const stageCarLeft = document.getElementById('stage-car-left');
  const stageCarRight = document.getElementById('stage-car-right');
  const stageCarLeftVisual = document.getElementById('stageCarLeftVisual');
  const stageCarRightVisual = document.getElementById('stageCarRightVisual');
  const stageCarLeftImg = document.getElementById('stageCarLeftImg');
  const stageCarRightImg = document.getElementById('stageCarRightImg');
  const angleToggleBtns = document.querySelectorAll('.angle-toggle-btn');
  const primarySelectTrigger = document.getElementById('primarySelectTrigger');
  const primarySelectMenu = document.getElementById('primarySelectMenu');
  const compareSelectTrigger = document.getElementById('compareSelectTrigger');
  const compareSelectMenu = document.getElementById('compareSelectMenu');

  const getCurrentRecommendation = () => ({
    primary: getVehicleById(leftCarId),
    compare: getVehicleById(rightCarId),
  });

  const resolveByFilters = () => {
    if (filterState.type === '승용') {
      if (filterState.fuel === '가솔린') {
        leftCarId = 'g70';
        rightCarId = 'g70_shooting';
      } else if (filterState.fuel === 'EV') {
        leftCarId = 'g80';
        rightCarId = 'gv60';
      } else if (filterState.purpose === '장거리') {
        leftCarId = 'g90';
        rightCarId = 'g80';
      } else {
        leftCarId = 'g80';
        rightCarId = 'g90';
      }
    } else {
      if (filterState.fuel === 'EV' && filterState.purpose === '출퇴근') {
        leftCarId = 'gv60';
        rightCarId = 'gv60_magma';
      } else if (filterState.fuel === 'EV') {
        leftCarId = 'gv90';
        rightCarId = 'gv70';
      } else {
        leftCarId = 'gv80';
        rightCarId = 'gv70';
      }
    }
  };

  // 부드러운 차량 전환 (미세 수평 슬라이드 + 크로스페이드)
  const SWITCH_EXIT_MS = 230;
  const SWITCH_ENTER_MS = 460;
  const isVehicleReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let carExitTimer = null;
  let carEnterTimer = null;
  let isTransitioning = false;
  let pendingTransitionSlot = null;

  const applyCarToSlot = (visualEl, imgEl, car, targetDirection) => {
    if (!imgEl || !car) return;
    const isSide = viewAngle === 'side';
    const src = isSide ? car.side : car.threeQuarter;
    const naturalFacing = isSide ? car.sideFacing : car.defaultFacing;
    const shouldFlip = naturalFacing !== targetDirection;
    const normScale = isSide ? (car.normalizeScale?.side ?? 1) : (car.normalizeScale?.threeQuarter ?? 1);
    const shiftY = isSide ? (car.shiftY?.side ?? '0%') : (car.shiftY?.threeQuarter ?? '0%');

    imgEl.src = src;
    imgEl.alt = car.name;
    imgEl.dataset.flip = String(shouldFlip);
    if (visualEl) {
      visualEl.style.setProperty('--car-scale', String(normScale));
      visualEl.style.setProperty('--car-shift-y', shiftY);
    }
  };

  const renderRecommendation = (animate = true, slot = 'both') => {
    const rec = getCurrentRecommendation();
    primaryCarName.textContent = rec.primary.name;
    compareCarName.textContent = rec.compare.name;

    if (vehicleStageCars) {
      vehicleStageCars.dataset.angle = viewAngle;
    }

    const applyTarget = (targetSlot = slot) => {
      if (targetSlot === 'both' || targetSlot === 'left') {
        applyCarToSlot(stageCarLeftVisual, stageCarLeftImg, rec.primary, 'left');
      }
      if (targetSlot === 'both' || targetSlot === 'right') {
        applyCarToSlot(stageCarRightVisual, stageCarRightImg, rec.compare, 'right');
      }
      renderDropdownOptions(primarySelectMenu, leftCarId, (id) => {
        leftCarId = id;
        setDropdownState('primary', false);
        renderRecommendation(true, 'left');
      });
      renderDropdownOptions(compareSelectMenu, rightCarId, (id) => {
        rightCarId = id;
        setDropdownState('compare', false);
        renderRecommendation(true, 'right');
      });
    };

    if (!animate || isVehicleReducedMotion) {
      applyTarget(slot);
      return;
    }

    if (isTransitioning) {
      pendingTransitionSlot = pendingTransitionSlot === 'both' || pendingTransitionSlot !== slot ? 'both' : slot;
      return;
    }

    const targetCars = [];
    if ((slot === 'both' || slot === 'left') && stageCarLeft) targetCars.push(stageCarLeft);
    if ((slot === 'both' || slot === 'right') && stageCarRight) targetCars.push(stageCarRight);
    if (targetCars.length === 0) {
      applyTarget(slot);
      return;
    }

    isTransitioning = true;
    clearTimeout(carExitTimer);
    clearTimeout(carEnterTimer);

    targetCars.forEach((el) => {
      el.classList.remove('is_switching_in_prep');
      el.classList.add('is_switching_out');
    });

    carExitTimer = setTimeout(() => {
      applyTarget(slot);
      targetCars.forEach((el) => {
        el.classList.remove('is_switching_out');
        el.classList.add('is_switching_in_prep');
        void el.offsetWidth;
        el.classList.remove('is_switching_in_prep');
      });

      carEnterTimer = setTimeout(() => {
        isTransitioning = false;
        if (pendingTransitionSlot) {
          const nextSlot = pendingTransitionSlot;
          pendingTransitionSlot = null;
          renderRecommendation(true, nextSlot);
        }
      }, SWITCH_ENTER_MS);
    }, SWITCH_EXIT_MS);
  };

  // 각도 전환 토글 (정측면 보기 <-> 측면 보기)
  angleToggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextAngle = btn.dataset.angle;
      if (!nextAngle || nextAngle === viewAngle) return;
      viewAngle = nextAngle;
      angleToggleBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderRecommendation(true, 'both');
    });
  });

  window.addEventListener('resize', () => renderRecommendation(false, 'both'), { passive: true });

  // 좌·우 공통 드롭다운 렌더러
  function renderDropdownOptions(menuEl, selectedId, onSelect) {
    if (!menuEl) return;
    menuEl.innerHTML = '';
    VEHICLE_DATA.forEach((car) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `compare-select-option${car.id === selectedId ? ' is-active' : ''}`;
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(car.id === selectedId));
      btn.textContent = car.name;
      btn.addEventListener('click', () => onSelect(car.id));
      li.appendChild(btn);
      menuEl.appendChild(li);
    });
  }

  const setDropdownState = (which, open) => {
    const trigger = which === 'primary' ? primarySelectTrigger : compareSelectTrigger;
    const menu = which === 'primary' ? primarySelectMenu : compareSelectMenu;
    if (!trigger || !menu) return;
    trigger.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
  };

  if (primarySelectTrigger) {
    primarySelectTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = primarySelectTrigger.getAttribute('aria-expanded') === 'true';
      setDropdownState('compare', false);
      setDropdownState('primary', !isOpen);
    });
  }

  if (compareSelectTrigger) {
    compareSelectTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = compareSelectTrigger.getAttribute('aria-expanded') === 'true';
      setDropdownState('primary', false);
      setDropdownState('compare', !isOpen);
    });
  }

  document.addEventListener('click', (e) => {
    const pWrap = document.getElementById('primarySelectWrap');
    const cWrap = document.getElementById('compareSelectWrap');
    if (pWrap && !pWrap.contains(e.target)) setDropdownState('primary', false);
    if (cWrap && !cWrap.contains(e.target)) setDropdownState('compare', false);
  });

  renderRecommendation(false, 'both');

  document.querySelectorAll('.filter-group').forEach((group) => {
    const key = group.dataset.filterKey;
    const btns = group.querySelectorAll('.filter-btn');
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        btns.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        filterState[key] = btn.dataset.value;
        resolveByFilters();
        renderRecommendation(true, 'both');
      });
    });
  });

  // 드로어 우측 모델 카드 내 2개 이상 연료 버튼 선택 처리
  document.querySelectorAll('.drawer-model-card').forEach((card) => {
    const fuelBtns = card.querySelectorAll('.fuel-badge--selectable');
    fuelBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        fuelBtns.forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        if (btn.dataset.fuelValue) {
          card.dataset.modelFuel = btn.dataset.fuelValue;
        }
      });
    });

    const activateCard = () => {
      const mType = card.dataset.modelType;
      const mFuel = card.dataset.modelFuel;
      if (mType && mFuel) {
        filterState.type = mType;
        filterState.fuel = mFuel;
        document.querySelectorAll('.filter-group').forEach((group) => {
          const key = group.dataset.filterKey;
          if (key === 'type' || key === 'fuel') {
            group.querySelectorAll('.filter-btn').forEach((btn) => {
              btn.classList.toggle('is-active', btn.dataset.value === filterState[key]);
            });
          }
        });
        resolveByFilters();
        renderRecommendation(true);
      }
      setDrawer(false);
      const vehicleSec = document.getElementById('vehicle');
      if (vehicleSec) {
        setTimeout(() => vehicleSec.scrollIntoView({ behavior: 'smooth', block: 'start' }), 180);
      }
    };

    card.addEventListener('click', activateCard);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateCard();
      }
    });
  });

  // 비교 모달
  const compareModal = document.getElementById('compareModal');
  const compareGrid = document.getElementById('compareGrid');
  const openCompareModal = document.getElementById('openCompareModal');
  const closeCompareModal = document.getElementById('closeCompareModal');

  const handleCompareActionClick = (actionType, carName) => {
    const cleanModel = carName.split('·')[0].trim();
    setCompareModal(false);

    const supportSec = document.getElementById('support');
    const modelInput = document.getElementById('inputModel');
    const contentInput = document.getElementById('inputContent');
    const feedbackEl = document.getElementById('formFeedback');

    if (modelInput) modelInput.value = cleanModel;

    if (typeof selectInquiryType === 'function') {
      selectInquiryType(actionType === 'quote' ? '구독 및 견적' : '차량 관련 문의');
    }

    if (contentInput) {
      contentInput.value =
        actionType === 'quote'
          ? `[${cleanModel}] 견적 상담을 요청합니다.`
          : `[${cleanModel}] 시승 신청을 희망합니다.`;
    }

    if (feedbackEl) {
      feedbackEl.classList.add('is-success');
      feedbackEl.textContent =
        actionType === 'quote'
          ? `${cleanModel} 견적내기 상담이 자동 선택되었습니다. 연락처를 입력해 주세요.`
          : `${cleanModel} 시승신청 문의가 자동 선택되었습니다. 희망 일정을 입력해 주세요.`;
    }

    if (supportSec) {
      supportSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (contentInput) {
      setTimeout(() => contentInput.focus({ preventScroll: true }), 420);
    }
  };

  const calcVehicleMatchScore = (car) => {
    if (!car || !car.tags) return 0;
    let score = 0;
    if (car.tags.type === filterState.type) score += 2;
    if (Array.isArray(car.tags.purposes) && car.tags.purposes.includes(filterState.purpose)) score += 1;
    if (Array.isArray(car.tags.fuels) && car.tags.fuels.includes(filterState.fuel)) score += 3;
    return score;
  };

  const setCompareModal = (open) => {
    if (open) {
      const rec = getCurrentRecommendation();
      const leftScore = calcVehicleMatchScore(rec.primary);
      const rightScore = calcVehicleMatchScore(rec.compare);
      const isTie = leftScore === rightScore;

      compareGrid.innerHTML = [rec.primary, rec.compare]
        .map((car, idx) => {
          const isLeft = idx === 0;
          const isWinner = isTie ? false : isLeft ? leftScore > rightScore : rightScore > leftScore;
          const badgeText = isTie ? (car.tieBadge || '추천') : isWinner ? '추천' : '';
          const badgeCls = isTie ? 'compare_recommend_badge compare_recommend_badge--tie' : 'compare_recommend_badge';
          const imgSrc = viewAngle === 'side' ? car.side : car.threeQuarter;
          return `
          <div class="compare-box${isWinner ? ' is_recommended' : ''}${isTie ? ' is_tie' : ''}" data-slot="${isLeft ? 'left' : 'right'}" data-score="${isLeft ? leftScore : rightScore}">
            <div class="compare_badge_slot">
              ${badgeText ? `<span class="${badgeCls}">${badgeText}</span>` : ''}
            </div>
            <div class="compare_box_body">
              ${imgSrc ? `<img src="${imgSrc}" alt="${car.name}" class="compare-box__img" />` : ''}
              <h4>${isLeft ? '선택 차량' : '비교 추천 차량'} · ${car.name}</h4>
              <ul>
                <li><strong>특징:</strong> ${car.meta}</li>
                <li><strong>시작 가격:</strong> ${car.price}</li>
                <li><strong>최고 출력:</strong> ${car.power}</li>
                <li><strong>구동 방식:</strong> ${car.drive}</li>
              </ul>
            </div>
            <div class="compare_card_actions">
              <button type="button" class="compare_btn_quote" data-action="quote" data-car-name="${car.name}">견적내기</button>
              <button type="button" class="compare_btn_testdrive" data-action="testdrive" data-car-name="${car.name}">시승신청</button>
            </div>
          </div>`;
        })
        .join('');

      compareGrid.querySelectorAll('.compare_btn_quote, .compare_btn_testdrive').forEach((btn) => {
        btn.addEventListener('click', () => {
          handleCompareActionClick(btn.dataset.action, btn.dataset.carName || '');
        });
      });
    }
    compareModal.classList.toggle('is-open', open);
    compareModal.setAttribute('aria-hidden', String(!open));
  };

  openCompareModal.addEventListener('click', () => setCompareModal(true));
  closeCompareModal.addEventListener('click', () => setCompareModal(false));
  compareModal.addEventListener('click', (e) => {
    if (e.target === compareModal) setCompareModal(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setDrawer(false);
      setCompareModal(false);
      if (typeof setInquiryModal === 'function') setInquiryModal(false);
    }
  });

  // 2-1. Section 01: 브랜드 스토리 뷰포트 진입 자동 시퀀스 (0.0s 배경무빙 → 0.40s 메인 텍스트 → 0.70s 5카드 스태거 + 재진입 복원)
  const brandSection = document.getElementById('brand');
  if (brandSection) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      brandSection.classList.add('is_head_visible', 'is_cards_visible');
    } else {
      let brandHeadTimer = null;
      let brandCardsTimer = null;
      let isBrandSequencePlayed = false;

      const clearBrandSequenceTimers = () => {
        clearTimeout(brandHeadTimer);
        clearTimeout(brandCardsTimer);
        brandHeadTimer = null;
        brandCardsTimer = null;
      };

      const startBrandRevealSequence = () => {
        if (isBrandSequencePlayed) return;
        isBrandSequencePlayed = true;
        clearBrandSequenceTimers();

        brandHeadTimer = setTimeout(() => {
          brandSection.classList.add('is_head_visible');
        }, 400);

        brandCardsTimer = setTimeout(() => {
          brandSection.classList.add('is_cards_visible');
        }, 700);
      };

      const resetBrandRevealSequence = () => {
        clearBrandSequenceTimers();
        isBrandSequencePlayed = false;
        brandSection.classList.remove('is_head_visible', 'is_cards_visible');
      };

      const brandObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.16) {
              startBrandRevealSequence();
            } else if (!entry.isIntersecting) {
              resetBrandRevealSequence();
            }
          });
        },
        { threshold: [0, 0.16] }
      );

      brandObserver.observe(brandSection);
    }
  }

  // 3. Section 03: 오너십 5단계 통합 스크롤 시퀀스 (풀이미지 → 텍스트등장 → 퇴장 → 아이보리 필인 → 타이틀/4열카드 리빌 + 양방향 복원)
  const ownershipSection = document.getElementById('ownership');
  const ownershipHeroScene = document.getElementById('ownership_hero_scene');
  const ownershipHeroBgImg = document.getElementById('ownership_hero_bg_img');
  const ownershipHeroTextScrim = document.getElementById('ownership_hero_text_scrim');
  const ownershipHeroText = document.getElementById('ownership_hero_text');
  const ownershipBody = document.getElementById('ownership_body');
  const ownershipWatermarkWrap = document.getElementById('ownership_watermark_wrap');
  const ownershipAccordion = document.getElementById('ownershipAccordion');
  const ownershipCards = document.querySelectorAll('#ownershipAccordion .ownership-card');

  const activateOwnership = (target) => {
    ownershipCards.forEach((card) => card.classList.toggle('is-active', card === target));
  };

  const clearOwnershipActive = () => {
    ownershipCards.forEach((card) => card.classList.remove('is-active'));
  };

  ownershipCards.forEach((card) => {
    card.addEventListener('mouseenter', () => activateOwnership(card));
    card.addEventListener('mouseleave', () => clearOwnershipActive());
    card.addEventListener('focusin', () => activateOwnership(card));
    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      const isAlreadyActive = card.classList.contains('is-active');
      if (isAlreadyActive) {
        clearOwnershipActive();
      } else {
        activateOwnership(card);
      }
    });
  });

  if (ownershipAccordion) {
    ownershipAccordion.addEventListener('mouseleave', clearOwnershipActive);
    ownershipAccordion.addEventListener('focusout', (e) => {
      if (!ownershipAccordion.contains(e.relatedTarget)) {
        clearOwnershipActive();
      }
    });
  }

  if (
    ownershipSection &&
    ownershipHeroScene &&
    ownershipHeroText &&
    ownershipBody &&
    ownershipAccordion &&
    ownershipCards.length > 0
  ) {
    const ownershipFullscreenBar = document.getElementById('ownership_fullscreen_bar');
    const isOwnershipReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp01 = (v) => Math.min(1, Math.max(0, v));
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    if (isOwnershipReduced) {
      if (ownershipWatermarkWrap) ownershipWatermarkWrap.style.setProperty('--fill-progress', '100%');
      ownershipBody.classList.add('is_watermark_visible', 'is_revealed', 'is_fullscreen');
      ownershipAccordion.classList.add('is_revealed');
      if (ownershipFullscreenBar) ownershipFullscreenBar.setAttribute('aria-hidden', 'false');
    } else {
      let isOwnershipScrollTicking = false;
      let prevOwnershipScrollY = window.scrollY;
      let ownershipZone = 'above'; // 'above' | 'ivory' | 'below'
      let ownershipIvoryStage = 'idle'; // 'idle' | 'watermark' | 'cards' | 'fullscreen'
      let ownershipStageTimer = null;

      const clearOwnershipStageTimer = () => {
        if (ownershipStageTimer !== null) {
          clearTimeout(ownershipStageTimer);
          ownershipStageTimer = null;
        }
      };

      const setOwnershipIvoryStage = (nextStage) => {
        if (ownershipIvoryStage === nextStage) return;
        ownershipIvoryStage = nextStage;

        const showWatermark = nextStage !== 'idle';
        const showCards = nextStage === 'cards' || nextStage === 'fullscreen';
        const showFullscreen = nextStage === 'fullscreen';

        ownershipBody.classList.toggle('is_watermark_visible', showWatermark);
        ownershipBody.classList.toggle('is_revealed', showCards);
        ownershipAccordion.classList.toggle('is_revealed', showCards);
        ownershipBody.classList.toggle('is_fullscreen', showFullscreen);

        if (ownershipFullscreenBar) {
          ownershipFullscreenBar.setAttribute('aria-hidden', String(!showFullscreen));
        }

        if (!showFullscreen) {
          clearOwnershipActive();
        }
      };

      const updateOwnershipSequence = () => {
        isOwnershipScrollTicking = false;

        const currentScrollY = window.scrollY;
        const scrollDir = currentScrollY < prevOwnershipScrollY ? 'up' : 'down';
        prevOwnershipScrollY = currentScrollY;

        const rect = ownershipSection.getBoundingClientRect();
        const vh = Math.max(1, window.innerHeight);
        const scrollable = Math.max(1, ownershipSection.offsetHeight - vh);
        const p = clamp01(-rect.top / scrollable);

        // 1~3단계 (0.00 ~ 0.50): 배너 이미지 → 메인 텍스트 등장 → 함께 퇴장 + 웜 아이보리 전환
        const textInT = easeOutCubic(clamp01((p - 0.14) / 0.12));
        const exitT = easeInOutCubic(clamp01((p - 0.34) / 0.16));

        const heroSceneOpacity = 1 - exitT;
        ownershipHeroScene.style.opacity = heroSceneOpacity.toFixed(3);
        ownershipHeroScene.style.pointerEvents = exitT < 0.5 ? 'auto' : 'none';

        if (ownershipHeroBgImg) {
          const bgScale = 1 + 0.04 * exitT;
          ownershipHeroBgImg.style.transform = `scale(${bgScale.toFixed(4)})`;
        }

        if (ownershipHeroTextScrim) {
          const scrimOpacity = 0.22 + 0.78 * textInT;
          ownershipHeroTextScrim.style.opacity = scrimOpacity.toFixed(3);
        }

        const heroTextOpacity = textInT * (1 - exitT);
        const heroTextY = 26 * (1 - textInT) - 24 * exitT;
        ownershipHeroText.style.opacity = heroTextOpacity.toFixed(3);
        ownershipHeroText.style.transform = `translate3d(0, ${heroTextY.toFixed(2)}px, 0)`;

        // 웜 아이보리 배경 진입 & 하단 GENESIS OWNERSHIP 워터마크 필인
        ownershipBody.style.opacity = exitT.toFixed(3);
        ownershipBody.style.pointerEvents = exitT >= 0.5 ? 'auto' : 'none';

        const fillPercent = clamp01((p - 0.48) / 0.24) * 100;
        if (ownershipWatermarkWrap) {
          ownershipWatermarkWrap.style.setProperty('--fill-progress', `${fillPercent.toFixed(2)}%`);
        }

        // 구역 판별 ('above' | 'ivory' | 'below')
        const nextZone = rect.bottom <= vh * 0.2 ? 'below' : p < 0.48 ? 'above' : 'ivory';
        const prevZone = ownershipZone;
        ownershipZone = nextZone;

        if (nextZone === 'above') {
          // 역순 3단계: 위쪽 이탈 시 완전 리셋 (재진입 시 1단계부터 재실행)
          clearOwnershipStageTimer();
          setOwnershipIvoryStage('idle');
        } else if (nextZone === 'below') {
          // 아래쪽 섹션으로 이탈 시 풀스크린 균등 상태(25%) 유지 대기
          clearOwnershipStageTimer();
          clearOwnershipActive();
          setOwnershipIvoryStage('fullscreen');
        } else if (prevZone === 'below') {
          // 역순 1단계: 아래 섹션에서 위로 재진입 → 풀스크린 균등 4분할로 먼저 노출
          clearOwnershipStageTimer();
          clearOwnershipActive();
          setOwnershipIvoryStage('fullscreen');

          // 역순 2단계: 0.6s 호흡 후 풀스크린 → 중앙 4개 카드 & 다크 차콜 헤더로 수축 복원
          ownershipStageTimer = setTimeout(() => {
            ownershipStageTimer = null;
            if (ownershipZone === 'ivory' && ownershipIvoryStage === 'fullscreen') {
              setOwnershipIvoryStage('cards');
            }
          }, 600);
        } else if (p < 0.72) {
          // 정방향 1단계(워터마크 페이드인) 또는 역순 3단계 진입(카드 퇴장 후 워터마크 노출)
          clearOwnershipStageTimer();
          setOwnershipIvoryStage('watermark');
        } else {
          // p >= 0.72 구간
          if (ownershipIvoryStage === 'idle' || ownershipIvoryStage === 'watermark') {
            // 정방향 2단계: 중앙 4개 카드 & 다크 차콜 라이트 헤더 등장
            clearOwnershipStageTimer();
            setOwnershipIvoryStage('cards');

            // 정방향 3단계: 0.6s 호흡 후 GPU clip-path 100vw x 100vh 풀스크린 확대 + 상단 다크 오버레이 헤더 바 전환
            ownershipStageTimer = setTimeout(() => {
              ownershipStageTimer = null;
              if (ownershipZone === 'ivory' && ownershipIvoryStage === 'cards') {
                setOwnershipIvoryStage('fullscreen');
              }
            }, 600);
          } else if (scrollDir === 'up' && p < 0.8 && ownershipIvoryStage === 'fullscreen') {
            // 역방향으로 빠르게 올라오는 경우 즉시 중앙 카드 수축 복원
            clearOwnershipStageTimer();
            setOwnershipIvoryStage('cards');
          }
        }

        const parallaxNorm = ownershipIvoryStage === 'cards' ? clamp01((p - 0.72) / 0.28) * 2 - 1 : 0;
        ownershipCards.forEach((card) => {
          const parallaxEl = card.querySelector('.ownership_card_parallax');
          if (!parallaxEl) return;
          const speed = Number(card.dataset.parallaxSpeed || 14);
          const offsetY = parallaxNorm * speed;
          parallaxEl.style.transform = `translate3d(0, ${offsetY.toFixed(2)}px, 0)`;
        });
      };

      const handleOwnershipSequenceScroll = () => {
        if (!isOwnershipScrollTicking) {
          isOwnershipScrollTicking = true;
          window.requestAnimationFrame(updateOwnershipSequence);
        }
      };

      window.addEventListener('scroll', handleOwnershipSequenceScroll, { passive: true });
      window.addEventListener('resize', handleOwnershipSequenceScroll, { passive: true });
      updateOwnershipSequence();
    }
  }

  // 4. Section 03(멤버십): 4대 카테고리 탭 인터랙션
  const membershipData = {
    '01': {
      desc: '차량 관리부터 정비 서비스까지, 제네시스 오너를 위한 세심한 케어를 제공합니다.',
    },
    '02': {
      desc: '일상에 여유와 특별함을 더하는 제네시스만의 라이프스타일 혜택을 만나보세요.',
    },
    '03': {
      desc: '특별한 미식과 문화예술을 통해 일상 속 새로운 영감을 경험해 보세요.',
    },
    '04': {
      desc: '제네시스 오너만을 위해 준비된 차별화된 서비스와 특별한 혜택을 제공합니다.',
    },
  };

  const membershipTabs = document.querySelectorAll('.membership-tab');
  const membershipPhotos = document.querySelectorAll('.membership-photo');
  const membershipDesc = document.getElementById('membershipDesc');
  const membershipVisual = document.getElementById('membershipVisual');
  let currentMembershipId = '01';
  let membershipPhotoCleanupTimer = null;

  const activateMembershipTab = (tabBtn) => {
    const id = tabBtn.dataset.tab;
    const data = membershipData[id];
    if (!data || id === currentMembershipId) return;

    const prevId = currentMembershipId;
    currentMembershipId = id;
    clearTimeout(membershipPhotoCleanupTimer);

    membershipTabs.forEach((btn) => {
      const active = btn === tabBtn;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    // 이전 이미지는 z-index: 1에서 opacity: 1 유지, 새 이미지가 z-index: 2에서 0.9s 슬로우 크로스페이드
    let nextPhotoEl = null;
    membershipPhotos.forEach((img) => {
      img.classList.remove('is_prev', 'is-active');
      if (img.dataset.photo === prevId) {
        img.classList.add('is_prev');
      } else if (img.dataset.photo === id) {
        nextPhotoEl = img;
      }
    });

    if (nextPhotoEl) {
      void nextPhotoEl.offsetWidth;
      nextPhotoEl.classList.add('is-active');
    }

    membershipPhotoCleanupTimer = setTimeout(() => {
      membershipPhotos.forEach((img) => {
        if (img.dataset.photo !== currentMembershipId) {
          img.classList.remove('is_prev');
        }
      });
    }, 950);

    membershipVisual.dataset.theme = id;
    if (membershipDesc) {
      membershipDesc.classList.add('is_fading');
      membershipDesc.textContent = data.desc;
      void membershipDesc.offsetWidth;
      membershipDesc.classList.remove('is_fading');
    }
  };

  membershipTabs.forEach((btn) => {
    btn.addEventListener('mouseenter', () => activateMembershipTab(btn));
    btn.addEventListener('click', () => activateMembershipTab(btn));
  });

  // 5. Section 04 고객 서비스 카드 클릭 시 문의 유형 자동 선택
  const typePills = document.querySelectorAll('#inquiryTypePills .type-pill');
  let selectedInquiryType = '차량 관련 문의';

  const selectInquiryType = (typeName) => {
    selectedInquiryType = typeName;
    typePills.forEach((pill) => {
      const isMatch = pill.dataset.type === typeName;
      pill.classList.toggle('is-active', isMatch);
      pill.textContent = isMatch ? `✓ ${pill.dataset.type}` : pill.dataset.type;
    });
  };

  typePills.forEach((pill) => {
    pill.addEventListener('click', () => selectInquiryType(pill.dataset.type));
  });

  document.querySelectorAll('.service-card').forEach((card) => {
    card.addEventListener('click', () => {
      const targetType = card.dataset.inquiryType;
      if (targetType) selectInquiryType(targetType);
    });
  });

  // 6. Section 05: FAQ 실시간 키워드 검색 필터링 & 아코디언 + 1:1 상담 폼
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));
  const faqAllBtn = document.getElementById('faqAllBtn');
  const faqSearchInput = document.getElementById('faq_search_input');
  const faqSearchClear = document.getElementById('faq_search_clear');
  const faqSearchCount = document.getElementById('faq_search_count');
  const faqEmptyState = document.getElementById('faq_empty_state');

  const escapeHtml = (str) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const highlightText = (text, query) => {
    if (!query) return escapeHtml(text);
    const regex = new RegExp(`(${escapeRegExp(query)})`, 'gi');
    return escapeHtml(text).replace(regex, '<mark class="faq_highlight">$1</mark>');
  };

  const faqEntries = faqItems.map((item) => {
    const trigger = item.querySelector('.faq-item__trigger');
    const titleEl = item.querySelector('.faq_item_title');
    const answerEl = item.querySelector('.faq-item__answer');
    const rawTitle = titleEl ? titleEl.textContent.trim() : '';
    const rawAnswer = answerEl ? answerEl.textContent.trim() : '';
    const keywords = (item.dataset.keywords || '').trim();

    if (trigger) {
      trigger.addEventListener('click', () => {
        const willOpen = !item.classList.contains('is-open');
        item.classList.toggle('is-open', willOpen);
        trigger.setAttribute('aria-expanded', String(willOpen));
      });
    }

    return { item, trigger, titleEl, answerEl, rawTitle, rawAnswer, keywords };
  });

  let allFaqOpen = false;
  if (faqAllBtn) {
    faqAllBtn.addEventListener('click', () => {
      allFaqOpen = !allFaqOpen;
      faqEntries.forEach(({ item, trigger }) => {
        if (item.hidden) return;
        item.classList.toggle('is-open', allFaqOpen);
        if (trigger) trigger.setAttribute('aria-expanded', String(allFaqOpen));
      });
      faqAllBtn.textContent = allFaqOpen ? '모두 접기 ↑' : '전체 보기 →';
    });
  }

  const applyFaqSearch = () => {
    if (!faqSearchInput) return;
    const rawQuery = faqSearchInput.value.trim();
    const normQuery = rawQuery.toLowerCase();

    if (faqSearchClear) {
      faqSearchClear.hidden = rawQuery.length === 0;
    }

    let matchCount = 0;

    faqEntries.forEach(({ item, titleEl, answerEl, rawTitle, rawAnswer, keywords }) => {
      const haystack = `${rawTitle} ${rawAnswer} ${keywords}`.toLowerCase();
      const isMatch = normQuery === '' || haystack.includes(normQuery);
      item.hidden = !isMatch;

      if (titleEl) {
        titleEl.innerHTML = highlightText(rawTitle, rawQuery);
      }
      if (answerEl) {
        answerEl.innerHTML = highlightText(rawAnswer, rawQuery);
      }

      if (isMatch) matchCount += 1;
    });

    if (rawQuery.length > 0) {
      if (faqAllBtn) faqAllBtn.hidden = true;
      if (faqSearchCount) {
        faqSearchCount.textContent = `검색 결과 ${matchCount}건`;
        faqSearchCount.hidden = false;
      }
      if (faqEmptyState) {
        if (matchCount === 0) {
          faqEmptyState.textContent = `‘${rawQuery}’에 대한 검색 결과가 없습니다. 우측 1:1 상담을 이용해 주세요.`;
          faqEmptyState.hidden = false;
        } else {
          faqEmptyState.hidden = true;
        }
      }
    } else {
      if (faqAllBtn) {
        faqAllBtn.hidden = false;
        faqAllBtn.textContent = allFaqOpen ? '모두 접기 ↑' : '전체 보기 →';
      }
      if (faqSearchCount) faqSearchCount.hidden = true;
      if (faqEmptyState) faqEmptyState.hidden = true;
    }
  };

  if (faqSearchInput) {
    faqSearchInput.addEventListener('input', applyFaqSearch);
  }
  if (faqSearchClear && faqSearchInput) {
    faqSearchClear.addEventListener('click', () => {
      faqSearchInput.value = '';
      applyFaqSearch();
      faqSearchInput.focus();
    });
  }

  const consultForm = document.getElementById('consultForm');
  const formFeedback = document.getElementById('formFeedback');
  const inquiryList = document.getElementById('inquiryList');
  const inquiryCount = document.getElementById('inquiryCount');

  // 문의 상세 모달 요소
  const inquiryModal = document.getElementById('inquiryModal');
  const closeInquiryModal = document.getElementById('closeInquiryModal');
  const inquiryModalTitle = document.getElementById('inquiryModalTitle');
  const inquiryModalMeta = document.getElementById('inquiryModalMeta');
  const inquiryModalStatus = document.getElementById('inquiryModalStatus');
  const inquiryModalContent = document.getElementById('inquiryModalContent');
  const inquiryModalReplyWrap = document.getElementById('inquiryModalReplyWrap');
  const inquiryModalReply = document.getElementById('inquiryModalReply');
  const inquiryModalConfirm = document.getElementById('inquiryModalConfirm');
  const inquiryModalFollowUp = document.getElementById('inquiryModalFollowUp');
  let activeInquiryItem = null;

  const statusMeta = {
    received: { label: '확인 대기', cls: 'inquiry-status--received' },
    processing: { label: '내용 확인 중', cls: 'inquiry-status--processing' },
    done: { label: '답변 완료', cls: 'inquiry-status--done' },
  };

  const inquiries = [
    {
      id: 1,
      title: 'GV80 HEV 차량 견적 문의',
      date: '2026.12.22',
      type: '구독 및 견적',
      model: 'GV80 HEV',
      status: 'done',
      content: 'GV80 하이브리드 AWD 프레스티지 트림 기준으로 리스·할부 견적 및 예상 출고 기간을 안내받고 싶습니다.',
      reply: '안녕하세요, 제네시스 전담 컨시어지입니다.\n요청하신 GV80 HEV AWD 프레스티지 기준 맞춤 견적서를 등록하신 이메일로 발송해 드렸습니다. 현재 예상 출고 기간은 약 6~8주이며, 추가 옵션 상담을 원하시면 언제든 회신 부탁드립니다.',
    },
    {
      id: 2,
      title: 'G80 시승 일정 및 장소 문의',
      date: '2026.11.02',
      type: '차량 관련 문의',
      model: 'G80',
      status: 'processing',
      content: '주말 오후 강남 제네시스 스튜디오에서 G80 2.5 터보 시승이 가능한지 확인 부탁드립니다.',
      reply: '',
    },
  ];

  function setInquiryModal(open, item) {
    if (open && item) {
      activeInquiryItem = item;
      const st = statusMeta[item.status] || statusMeta.received;
      inquiryModalTitle.textContent = item.title;
      inquiryModalMeta.textContent = `접수일 ${item.date} · ${item.type}${item.model ? ` · ${item.model}` : ''}`;
      inquiryModalStatus.innerHTML = `
        <span class="inquiry-status ${st.cls}">
          <span class="inquiry-status__dot" aria-hidden="true"></span>
          <span>${st.label}</span>
        </span>
      `;
      inquiryModalContent.textContent = item.content;

      const isDone = item.status === 'done';
      if (isDone && item.reply) {
        inquiryModalReply.textContent = item.reply;
        inquiryModalReplyWrap.hidden = false;
      } else {
        inquiryModalReplyWrap.hidden = true;
      }
      inquiryModalFollowUp.hidden = !isDone;
    } else if (!open) {
      activeInquiryItem = null;
    }
    inquiryModal.classList.toggle('is-open', open);
    inquiryModal.setAttribute('aria-hidden', String(!open));
  }

  closeInquiryModal.addEventListener('click', () => setInquiryModal(false));
  inquiryModalConfirm.addEventListener('click', () => setInquiryModal(false));
  inquiryModalFollowUp.addEventListener('click', () => {
    const item = activeInquiryItem;
    setInquiryModal(false);
    if (!item) return;

    const inputModel = document.getElementById('inputModel');
    const inputContent = document.getElementById('inputContent');
    if (inputModel) {
      inputModel.value = item.model && item.model !== '미입력' ? item.model : '';
    }
    if (item.type) {
      selectInquiryType(item.type);
    }

    consultForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => {
      if (inputContent) inputContent.focus({ preventScroll: true });
    }, 350);
  });
  inquiryModal.addEventListener('click', (e) => {
    if (e.target === inquiryModal) setInquiryModal(false);
  });

  const renderInquiries = () => {
    inquiryCount.textContent = `총 ${inquiries.length}건`;
    inquiryList.innerHTML = '';

    inquiries.forEach((item) => {
      const st = statusMeta[item.status] || statusMeta.received;
      const li = document.createElement('li');
      li.className = 'inquiry-item';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'inquiry-item__btn';
      btn.innerHTML = `
        <div class="inquiry-item__info">
          <p class="inquiry-item__title"></p>
          <span class="inquiry-item__date"></span>
        </div>
        <span class="inquiry-status ${st.cls}">
          <span class="inquiry-status__dot" aria-hidden="true"></span>
          <span>${st.label}</span>
          <span class="inquiry-status__arrow" aria-hidden="true">›</span>
        </span>
      `;
      btn.querySelector('.inquiry-item__title').textContent = item.title;
      btn.querySelector('.inquiry-item__date').textContent = `접수일 ${item.date}`;
      btn.addEventListener('click', () => setInquiryModal(true, item));

      li.appendChild(btn);
      inquiryList.appendChild(li);
    });
  };

  renderInquiries();

  consultForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('inputName').value.trim();
    const phone = document.getElementById('inputPhone').value.trim();
    const model = document.getElementById('inputModel').value.trim();
    const email = document.getElementById('inputEmail').value.trim();
    const content = document.getElementById('inputContent').value.trim();
    const consent = document.getElementById('inputConsent').checked;

    if (!name || !phone || !email || !content) {
      formFeedback.classList.remove('is-success');
      formFeedback.textContent = '이름, 연락처, 이메일, 문의 내용을 모두 입력해 주세요.';
      return;
    }
    if (!consent) {
      formFeedback.classList.remove('is-success');
      formFeedback.textContent = '개인정보 수집 및 이용 동의(필수)에 체크해 주세요.';
      return;
    }

    const today = new Date();
    const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;
    const titlePrefix = model ? `${model} ` : '';

    inquiries.unshift({
      id: Date.now(),
      title: `${titlePrefix}${selectedInquiryType}`,
      date: dateStr,
      type: selectedInquiryType,
      model: model || '미입력',
      status: 'received',
      content: `${content}\n\n(문의자: ${name} / 연락처: ${phone} / 이메일: ${email})`,
      reply: '',
    });

    renderInquiries();

    formFeedback.classList.add('is-success');
    formFeedback.textContent = '1:1 상담 문의가 정상적으로 접수되었습니다. 최근 문의 내역에 반영되었습니다.';
    consultForm.reset();
    selectInquiryType('차량 관련 문의');
  });

  // ------------------------------------------------------------------
  // 8. 브랜드 스토리 섹션 금빛 입자(Dust Particles) 초경량 스프라이트 캔버스
  // ------------------------------------------------------------------
  const initBrandParticles = () => {
    const brandSection = document.getElementById('brand');
    const brandParticlesCanvas = document.getElementById('brand_particles_canvas');
    if (!brandSection || !brandParticlesCanvas) return;

    const ctx = brandParticlesCanvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const TOTAL_PARTICLES = 80;
    const BOKEH_COUNT = 26;
    const BEAM_RATIO = 0.8; // 전체 80%를 대각선 빛줄기 통로에 집중 배치
    const SPRITE_SIZE = 32;

    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let canvasWidth = 0;
    let canvasHeight = 0;
    let animationFrameId = null;
    let isBrandInView = false;
    const particles = [];

    // 오프스크린 32x32 스프라이트 텍스처 1회 사전 렌더링 (shadowBlur/그라데이션 프레임 연산 제거)
    const createParticleSprite = (coreColor, midColor, outerColor, coreStop) => {
      const spriteCanvas = document.createElement('canvas');
      spriteCanvas.width = SPRITE_SIZE;
      spriteCanvas.height = SPRITE_SIZE;
      const spriteCtx = spriteCanvas.getContext('2d');
      if (!spriteCtx) return spriteCanvas;

      const half = SPRITE_SIZE / 2;
      const grad = spriteCtx.createRadialGradient(half, half, 0, half, half, half);
      grad.addColorStop(0, coreColor);
      grad.addColorStop(coreStop, midColor);
      grad.addColorStop(0.72, outerColor);
      grad.addColorStop(1, 'rgba(255, 210, 120, 0)');
      spriteCtx.fillStyle = grad;
      spriteCtx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
      return spriteCanvas;
    };

    const bokehSprite = createParticleSprite(
      '#FFFDF7',
      'rgba(255, 224, 152, 0.72)',
      'rgba(255, 210, 120, 0.22)',
      0.34
    );
    const sparkleGoldSprite = createParticleSprite(
      '#FFFFFF',
      'rgba(255, 230, 168, 0.85)',
      'rgba(255, 210, 125, 0.25)',
      0.24
    );
    const sparkleIvorySprite = createParticleSprite(
      '#FFFDF7',
      'rgba(255, 244, 216, 0.82)',
      'rgba(255, 218, 145, 0.2)',
      0.22
    );

    const getBeamBaseX = (yRatio, laneOffset) => {
      const centerAtTop = canvasWidth * 0.27;
      const centerAtBottom = canvasWidth * 0.62;
      const corridorWidth = canvasWidth * (0.22 + yRatio * 0.16);
      const center = centerAtTop + (centerAtBottom - centerAtTop) * yRatio;
      return center + laneOffset * corridorWidth;
    };

    const resetParticlePosition = (p, isInitialSpawn) => {
      if (p.isInBeam) {
        p.laneOffset = (Math.random() - 0.5) * 1.15;
        p.baseY = isInitialSpawn
          ? Math.random() * canvasHeight
          : -16 - Math.random() * 36;
        p.baseX = getBeamBaseX(Math.max(0, p.baseY) / Math.max(1, canvasHeight), p.laneOffset);
      } else if (isInitialSpawn) {
        p.baseX = Math.random() * canvasWidth;
        p.baseY = Math.random() * canvasHeight;
      } else {
        p.baseX = Math.random() * canvasWidth;
        p.baseY = canvasHeight + 16 + Math.random() * 28;
      }
    };

    const createParticle = (index) => {
      const isBokeh = index < BOKEH_COUNT;
      const isInBeam = Math.random() < BEAM_RATIO;
      const speed = 0.2 + Math.random() * 0.28; // 0.20 ~ 0.48 px/frame (고요한 갤러리 먼지 부유 속도)

      const beamAngle = Math.atan2(canvasHeight || 1080, (canvasWidth || 1920) * 0.35);
      const vx = isInBeam ? Math.cos(beamAngle) * speed : (Math.random() - 0.5) * 0.14;
      const vy = isInBeam ? Math.sin(beamAngle) * speed : -(0.14 + Math.random() * 0.2);

      // 시각적 반지름 3px ~ 9px (글로우 여백 포함 스프라이트 출력 크기 8px ~ 22px)
      const visualRadius = isBokeh
        ? 5.5 + Math.random() * 3.5
        : 3.0 + Math.random() * 3.0;
      const drawSize = visualRadius * 2.4;

      const particle = {
        isInBeam,
        sprite: isBokeh
          ? bokehSprite
          : (index % 2 === 0 ? sparkleGoldSprite : sparkleIvorySprite),
        laneOffset: 0,
        baseX: 0,
        baseY: 0,
        vx,
        vy,
        drawSize,
        halfSize: drawSize * 0.5,
        swayAmp: 16 + Math.random() * 18,
        swaySpeed: 0.00038 + Math.random() * 0.00042,
        swayPhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.001 + Math.random() * 0.0014,
        twinklePhase: Math.random() * Math.PI * 2,
      };

      resetParticlePosition(particle, true);
      return particle;
    };

    const handleBrandCanvasResize = () => {
      const viewportEl = document.getElementById('brand_sticky_viewport') || brandSection;
      const rect = viewportEl.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvasWidth = Math.max(1, Math.floor(rect.width));
      canvasHeight = Math.max(1, Math.floor(rect.height));

      brandParticlesCanvas.width = Math.floor(canvasWidth * dpr);
      brandParticlesCanvas.height = Math.floor(canvasHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (particles.length === 0) {
        for (let i = 0; i < TOTAL_PARTICLES; i += 1) {
          particles.push(createParticle(i));
        }
      } else {
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          if (p.baseX > canvasWidth + 60 || p.baseY > canvasHeight + 60) {
            resetParticlePosition(p, true);
          }
        }
      }
    };

    const drawParticlesFrame = (timestamp) => {
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        if (!isReducedMotion) {
          p.baseX += p.vx;
          p.baseY += p.vy;

          if (p.isInBeam) {
            if (p.baseY > canvasHeight + 24 || p.baseX > canvasWidth + 60) {
              resetParticlePosition(p, false);
            }
          } else {
            if (p.baseY < -24) {
              p.baseY = canvasHeight + 16;
              p.baseX = Math.random() * canvasWidth;
            }
            if (p.baseX < -40) p.baseX = canvasWidth + 32;
            if (p.baseX > canvasWidth + 40) p.baseX = -32;
          }
        }

        const drawX = p.baseX + Math.sin(timestamp * p.swaySpeed + p.swayPhase) * p.swayAmp;
        const drawY = p.baseY;
        const twinkle = 0.5 + 0.5 * Math.sin(timestamp * p.twinkleSpeed + p.twinklePhase);
        ctx.globalAlpha = 0.08 + 0.92 * (twinkle * twinkle);
        ctx.drawImage(p.sprite, drawX - p.halfSize, drawY - p.halfSize, p.drawSize, p.drawSize);
      }

      ctx.globalAlpha = 1;
    };

    const animateBrandParticles = (timestamp) => {
      if (!isBrandInView) {
        animationFrameId = null;
        return;
      }
      drawParticlesFrame(timestamp);
      animationFrameId = window.requestAnimationFrame(animateBrandParticles);
    };

    const startParticlesLoop = () => {
      if (isReducedMotion) {
        drawParticlesFrame(0);
        return;
      }
      if (animationFrameId === null) {
        animationFrameId = window.requestAnimationFrame(animateBrandParticles);
      }
    };

    const stopParticlesLoop = () => {
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    };

    handleBrandCanvasResize();
    window.addEventListener('resize', handleBrandCanvasResize, { passive: true });

    if ('IntersectionObserver' in window) {
      const particleObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isBrandInView = entry.isIntersecting;
            if (isBrandInView) {
              startParticlesLoop();
            } else {
              stopParticlesLoop();
            }
          });
        },
        { threshold: 0.02 }
      );
      particleObserver.observe(brandSection);
    } else {
      isBrandInView = true;
      startParticlesLoop();
    }
  };

  initBrandParticles();

  // ------------------------------------------------------------------
  // 9. 전 섹션 스티키 머무름(Sticky Dwell) 뷰포트 초과 높이 자동 보정
  // ------------------------------------------------------------------
  const initStickyDwellOffsets = () => {
    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isReducedMotion) return;

    const stickyViewports = document.querySelectorAll(
      '.service_sticky_viewport, .support_sticky_viewport'
    );
    if (stickyViewports.length === 0) return;

    const updateDwellTopOffsets = () => {
      const vh = window.innerHeight;
      stickyViewports.forEach((vp) => {
        const stickyTop = Math.min(0, vh - vp.offsetHeight);
        vp.style.top = `${stickyTop}px`;
      });
    };

    updateDwellTopOffsets();
    window.addEventListener('resize', updateDwellTopOffsets, { passive: true });
  };

  initStickyDwellOffsets();

  // ------------------------------------------------------------------
  // 10. GENESIS Customer Support (#service) 대각선 스태거 진입 리빌
  // ------------------------------------------------------------------
  const initServiceDiagonalReveal = () => {
    const serviceSection = document.getElementById('service');
    if (!serviceSection) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      serviceSection.classList.add('is_revealed', 'is_reveal_done');
      return;
    }

    let revealDoneTimer = null;

    const serviceObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.16) {
            serviceSection.classList.add('is_revealed');
            clearTimeout(revealDoneTimer);
            revealDoneTimer = setTimeout(() => {
              serviceSection.classList.add('is_reveal_done');
            }, 950);
          } else if (!entry.isIntersecting) {
            clearTimeout(revealDoneTimer);
            serviceSection.classList.remove('is_revealed', 'is_reveal_done');
          }
        });
      },
      { threshold: [0, 0.16] }
    );

    serviceObserver.observe(serviceSection);
  };

  initServiceDiagonalReveal();

  // ------------------------------------------------------------------
  // 11. 푸터 제네시스 로고 클릭 시 메인 히어로 영상 시작 지점으로 부드러운 이동
  // ------------------------------------------------------------------
  const initFooterLogoBackToTop = () => {
    const footerLogoBtn = document.getElementById('footer_logo_top_btn');
    if (!footerLogoBtn) return;

    const scrollToHeroVideoStart = () => {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const { introSpan } = getHeroPhaseMetrics();
      const heroStartTop = heroTrack ? Math.round(heroTrack.offsetTop + Math.ceil(introSpan)) : 0;

      hasIntroEnteredHero = true;
      activateHeroSlide(0, { forceRestart: true });

      window.scrollTo({
        top: heroStartTop,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    };

    footerLogoBtn.addEventListener('click', scrollToHeroVideoStart);
    footerLogoBtn.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        scrollToHeroVideoStart();
      }
    });
  };

  initFooterLogoBackToTop();

  // ------------------------------------------------------------------
  // 12. GENESIS News & Journal (#news_journal) 하단 워터마크 스크롤 좌->우 컬러 채움
  // ------------------------------------------------------------------
  const initNewsJournalWatermark = () => {
    const newsSection = document.getElementById('news_journal');
    const newsWatermark = document.getElementById('news_watermark_fill');
    if (!newsSection || !newsWatermark) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      newsWatermark.style.setProperty('--news-fill-progress', '100%');
      return;
    }

    let rafId = null;

    const updateNewsFill = () => {
      rafId = null;
      const rect = newsSection.getBoundingClientRect();
      const vh = Math.max(1, window.innerHeight);
      const dwellSpan = Math.max(1, newsSection.offsetHeight - vh);
      // 섹션 진입(vh * 0.55)부터 스티키 머무름 후반부(-dwellSpan * 0.85)까지 0% -> 100% 순차 채움
      const startY = vh * 0.55;
      const endY = -dwellSpan * 0.85;
      const rawProgress = (startY - rect.top) / Math.max(1, startY - endY);
      const progress = clamp(rawProgress, 0, 1);
      newsWatermark.style.setProperty('--news-fill-progress', `${(progress * 100).toFixed(2)}%`);
    };

    const scheduleNewsFill = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateNewsFill);
    };

    updateNewsFill();
    window.addEventListener('scroll', scheduleNewsFill, { passive: true });
    window.addEventListener('resize', scheduleNewsFill, { passive: true });
  };

  initNewsJournalWatermark();

  // ------------------------------------------------------------------
  // 13. 에디토리얼 섹션 0.08s 절제된 스태거 등장 & 워터마크 미세 패럴랙스(±25px)
  // ------------------------------------------------------------------
  const initEditorialStaggerAndParallax = () => {
    const editorialSections = document.querySelectorAll('.editorial_reveal_section');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      editorialSections.forEach((sec) => sec.classList.add('is_editorial_visible'));
    } else {
      const editorialObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.08) {
              entry.target.classList.add('is_editorial_visible');
            }
          });
        },
        { threshold: [0, 0.08] }
      );
      editorialSections.forEach((sec) => editorialObserver.observe(sec));
    }

    if (prefersReducedMotion) return;

    const ownershipSec = document.getElementById('ownership');
    const ownershipWm = document.getElementById('ownership_watermark_wrap');
    const newsSec = document.getElementById('news_journal');
    const newsWm = document.querySelector('#news_journal .news_watermark_wrap');

    const updateWatermarkParallax = () => {
      const vh = Math.max(1, window.innerHeight);

      if (ownershipSec && ownershipWm) {
        const rect = ownershipSec.getBoundingClientRect();
        const total = Math.max(1, ownershipSec.offsetHeight - vh);
        const norm = clamp(-rect.top / total, 0, 1) * 2 - 1;
        const shiftY = norm * -25;
        ownershipWm.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
      }

      if (newsSec && newsWm) {
        const rect = newsSec.getBoundingClientRect();
        const span = Math.max(1, newsSec.offsetHeight + vh);
        const norm = clamp((vh - rect.top) / span, 0, 1) * 2 - 1;
        const shiftY = norm * -25;
        newsWm.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
      }
    };

    // 네이티브 스크롤 속도 그대로 유지하면서 워터마크 미세 패럴랙스(±25px)만 단일 rAF로 동기화
    let parallaxRafId = null;
    const scheduleWatermarkParallax = () => {
      if (parallaxRafId !== null) return;
      parallaxRafId = window.requestAnimationFrame(() => {
        parallaxRafId = null;
        updateWatermarkParallax();
      });
    };

    updateWatermarkParallax();
    window.addEventListener('scroll', scheduleWatermarkParallax, { passive: true });
    window.addEventListener('resize', scheduleWatermarkParallax, { passive: true });
  };

  initEditorialStaggerAndParallax();

  // ------------------------------------------------------------------
  // 14. 50:50 스플릿 풀스크린 제네시스 계정 로그인 오버레이 모달
  // ------------------------------------------------------------------
  const initLoginModal = () => {
    const loginTrigger = document.getElementById('header_login_btn');
    const drawerLoginTrigger = document.getElementById('drawer_login_btn');
    const drawerCloseBtn = document.getElementById('drawerClose');
    const loginModal = document.getElementById('login_overlay_modal');
    const loginCloseBtn = document.getElementById('login_close_btn');
    const loginCloseBtnMobile = document.getElementById('login_close_btn_mobile');
    const loginForm = document.getElementById('login_form');
    const loginIdInput = document.getElementById('login_id_input');
    const loginPwInput = document.getElementById('login_pw_input');
    const loginIdClear = document.getElementById('login_id_clear');
    const loginPwClear = document.getElementById('login_pw_clear');
    const loginPwToggle = document.getElementById('login_pw_toggle');
    const loginFeedback = document.getElementById('login_form_feedback');
    const socialBtns = document.querySelectorAll('.login_social_btn');

    const syncClearBtn = (inputEl, btnEl) => {
      if (!inputEl || !btnEl) return;
      btnEl.hidden = inputEl.value.length === 0;
    };

    if (!loginTrigger || !loginModal) return;

    let isLoginOpen = false;
    let savedScrollY = 0;

    const openLoginModal = (event) => {
      if (event) event.preventDefault();
      if (isLoginOpen) return;
      isLoginOpen = true;
      savedScrollY = window.scrollY;
      document.body.classList.add('is_login_open');
      loginModal.classList.add('is_open');
      loginModal.setAttribute('aria-hidden', 'false');
      if (loginFeedback) {
        loginFeedback.textContent = '';
        loginFeedback.classList.remove('is_success');
      }
      syncClearBtn(loginIdInput, loginIdClear);
      syncClearBtn(loginPwInput, loginPwClear);
      setTimeout(() => {
        if (loginIdInput) loginIdInput.focus({ preventScroll: true });
      }, 220);
    };

    const closeLoginModal = () => {
      if (!isLoginOpen) return;
      isLoginOpen = false;
      loginModal.classList.remove('is_open');
      loginModal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is_login_open');
      window.scrollTo(0, savedScrollY);
      loginTrigger.focus({ preventScroll: true });
    };

    loginTrigger.addEventListener('click', openLoginModal);

    if (drawerLoginTrigger) {
      drawerLoginTrigger.addEventListener('click', (event) => {
        event.preventDefault();
        if (drawerCloseBtn) drawerCloseBtn.click();
        openLoginModal();
      });
    }

    if (loginCloseBtn) {
      loginCloseBtn.addEventListener('click', closeLoginModal);
    }

    if (loginCloseBtnMobile) {
      loginCloseBtnMobile.addEventListener('click', closeLoginModal);
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isLoginOpen) {
        closeLoginModal();
      }
    });

    [
      [loginIdInput, loginIdClear],
      [loginPwInput, loginPwClear],
    ].forEach(([inputEl, btnEl]) => {
      if (!inputEl || !btnEl) return;
      inputEl.addEventListener('input', () => syncClearBtn(inputEl, btnEl));
      btnEl.addEventListener('click', () => {
        inputEl.value = '';
        syncClearBtn(inputEl, btnEl);
        inputEl.focus({ preventScroll: true });
      });
    });

    if (loginPwToggle && loginPwInput) {
      const eyeShow = loginPwToggle.querySelector('.login_eye_icon--show');
      const eyeHide = loginPwToggle.querySelector('.login_eye_icon--hide');
      loginPwToggle.addEventListener('click', () => {
        const willShow = loginPwInput.type === 'password';
        loginPwInput.type = willShow ? 'text' : 'password';
        loginPwToggle.setAttribute('aria-pressed', String(willShow));
        loginPwToggle.setAttribute('aria-label', willShow ? '비밀번호 숨기기' : '비밀번호 표시');
        if (eyeShow) eyeShow.hidden = willShow;
        if (eyeHide) eyeHide.hidden = !willShow;
      });
    }

    if (loginForm && loginFeedback) {
      loginForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const idVal = loginIdInput ? loginIdInput.value.trim() : '';
        const pwVal = loginPwInput ? loginPwInput.value.trim() : '';
        if (!idVal || !pwVal) {
          loginFeedback.classList.remove('is_success');
          loginFeedback.textContent = '아이디(이메일)와 비밀번호를 모두 입력해 주세요.';
          return;
        }
        loginFeedback.classList.add('is_success');
        loginFeedback.textContent = `${idVal}님, 제네시스 계정으로 안전하게 로그인되었습니다.`;
      });
    }

    socialBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!loginFeedback) return;
        const provider = btn.dataset.provider || '간편';
        loginFeedback.classList.add('is_success');
        loginFeedback.textContent = `${provider} 간편 로그인 연동 페이지로 연결됩니다.`;
      });
    });
  };

  initLoginModal();
})();
