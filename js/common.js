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

  // 인트로 3단계 이미지 및 도어 이미지를 초기 로드 시 사전 디코딩해 1·2차 전환 첫 프레임 지연 차단
  if (introDoorOverlay) {
    introDoorOverlay.querySelectorAll('img').forEach((img) => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
    });
  }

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
    const introSpan = 0;
    const heroSpan = totalScrollable;
    const scrolled = heroTrack ? clamp(-heroTrack.getBoundingClientRect().top, 0, totalScrollable) : 0;
    const introP = introStep >= INTRO_MAX_STEP ? 1 : introStep / INTRO_MAX_STEP;
    const heroP = clamp(scrolled / heroSpan, 0, 1);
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
    if (introStep < INTRO_MAX_STEP || hasTriggeredHeroAdvance || !isHeroInViewport()) return;
    hasTriggeredHeroAdvance = true;
    activateHeroSlide(activeHeroIndex + 1, { forceRestart: true });
  };

  // 2회 휠 스크롤 기반 단계별 자동 재생 인트로
  // step 0: 문 닫힘 & 헤드라이트 OFF
  // step 1 (1st wheel): 1차 문 열림(±16%) + 헤드라이트 점등 후 정지
  // step 2 (2nd wheel): A~F 연속 자동 재생 (문 완전 퇴장 ±46% -> 전체 차량 노출 & 짧은 유지 -> 헤드라이트 Dolly-in -> 화이트 전환 -> Main Hero 영상 자동 재생 & 스크롤 해제)
  const INTRO_MAX_STEP = 2;
  let introStep = isHeroReducedMotion || !introDoorOverlay || window.scrollY > 10 ? INTRO_MAX_STEP : 0;
  let isIntroAnimating = false;
  let introTimers = [];

  const clearIntroTimers = () => {
    introTimers.forEach((id) => clearTimeout(id));
    introTimers = [];
  };

  const scheduleIntro = (fn, ms) => {
    const id = setTimeout(fn, ms);
    introTimers.push(id);
    return id;
  };

  const setHeroLayerVisible = (visible) => {
    if (heroSlidesWrap) {
      heroSlidesWrap.style.opacity = visible ? '1' : '0';
      heroSlidesWrap.style.visibility = visible ? 'visible' : 'hidden';
      heroSlidesWrap.style.transform = '';
    }
    heroContents.forEach((el) => {
      el.style.opacity = visible ? '' : '0';
      el.style.transform = '';
    });
    if (heroProgressEl) {
      heroProgressEl.style.opacity = visible ? '' : '0';
      heroProgressEl.style.pointerEvents = visible ? 'auto' : 'none';
    }
  };

  const applyIntroStepImmediate = (step) => {
    clearIntroTimers();
    isIntroAnimating = false;
    introStep = step;

    if (!introDoorOverlay || isHeroReducedMotion) {
      document.body.classList.remove('is_intro_locked');
      if (siteHeader) siteHeader.classList.remove('is_intro_hidden');
      setHeroLayerVisible(true);
      hasIntroEnteredHero = true;
      return;
    }

    if (introHeadlampBloom) {
      introHeadlampBloom.style.transition = 'none';
      introHeadlampBloom.style.opacity = '0';
      introHeadlampBloom.style.visibility = 'hidden';
      introHeadlampBloom.style.transform = 'scale(0.4)';
    }
    if (introIvoryVeil) {
      introIvoryVeil.style.transition = 'none';
      introIvoryVeil.style.opacity = '0';
      introIvoryVeil.style.visibility = 'hidden';
    }

    if (step === INTRO_MAX_STEP) {
      introDoorOverlay.dataset.step = '3';
      introDoorOverlay.style.transition = 'none';
      introDoorOverlay.style.opacity = '0';
      introDoorOverlay.style.display = 'none';
      document.body.classList.remove('is_intro_locked');
      if (siteHeader) siteHeader.classList.remove('is_intro_hidden');
      setHeroLayerVisible(true);
      hasIntroEnteredHero = true;
    } else {
      introDoorOverlay.style.display = '';
      introDoorOverlay.style.transition = 'none';
      introDoorOverlay.style.opacity = '1';
      introDoorOverlay.dataset.step = String(step);
      document.body.classList.add('is_intro_locked');
      if (siteHeader) siteHeader.classList.add('is_intro_hidden');
      setHeroLayerVisible(false);
      hasIntroEnteredHero = false;
      activeHeroIndex = -1;
      lockAllHeroVideos();
    }
  };

  const goToIntroStep = (nextStep) => {
    if (!introDoorOverlay || isHeroReducedMotion) return;
    const targetStep = clamp(nextStep, 0, INTRO_MAX_STEP);
    if (targetStep === introStep || isIntroAnimating) return;

    clearIntroTimers();
    const prevStep = introStep;
    introStep = targetStep;
    isIntroAnimating = true;

    // 0 -> 1 (STEP 02): 1차 문 열림(±16%) + 헤드라이트 점등 (락 1.05s)
    if (prevStep === 0 && targetStep === 1) {
      introDoorOverlay.style.display = '';
      introDoorOverlay.dataset.step = '1';
      document.body.classList.add('is_intro_locked');
      if (siteHeader) siteHeader.classList.add('is_intro_hidden');
      scheduleIntro(() => {
        isIntroAnimating = false;
      }, 1050);
      return;
    }

    // 1 -> 0: 역스크롤 — 헤드라이트 소등 + 문 닫힘 + 텍스트 복원 (락 1.0s)
    if (prevStep === 1 && targetStep === 0) {
      introDoorOverlay.style.display = '';
      introDoorOverlay.dataset.step = '0';
      document.body.classList.add('is_intro_locked');
      if (siteHeader) siteHeader.classList.add('is_intro_hidden');
      scheduleIntro(() => {
        isIntroAnimating = false;
      }, 1000);
      return;
    }

    // 1 -> 2 (2nd wheel): 문 완전 퇴장(±46%) -> 헤드라이트 중심 부드러운 Dolly-in + 방사형 웜 화이트 블룸 확산 -> 사전 재생된 영상으로 자연스러운 Crossfade (단독 화이트 화면 제거)
    if (prevStep === 1 && targetStep === 2) {
      introDoorOverlay.style.display = '';
      introDoorOverlay.style.transition = 'none';
      introDoorOverlay.style.opacity = '1';
      introDoorOverlay.dataset.step = '2';
      document.body.classList.add('is_intro_locked');
      if (siteHeader) siteHeader.classList.add('is_intro_hidden');

      const dollyStartMs = 980;

      // 사전 영상 로딩 & 재생 준비: 크로스페이드 직전 숨겨진 상태에서 미리 재생 시작해 끊김·첫프레임 멈춤 방지
      scheduleIntro(() => {
        if (heroSlidesWrap) {
          heroSlidesWrap.style.transition = 'none';
          heroSlidesWrap.style.opacity = '0';
          heroSlidesWrap.style.visibility = 'visible';
          heroSlidesWrap.style.transform = 'scale(1.045)';
        }
        activateHeroSlide(0, { forceRestart: true });
      }, dollyStartMs - 180);

      // 헤드라이트(52.5% 63.3%) 방향 부드러운 Dolly-in + 방사형 웜 아이보리 소프트 블룸 확산 시작
      scheduleIntro(() => {
        introDoorOverlay.dataset.step = '3';

        if (introHeadlampBloom) {
          introHeadlampBloom.style.transition = 'none';
          introHeadlampBloom.style.opacity = '0';
          introHeadlampBloom.style.transform = 'scale(0.35)';
          introHeadlampBloom.style.visibility = 'visible';
          void introHeadlampBloom.offsetWidth;
          introHeadlampBloom.style.transition =
            'opacity 0.65s cubic-bezier(0.25, 0.1, 0.25, 1), transform 0.95s cubic-bezier(0.22, 1, 0.36, 1)';
          introHeadlampBloom.style.opacity = '0.78';
          introHeadlampBloom.style.transform = 'scale(2.55)';
        }
      }, dollyStartMs);

      // 빛 확산 중 오버랩 크로스페이드: 차량 이미지가 서서히 녹아 사라지며 이미 움직이고 있는 영상이 자연스럽게 등장
      scheduleIntro(() => {
        if (heroSlidesWrap) {
          void heroSlidesWrap.offsetWidth;
          heroSlidesWrap.style.transition =
            'opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1), transform 0.95s cubic-bezier(0.22, 1, 0.36, 1)';
          heroSlidesWrap.style.opacity = '1';
          heroSlidesWrap.style.transform = 'scale(1)';
        }
        introDoorOverlay.style.transition = 'opacity 0.78s cubic-bezier(0.22, 1, 0.36, 1)';
        introDoorOverlay.style.opacity = '0';
        hasIntroEnteredHero = true;
      }, dollyStartMs + 360);

      // 확산된 빛이 영상 속으로 부드럽게 녹아들며 소멸 + 히어로 텍스트·헤더 노출
      scheduleIntro(() => {
        if (introHeadlampBloom) {
          introHeadlampBloom.style.transition =
            'opacity 0.68s cubic-bezier(0.22, 1, 0.36, 1), transform 0.72s ease-out';
          introHeadlampBloom.style.opacity = '0';
          introHeadlampBloom.style.transform = 'scale(3.1)';
        }
        heroContents.forEach((el) => {
          el.style.opacity = '';
          el.style.transform = '';
        });
        if (heroProgressEl) {
          heroProgressEl.style.opacity = '';
          heroProgressEl.style.pointerEvents = 'auto';
        }
        if (siteHeader) {
          siteHeader.classList.remove('is_intro_hidden');
        }
      }, dollyStartMs + 620);

      // 전환 완료: 오버레이 정리 및 스크롤 잠금 해제
      scheduleIntro(() => {
        introDoorOverlay.style.display = 'none';
        introDoorOverlay.style.transition = 'none';
        if (heroSlidesWrap) {
          heroSlidesWrap.style.transition = '';
          heroSlidesWrap.style.transform = '';
        }
        if (introHeadlampBloom) {
          introHeadlampBloom.style.visibility = 'hidden';
          introHeadlampBloom.style.transition = 'none';
        }
        document.body.classList.remove('is_intro_locked');
        isIntroAnimating = false;
      }, dollyStartMs + 1320);
      return;
    }

    // 2 -> 1: 역스크롤 — 영상 최상단에서 위로 휠 -> 방사형 빛 통과 크로스페이드 -> 헤드라이트 줌아웃 & 1차 열림(step 1) 복귀
    if (prevStep === 2 && targetStep === 1) {
      window.scrollTo(0, 0);
      document.body.classList.add('is_intro_locked');
      if (siteHeader) siteHeader.classList.add('is_intro_hidden');

      heroContents.forEach((el) => {
        el.style.opacity = '0';
      });
      if (heroProgressEl) {
        heroProgressEl.style.opacity = '0';
        heroProgressEl.style.pointerEvents = 'none';
      }

      // 인트로 레이어를 줌인(step 3) 상태, opacity 0으로 준비한 뒤 빛 확산과 함께 크로스페이드 복귀
      introDoorOverlay.style.display = '';
      introDoorOverlay.style.transition = 'none';
      introDoorOverlay.style.opacity = '0';
      introDoorOverlay.dataset.step = '3';
      [introDoorScene, introDoorLeft, introDoorRight].forEach((el) => {
        if (el) el.style.transition = 'none';
      });
      void introDoorOverlay.offsetWidth;
      [introDoorScene, introDoorLeft, introDoorRight].forEach((el) => {
        if (el) el.style.transition = '';
      });

      if (introHeadlampBloom) {
        introHeadlampBloom.style.transition = 'none';
        introHeadlampBloom.style.opacity = '0';
        introHeadlampBloom.style.transform = 'scale(2.4)';
        introHeadlampBloom.style.visibility = 'visible';
        void introHeadlampBloom.offsetWidth;
        introHeadlampBloom.style.transition =
          'opacity 0.42s ease-out, transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)';
        introHeadlampBloom.style.opacity = '0.55';
        introHeadlampBloom.style.transform = 'scale(1.15)';
      }

      introDoorOverlay.style.transition = 'opacity 0.48s cubic-bezier(0.22, 1, 0.36, 1)';
      introDoorOverlay.style.opacity = '1';

      if (heroSlidesWrap) {
        heroSlidesWrap.style.transition =
          'opacity 0.48s cubic-bezier(0.22, 1, 0.36, 1), transform 0.52s cubic-bezier(0.22, 1, 0.36, 1)';
        heroSlidesWrap.style.opacity = '0';
        heroSlidesWrap.style.transform = 'scale(1.04)';
      }

      // 줌인 상태가 겹쳐진 직후 부드럽게 줌아웃 + 도어 1차 위치 복원 + 빛 소멸
      scheduleIntro(() => {
        introDoorOverlay.dataset.step = '1';

        if (introHeadlampBloom) {
          introHeadlampBloom.style.transition =
            'opacity 0.55s ease-out, transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)';
          introHeadlampBloom.style.opacity = '0';
          introHeadlampBloom.style.transform = 'scale(0.35)';
        }
      }, 220);

      scheduleIntro(() => {
        setHeroLayerVisible(false);
        if (heroSlidesWrap) {
          heroSlidesWrap.style.transition = '';
          heroSlidesWrap.style.transform = '';
        }
        hasIntroEnteredHero = false;
        activeHeroIndex = -1;
        lockAllHeroVideos();

        if (introHeadlampBloom) {
          introHeadlampBloom.style.visibility = 'hidden';
          introHeadlampBloom.style.transition = 'none';
        }
        isIntroAnimating = false;
      }, 1150);
    }
  };

  // 휠 / 터치 / 키보드 기반 2회 스크롤(0 -> 1 -> 2 자동 시퀀스) 핸들러
  const isOverlayModalActive = () =>
    document.body.classList.contains('is_login_open') ||
    document.body.classList.contains('is_vehicle_modal_open') ||
    document.body.classList.contains('is_support_page_open') ||
    document.getElementById('navDrawer')?.classList.contains('is-open') ||
    document.getElementById('compareModal')?.classList.contains('is-open');

  window.addEventListener(
    'wheel',
    (event) => {
      if (!introDoorOverlay || isHeroReducedMotion || isOverlayModalActive()) return;
      if (Math.abs(event.deltaY) < 8) return;

      if (introStep < INTRO_MAX_STEP) {
        event.preventDefault();
        if (isIntroAnimating) return;
        if (event.deltaY > 0) {
          goToIntroStep(introStep + 1);
        } else if (event.deltaY < 0 && introStep > 0) {
          goToIntroStep(introStep - 1);
        }
      } else if (window.scrollY <= 2 && event.deltaY < 0) {
        event.preventDefault();
        if (isIntroAnimating) return;
        goToIntroStep(INTRO_MAX_STEP - 1);
      }
    },
    { passive: false }
  );

  let introTouchStartY = null;
  window.addEventListener(
    'touchstart',
    (event) => {
      if (introStep < INTRO_MAX_STEP || window.scrollY <= 2) {
        introTouchStartY = event.touches[0]?.clientY ?? null;
      } else {
        introTouchStartY = null;
      }
    },
    { passive: true }
  );

  window.addEventListener(
    'touchend',
    (event) => {
      if (introTouchStartY === null || !introDoorOverlay || isHeroReducedMotion || isOverlayModalActive()) return;
      const endY = event.changedTouches[0]?.clientY ?? introTouchStartY;
      const deltaY = introTouchStartY - endY;
      introTouchStartY = null;
      if (Math.abs(deltaY) < 40 || isIntroAnimating) return;

      if (introStep < INTRO_MAX_STEP) {
        if (deltaY > 0) goToIntroStep(introStep + 1);
        else if (deltaY < 0 && introStep > 0) goToIntroStep(introStep - 1);
      } else if (window.scrollY <= 2 && deltaY < 0) {
        goToIntroStep(INTRO_MAX_STEP - 1);
      }
    },
    { passive: true }
  );

  window.addEventListener('keydown', (event) => {
    if (!introDoorOverlay || isHeroReducedMotion || isOverlayModalActive()) return;
    if (introStep >= INTRO_MAX_STEP) return;
    const tag = event.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === ' ') {
      event.preventDefault();
      if (!isIntroAnimating) goToIntroStep(introStep + 1);
    } else if ((event.key === 'ArrowUp' || event.key === 'PageUp') && introStep > 0) {
      event.preventDefault();
      if (!isIntroAnimating) goToIntroStep(introStep - 1);
    }
  });

  const syncHeroWithScroll = () => {
    if (!heroTrack || heroSlides.length === 0) return;
    if (introStep < INTRO_MAX_STEP) {
      lastScrollHeroIndex = 0;
      return;
    }
    if (isHeroProgrammaticScroll || !isHeroInViewport()) return;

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
      if (introStep < INTRO_MAX_STEP) return;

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
        }, 700);
      }
    });
  });

  window.addEventListener('scroll', syncHeroWithScroll, { passive: true });
  window.addEventListener('resize', syncHeroWithScroll);

  if (heroSlides.length > 0) {
    lastScrollHeroIndex = getHeroScrollIndex();
    applyIntroStepImmediate(introStep);
    if (introStep >= INTRO_MAX_STEP) {
      activateHeroSlide(lastScrollHeroIndex, { forceRestart: true });
    }
  }

  // 1. 헤더 스크롤 상태 & 햄버거 드로어 (좌측 메인 메뉴 / 우측 모델 라인업 패널 독립 상태 관리)
  const hamBtn = document.getElementById('hamBtn');
  const navDrawer = document.getElementById('navDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const drawerClose = document.getElementById('drawerClose');
  const drawerModelsTrigger = document.getElementById('drawerModelsTrigger');
  const drawerModelsPanel = document.getElementById('drawerModelsPanel');
  const drawerModelsClose = document.getElementById('drawerModelsClose');
  const drawerLinks = document.querySelectorAll('.drawer-link, .nav-drawer__utility a');

  let isDrawerOpen = false;
  let isDrawerModelsOpen = false;

  const onScroll = () => {
    if (window.scrollY > 40) {
      siteHeader.classList.add('is-scrolled');
    } else {
      siteHeader.classList.remove('is-scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setDrawerModels = (open) => {
    const nextState = Boolean(open) && isDrawerOpen;
    if (isDrawerModelsOpen === nextState) {
      if (!nextState) {
        navDrawer.classList.remove('is-models-open');
        if (drawerModelsPanel) drawerModelsPanel.setAttribute('aria-hidden', 'true');
        if (drawerModelsTrigger) {
          drawerModelsTrigger.classList.remove('is-active');
          drawerModelsTrigger.setAttribute('aria-expanded', 'false');
        }
      }
      return;
    }

    isDrawerModelsOpen = nextState;
    navDrawer.classList.toggle('is-models-open', nextState);
    if (drawerModelsPanel) {
      drawerModelsPanel.setAttribute('aria-hidden', String(!nextState));
      if (nextState) drawerModelsPanel.scrollTop = 0;
    }
    if (drawerModelsTrigger) {
      drawerModelsTrigger.classList.toggle('is-active', nextState);
      drawerModelsTrigger.setAttribute('aria-expanded', String(nextState));
    }
  };

  const setDrawer = (open) => {
    const nextOpen = Boolean(open);
    isDrawerOpen = nextOpen;

    // 햄버거 메뉴 최초 진입 시 및 전체 닫힘 시 항상 우측 모델 라인업 패널을 닫힘 상태로 초기화
    setDrawerModels(false);

    navDrawer.classList.toggle('is-open', nextOpen);
    drawerBackdrop.classList.toggle('is-open', nextOpen);
    navDrawer.setAttribute('aria-hidden', String(!nextOpen));
    drawerBackdrop.setAttribute('aria-hidden', String(!nextOpen));
    hamBtn.setAttribute('aria-expanded', String(nextOpen));
    if (nextOpen) {
      document.body.style.overflow = 'hidden';
    } else if (
      !document.body.classList.contains('is_vehicle_modal_open') &&
      !document.body.classList.contains('is_support_page_open') &&
      !document.body.classList.contains('is_login_open')
    ) {
      document.body.style.overflow = '';
    }
  };

  // 독립 고객지원 페이지 오버레이 & 글로벌 Q&A 플로팅 버튼 제어
  const supportPageOverlay = document.getElementById('support_page_overlay');
  const supportPageScroll = document.getElementById('support_page_scroll');
  const supportPageClose = document.getElementById('support_page_close');
  const supportPageLogoBtn = document.getElementById('support_page_logo_btn');
  const globalQaFab = document.getElementById('global_qa_fab');
  let savedMainScrollYForSupport = null;

  const openSupportPage = () => {
    if (!supportPageOverlay) return;
    // 이미 고객지원 페이지가 열려 있으면 중복 오픈하지 않고 상단으로만 부드럽게 이동
    if (supportPageOverlay.classList.contains('is_open')) {
      if (supportPageScroll && supportPageScroll.scrollTop > 10) {
        supportPageScroll.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    savedMainScrollYForSupport = window.scrollY;
    if (navDrawer && navDrawer.classList.contains('is-open')) {
      setDrawer(false);
    }
    if (vehicleModalOverlay && vehicleModalOverlay.classList.contains('is_open')) {
      closeVehicleModal();
    }

    document.body.classList.add('is_support_page_open');
    document.body.style.overflow = 'hidden';
    supportPageOverlay.classList.add('is_open');
    supportPageOverlay.setAttribute('aria-hidden', 'false');
    if (supportPageScroll) supportPageScroll.scrollTop = 0;
    if (globalQaFab) {
      globalQaFab.classList.add('is_active');
      globalQaFab.setAttribute('aria-expanded', 'true');
    }
  };

  const closeSupportPage = () => {
    if (!supportPageOverlay || !supportPageOverlay.classList.contains('is_open')) return;
    if (typeof setInquiryModal === 'function') setInquiryModal(false);
    supportPageOverlay.classList.remove('is_open');
    supportPageOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is_support_page_open');
    if (globalQaFab) {
      globalQaFab.classList.remove('is_active');
      globalQaFab.setAttribute('aria-expanded', 'false');
    }
    if (
      !navDrawer.classList.contains('is-open') &&
      !document.body.classList.contains('is_vehicle_modal_open') &&
      !document.body.classList.contains('is_login_open')
    ) {
      document.body.style.overflow = '';
    }
    if (savedMainScrollYForSupport !== null) {
      window.scrollTo({ top: savedMainScrollYForSupport, behavior: 'auto' });
      savedMainScrollYForSupport = null;
    }
  };

  if (globalQaFab) {
    globalQaFab.addEventListener('click', () => openSupportPage());
  }
  if (supportPageClose) {
    supportPageClose.addEventListener('click', closeSupportPage);
  }
  if (supportPageLogoBtn) {
    supportPageLogoBtn.addEventListener('click', closeSupportPage);
  }

  // 기존 #support 링크(히어로 CTA, 오너십·고객서비스 카드, 멤버십·뉴스·푸터 등) 클릭 시 독립 고객지원 페이지로 연결
  document.querySelectorAll('a[href="#support"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const inquiryType = link.dataset.inquiryType;
      if (inquiryType && typeof selectInquiryType === 'function') {
        selectInquiryType(inquiryType);
      }
      openSupportPage();
    });
  });

  // 독립 풀스크린 모달: 나에게 맞는 제네시스 찾기 (VEHICLE RECOMMENDATION)
  const vehicleModalOverlay = document.getElementById('vehicle_modal_overlay');
  const vehicleModalClose = document.getElementById('vehicle_modal_close');
  const vehicleModalScroll = document.getElementById('vehicle_modal_scroll');
  let vehicleModalOpenTimer = null;

  const openVehicleModal = ({ fromDrawer = false } = {}) => {
    if (!vehicleModalOverlay) return;
    clearTimeout(vehicleModalOpenTimer);

    const showModal = () => {
      document.body.classList.add('is_vehicle_modal_open');
      document.body.style.overflow = 'hidden';
      vehicleModalOverlay.classList.add('is_open');
      vehicleModalOverlay.setAttribute('aria-hidden', 'false');
      if (vehicleModalScroll) vehicleModalScroll.scrollTop = 0;
      if (typeof window.__resizeGenesis2ViewStage === 'function') {
        requestAnimationFrame(() => window.__resizeGenesis2ViewStage());
      }
    };

    if (fromDrawer && navDrawer.classList.contains('is-open')) {
      setDrawer(false);
      // 드로어가 완전히 닫힌 뒤 차량 추천 모달이 부드럽게 페이드인되어 두 모달 겹침/깜빡임 방지
      vehicleModalOpenTimer = setTimeout(showModal, 240);
    } else {
      showModal();
    }
  };

  const closeVehicleModal = () => {
    if (!vehicleModalOverlay) return;
    clearTimeout(vehicleModalOpenTimer);
    vehicleModalOverlay.classList.remove('is_open');
    vehicleModalOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is_vehicle_modal_open');
    if (
      !navDrawer.classList.contains('is-open') &&
      !document.body.classList.contains('is_support_page_open') &&
      !document.body.classList.contains('is_login_open')
    ) {
      document.body.style.overflow = '';
    }
  };

  if (vehicleModalClose) {
    vehicleModalClose.addEventListener('click', closeVehicleModal);
  }

  // Hero '차량 자세히 보기' 등 모든 #vehicle 링크도 풀스크린 모달로 연결
  document.querySelectorAll('a[href="#vehicle"]').forEach((link) => {
    if (link.closest('#navDrawer')) return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      openVehicleModal({ fromDrawer: false });
    });
  });

  hamBtn.addEventListener('click', () => setDrawer(true));
  drawerClose.addEventListener('click', () => setDrawer(false));
  drawerBackdrop.addEventListener('click', () => setDrawer(false));
  if (drawerModelsClose) {
    drawerModelsClose.addEventListener('click', (e) => {
      e.stopPropagation();
      setDrawerModels(false);
    });
  }
  drawerLinks.forEach((link) =>
    link.addEventListener('click', (e) => {
      if (link.dataset.drawerModels === 'true') {
        e.preventDefault();
        setDrawerModels(!isDrawerModelsOpen);
        return;
      }
      const href = link.getAttribute('href');
      if (link.dataset.openVehicleModal === 'true' || href === '#vehicle') {
        e.preventDefault();
        openVehicleModal({ fromDrawer: true });
        return;
      }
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
      motionId: 'g70',
      name: 'G70 · 스포츠 세단',
      threeQuarter: './asset/img/g70-left.png?v=2',
      defaultFacing: 'left',
      side: './asset/img/g70-side-left.png?v=2',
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
      motionId: 'g70shooting',
      name: 'G70 슈팅 브레이크 · 스포츠 왜건',
      threeQuarter: './asset/img/g70shooting-right.png?v=2',
      defaultFacing: 'right',
      side: './asset/img/g70shooting-side-right.png?v=2',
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
      motionId: 'g80',
      name: 'G80 · 프리미엄 세단',
      threeQuarter: './asset/img/g80-left.png',
      defaultFacing: 'left',
      side: './asset/img/g80-side-left.png',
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
      motionId: 'g90',
      name: 'G90 · 플래그십 세단',
      threeQuarter: './asset/img/g90-left.png',
      defaultFacing: 'left',
      side: './asset/img/g90-side-left.png',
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
      motionId: 'gv70',
      name: 'Electrified GV70 · 전동화 SUV',
      threeQuarter: './asset/img/gv70-left.png?v=2',
      defaultFacing: 'left',
      side: './asset/img/gv70-side-left.png',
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
      motionId: 'gv90',
      name: 'GV80 · 준대형 HEV SUV',
      threeQuarter: './asset/img/gv90-left.png',
      defaultFacing: 'right',
      side: './asset/img/gv90-side-left.png',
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
      motionId: 'gv90_1',
      name: 'GV90 · 플래그십 EV SUV',
      threeQuarter: './asset/img/gv90_1-left.png?v=2',
      defaultFacing: 'left',
      side: './asset/img/gv90_1-side-left.png?v=2',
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
      motionId: 'gv60',
      name: 'GV60 · 럭셔리 전기 SUV',
      threeQuarter: './asset/img/gv60-right.png',
      defaultFacing: 'right',
      side: './asset/img/gv60-side-right.png',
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
      motionId: 'gv60-magma',
      name: 'GV60 Magma · 고성능 럭셔리 전기 SUV',
      threeQuarter: './asset/img/gv60-magma-right.png',
      defaultFacing: 'right',
      side: './asset/img/gv60-magma-side-right.png',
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

  let viewAngle = 'threeQuarter'; // 기본값: 전측면 통합 Canvas 모션 ('threeQuarter' -> 'three' | 'side' -> 'side')
  let leftCarId = 'gv80';         // 기본값: GV80 · 준대형 HEV SUV
  let rightCarId = 'gv70';        // 기본값: Electrified GV70 · 전동화 SUV

  const primaryCarName = document.getElementById('primaryCarName');
  const compareCarName = document.getElementById('compareCarName');
  const vehicleStageCars = document.getElementById('vehicleStageCars');
  const vehicleMotionStageCanvas = document.getElementById('vehicleMotionStage');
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

  // 전측면·측면 통합 단일 전체 폭 투명 Canvas 스테이지 (Genesis-motion-2view.js)
  const MOTION_2VIEW_BASE_URL = './asset/img/genesis-motion-2view/';
  let motion2ViewStage = null;
  let motion2ViewReady = false;
  let motion2ViewFailed = false;
  let isFirst2ViewRender = true;

  const get2ViewLayoutOptions = () => {
    const vw = window.innerWidth || 1920;
    if (vw <= 767) {
      return {
        centers: [0.26, 0.74],
        widthFraction: 0.43,
        ground: 0.56,
        travel: 260,
      };
    }
    if (vw <= 1180) {
      return {
        centers: [0.28, 0.72],
        widthFraction: 0.36,
        ground: 0.575,
        travel: 380,
      };
    }
    return {
      centers: [0.295, 0.705],
      widthFraction: 0.315,
      ground: 0.575,
      travel: 480,
    };
  };

  const init2ViewMotionStage = () => {
    if (motion2ViewStage || motion2ViewFailed) return motion2ViewStage;
    if (
      !window.GenesisMotion2View ||
      typeof window.GenesisMotion2View.mount !== 'function' ||
      !vehicleMotionStageCanvas
    ) {
      motion2ViewFailed = true;
      if (vehicleStageCars) vehicleStageCars.classList.remove('is_2view_stage_active');
      return null;
    }

    try {
      const layout = get2ViewLayoutOptions();
      motion2ViewStage = window.GenesisMotion2View.mount(vehicleMotionStageCanvas, {
        baseUrl: MOTION_2VIEW_BASE_URL,
        direction: 'left',
        duration: 2200,
        travel: layout.travel,
        centers: layout.centers,
        widthFraction: layout.widthFraction,
        ground: layout.ground,
        delay: 110,
        dust: true,
        dustIntensity: 1.15,
      });
      motion2ViewReady = true;
      window.__genesisMotionStage = motion2ViewStage;
      if (vehicleStageCars) vehicleStageCars.classList.add('is_2view_stage_active');

      window.__resizeGenesis2ViewStage = () => {
        if (!motion2ViewStage) return;
        motion2ViewStage.setOptions(get2ViewLayoutOptions());
        motion2ViewStage.resize();
      };
    } catch (err) {
      console.warn('GenesisMotion2View mount failed, using static fallback:', err);
      motion2ViewFailed = true;
      if (vehicleStageCars) vehicleStageCars.classList.remove('is_2view_stage_active');
    }
    return motion2ViewStage;
  };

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

  const applyCarToSlot = (visualEl, imgEl, car) => {
    if (!imgEl || !car) return;
    const isSide = viewAngle === 'side';
    // 공통 2-view Canvas 스테이지가 정상 동작 중이면 불필요한 정적 폴백 요청을 생략하고, 폴백 시에만 200 OK base.webp 로드
    if (motion2ViewFailed && car.motionId) {
      imgEl.src = `${MOTION_2VIEW_BASE_URL}${car.motionId}/${isSide ? 'side' : 'three'}/base.webp`;
    }
    const naturalFacing = car.defaultFacing;
    const shouldFlip = naturalFacing !== 'left';
    const normScale = isSide ? (car.normalizeScale?.side ?? 1) : (car.normalizeScale?.threeQuarter ?? 1);
    const shiftY = isSide ? (car.shiftY?.side ?? '0%') : (car.shiftY?.threeQuarter ?? '0%');

    imgEl.alt = car.name;
    imgEl.dataset.flip = String(shouldFlip);
    if (visualEl) {
      visualEl.style.setProperty('--car-scale', String(normScale));
      visualEl.style.setProperty('--car-shift-y', shiftY);
    }
  };

  const update2ViewMotionStage = (rec, animate) => {
    const stage = init2ViewMotionStage();
    if (!stage) return;
    const viewKey = viewAngle === 'side' ? 'side' : 'three';
    const shouldAnimate = Boolean(animate && !isFirst2ViewRender && !isVehicleReducedMotion);
    isFirst2ViewRender = false;

    stage
      .setVehicles(rec.primary.motionId, rec.compare.motionId, {
        view: viewKey,
        animate: shouldAnimate,
        ...get2ViewLayoutOptions(),
      })
      .catch((err) => {
        console.warn('GenesisMotion2View setVehicles failed, falling back to static images:', err);
        if (vehicleStageCars) vehicleStageCars.classList.remove('is_2view_stage_active');
      });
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
        applyCarToSlot(stageCarLeftVisual, stageCarLeftImg, rec.primary);
      }
      if (targetSlot === 'both' || targetSlot === 'right') {
        applyCarToSlot(stageCarRightVisual, stageCarRightImg, rec.compare);
      }
      renderDropdownOptions(primarySelectMenu, leftCarId, (id) => {
        if (id === leftCarId) {
          setDropdownState('primary', false);
          return;
        }
        leftCarId = id;
        setDropdownState('primary', false);
        renderRecommendation(true, 'left');
      });
      renderDropdownOptions(compareSelectMenu, rightCarId, (id) => {
        if (id === rightCarId) {
          setDropdownState('compare', false);
          return;
        }
        rightCarId = id;
        setDropdownState('compare', false);
        renderRecommendation(true, 'right');
      });
    };

    // 전측면·측면 통합 단일 Canvas 스테이지 활성화 시 직접 모션 업데이트
    if (!motion2ViewFailed) {
      clearTimeout(carExitTimer);
      clearTimeout(carEnterTimer);
      isTransitioning = false;
      pendingTransitionSlot = null;
      applyTarget(slot);
      update2ViewMotionStage(rec, animate);
      return;
    }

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
      openVehicleModal({ fromDrawer: true });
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

    openSupportPage();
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
      if (compareModal.classList.contains('is-open')) {
        setCompareModal(false);
        return;
      }
      if (typeof setInquiryModal === 'function' && document.getElementById('inquiryModal')?.classList.contains('is-open')) {
        setInquiryModal(false);
        return;
      }
      if (supportPageOverlay && supportPageOverlay.classList.contains('is_open')) {
        closeSupportPage();
        return;
      }
      if (vehicleModalOverlay && vehicleModalOverlay.classList.contains('is_open')) {
        closeVehicleModal();
        return;
      }
      setDrawer(false);
    }
  });

  // 2-1. Section 01: 브랜드 스토리 뷰포트 진입 자동 시퀀스
  // 메인 타이틀: Intl.Segmenter 한글 완성 글자 단위 Random Character Reveal + Blur to Focus (0.6s, stagger 0.8s, 총 ~1.5s)
  const brandSection = document.getElementById('brand');
  if (brandSection) {
    const brandTitleEl = brandSection.querySelector('.brand_head_reveal .section-head__title');
    let brandTitleChars = [];

    const assignRandomCharDelays = () => {
      if (brandTitleChars.length === 0) return;
      const count = brandTitleChars.length;
      const indices = Array.from({ length: count }, (_, idx) => idx);
      for (let i = count - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }
      // 0.1s 기본 오프셋 + 0.8s 랜덤 스태거 분배 + 0.6s 글자 지속시간 = 총 ~1.5s 완성
      const baseOffsetMs = 100;
      const staggerAmountMs = 800;
      const denom = Math.max(1, count - 1);
      indices.forEach((charIdx, order) => {
        const delayMs = Math.round(baseOffsetMs + (order / denom) * staggerAmountMs);
        brandTitleChars[charIdx].style.setProperty('--char-delay', `${delayMs}ms`);
      });
    };

    if (brandTitleEl) {
      const rawTitle = (brandTitleEl.textContent || '').trim();
      brandTitleEl.setAttribute('aria-label', rawTitle);
      const segments =
        typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
          ? Array.from(new Intl.Segmenter('ko', { granularity: 'grapheme' }).segment(rawTitle), (s) => s.segment)
          : Array.from(rawTitle);

      const frag = document.createDocumentFragment();
      brandTitleChars = [];
      segments.forEach((seg) => {
        if (/^\s+$/.test(seg)) {
          frag.appendChild(document.createTextNode(seg));
        } else {
          const span = document.createElement('span');
          span.className = 'brand_title_char';
          span.setAttribute('aria-hidden', 'true');
          span.textContent = seg;
          brandTitleChars.push(span);
          frag.appendChild(span);
        }
      });
      brandTitleEl.textContent = '';
      brandTitleEl.appendChild(frag);
      assignRandomCharDelays();
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      brandSection.classList.add('is_head_visible', 'is_cards_visible');
    } else {
      let brandCardsTimer = null;
      let isBrandSequencePlayed = false;

      const clearBrandSequenceTimers = () => {
        clearTimeout(brandCardsTimer);
        brandCardsTimer = null;
      };

      const startBrandRevealSequence = () => {
        if (isBrandSequencePlayed) return;
        isBrandSequencePlayed = true;
        clearBrandSequenceTimers();

        assignRandomCharDelays();
        // 섹션 진입 즉시 추가 대기 없이 Random Character Reveal 자동 재생
        brandSection.classList.add('is_head_visible');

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
            if (entry.isIntersecting && entry.intersectionRatio >= 0.1) {
              startBrandRevealSequence();
            } else if (!entry.isIntersecting) {
              resetBrandRevealSequence();
            }
          });
        },
        { threshold: [0, 0.1] }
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
    const ownershipWatermarkFill = ownershipWatermarkWrap
      ? ownershipWatermarkWrap.querySelector('.ownership_watermark_fill')
      : null;
    const ownershipSubhead = ownershipBody.querySelector('.ownership-subhead');
    const ownershipFullscreenBar = document.getElementById('ownership_fullscreen_bar');
    const isOwnershipReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp01 = (v) => Math.min(1, Math.max(0, v));
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    if (isOwnershipReduced) {
      ownershipHeroText.style.opacity = '1';
      if (ownershipWatermarkWrap) ownershipWatermarkWrap.style.setProperty('--fill-progress', '100%');
      ownershipBody.style.opacity = '1';
      ownershipBody.style.pointerEvents = 'auto';
      ownershipHeroScene.style.opacity = '0';
      ownershipBody.classList.add('is_watermark_visible', 'is_revealed', 'is_fullscreen');
      ownershipAccordion.classList.add('is_revealed');
      if (ownershipFullscreenBar) ownershipFullscreenBar.setAttribute('aria-hidden', 'false');
    } else {
      // 4구간 양방향 Master Timeline: Zone A(0~2.65s 아이보리/워터마크/타이틀/카드/풀스크린) -> Zone B(자유 탐색) -> Zone C(2.65~3.55s 특별한 케어 배너) -> Zone D(일반 스크롤)
      const TL_CARDS_END = 2.65;
      const TL_BANNER_END = 3.55;
      const FORWARD_SPEED = 1.0;
      const REVERSE_SPEED = 1.15;

      let tlTime = 0; // 0.0 ~ 3.55
      // 'idle' | 'playing_cards' | 'cards_ready' | 'playing_banner' | 'banner_shown' | 'reversing_banner' | 'reversing_cards'
      let ownershipState = 'idle';
      let tlRafId = null;
      let lastFrameTs = null;
      let cardsReadyAt = 0;
      let bannerReadyAt = 0;
      let reverseBannerCooldownUntil = 0;

      // Master Timeline 제어 대상의 CSS transition을 해제해 rAF가 100% 정방향/역방향 대칭 제어
      if (ownershipWatermarkWrap) ownershipWatermarkWrap.style.transition = 'none';
      if (ownershipWatermarkFill) ownershipWatermarkFill.style.transition = 'none';
      if (ownershipSubhead) ownershipSubhead.style.transition = 'none';
      if (ownershipFullscreenBar) ownershipFullscreenBar.style.transition = 'none';
      ownershipAccordion.style.transition = 'none';
      ownershipCards.forEach((card) => {
        card.style.transition = 'flex 0.6s cubic-bezier(0.22, 1, 0.36, 1)';
        const bg = card.querySelector('.ownership-card__bg');
        const content = card.querySelector('.ownership-card__content');
        if (bg) bg.style.transition = 'none';
        if (content) content.style.transition = 'none';
      });

      const restoreCardBgHoverTransitions = () => {
        ownershipCards.forEach((card) => {
          const bg = card.querySelector('.ownership-card__bg');
          if (bg) {
            bg.style.transition = '';
            bg.style.transform = '';
          }
        });
      };

      const disableCardBgTransitions = () => {
        ownershipCards.forEach((card) => {
          const bg = card.querySelector('.ownership-card__bg');
          if (bg) bg.style.transition = 'none';
        });
      };

      const renderOwnershipTimeline = (tRaw) => {
        const t = Math.min(TL_BANNER_END, Math.max(0, tRaw));
        tlTime = t;

        // Zone A-1 (0.00~1.05s): 웜 아이보리 배경 + GENESIS OWNERSHIP 워터마크 0% -> 100% Color Fill
        const wmInT = easeOutCubic(clamp01(t / 0.3));
        const wmOutT = easeOutCubic(clamp01((t - 1.7) / 0.45));
        const wmOpacity = wmInT * (1 - wmOutT);
        const fillPct = easeInOutCubic(clamp01((t - 0.1) / 0.95)) * 100;

        if (ownershipWatermarkWrap) {
          ownershipWatermarkWrap.style.opacity = wmOpacity.toFixed(3);
          ownershipWatermarkWrap.style.setProperty('--fill-progress', `${fillPct.toFixed(2)}%`);
        }

        // Zone A-2 (0.95~1.85s): 통합 헤더 & 4개 서비스 카드 순차 펼침 (위치 고정, 풀스크린 시 화이트 전환)
        const subInT = easeOutCubic(clamp01((t - 0.95) / 0.4));
        if (ownershipSubhead) {
          const subY = 22 * (1 - subInT);
          ownershipSubhead.style.opacity = subInT.toFixed(3);
          ownershipSubhead.style.transform = `translate3d(0, ${subY.toFixed(2)}px, 0)`;
          ownershipSubhead.style.pointerEvents = subInT > 0.5 && t <= TL_CARDS_END + 0.05 ? 'auto' : 'none';
          ownershipSubhead.classList.toggle('is_white_tone', t >= 1.88);
        }

        const accOpacity = easeOutCubic(clamp01((t - 0.95) / 0.35));

        // Zone A-3 (1.65~2.65s): 서비스 카드 풀스크린 확대 + 상단 반투명 다크 백드롭
        const fsT = easeInOutCubic(clamp01((t - 1.65) / 1.0));
        const insetTop = 11 * (1 - fsT);
        const insetBot = 7 * (1 - fsT);
        const radiusPx = 8 * (1 - fsT);
        const accYVh = 6.2 * (1 - fsT);
        const accScale = 0.77 + 0.23 * fsT;

        ownershipAccordion.style.opacity = accOpacity.toFixed(3);
        ownershipAccordion.style.clipPath = `inset(${insetTop.toFixed(2)}% 0% ${insetBot.toFixed(2)}% 0% round ${radiusPx.toFixed(2)}px)`;
        ownershipAccordion.style.transform = `translate3d(0, ${accYVh.toFixed(2)}vh, 0) scale(${accScale.toFixed(4)})`;
        ownershipAccordion.style.pointerEvents = t >= TL_CARDS_END - 0.02 && t <= TL_CARDS_END + 0.05 ? 'auto' : 'none';

        ownershipCards.forEach((card, idx) => {
          const cardStart = 0.98 + idx * 0.1;
          const cardT = easeOutCubic(clamp01((t - cardStart) / 0.52));
          card.style.clipPath = `inset(${((1 - cardT) * 100).toFixed(2)}% 0 0 0)`;

          const bg = card.querySelector('.ownership-card__bg');
          if (bg && t < TL_CARDS_END) {
            const bgScale = 1.16 - 0.14 * cardT;
            bg.style.transform = `scale(${bgScale.toFixed(4)})`;
          }

          const content = card.querySelector('.ownership-card__content');
          if (content) {
            const cT = easeOutCubic(clamp01((t - (cardStart + 0.12)) / 0.4));
            content.style.opacity = cT.toFixed(3);
            content.style.transform = `translate3d(0, ${(16 * (1 - cT)).toFixed(2)}px, 0)`;
          }
        });

        const barT = easeOutCubic(clamp01((t - 1.85) / 0.65));
        if (ownershipFullscreenBar) {
          ownershipFullscreenBar.style.opacity = barT.toFixed(3);
          ownershipFullscreenBar.style.transform = 'none';
          ownershipFullscreenBar.style.pointerEvents = 'none';
          ownershipFullscreenBar.setAttribute('aria-hidden', 'true');
        }

        // Zone C (2.65~3.55s): 특별한 케어 차량 풀스크린 배너 등장 (이미지 + 텍스트 일체 표시, 레이어 visibility 분리로 충돌 방지)
        const bannerT = easeInOutCubic(clamp01((t - TL_CARDS_END) / (TL_BANNER_END - TL_CARDS_END)));
        ownershipBody.style.opacity = (1 - bannerT).toFixed(3);
        ownershipBody.style.visibility = bannerT < 0.995 ? 'visible' : 'hidden';
        ownershipBody.style.pointerEvents = bannerT < 0.5 ? 'auto' : 'none';

        ownershipHeroScene.style.opacity = bannerT.toFixed(3);
        ownershipHeroScene.style.visibility = bannerT > 0.005 ? 'visible' : 'hidden';
        ownershipHeroScene.style.pointerEvents = bannerT >= 0.5 ? 'auto' : 'none';
        if (ownershipHeroTextScrim) {
          ownershipHeroTextScrim.style.opacity = '1';
        }
        if (ownershipHeroText) {
          ownershipHeroText.style.opacity = '1';
        }
        if (ownershipHeroBgImg) {
          ownershipHeroBgImg.style.transform = `scale(${(1.035 - 0.035 * bannerT).toFixed(4)})`;
        }

        const isCardsFullscreen = t >= TL_CARDS_END - 0.02 && bannerT < 0.5;
        ownershipBody.classList.toggle('is_fullscreen', isCardsFullscreen);
        ownershipBody.classList.toggle('is_revealed', t >= 0.95);
        ownershipAccordion.classList.toggle('is_revealed', t >= 0.95);
      };

      const stopTimelineLoop = () => {
        if (tlRafId !== null) {
          cancelAnimationFrame(tlRafId);
          tlRafId = null;
        }
        lastFrameTs = null;
      };

      const snapToOwnershipTop = () => {
        const top = ownershipSection.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top, behavior: 'auto' });
      };

      // Zone A: Ownership 진입 시 워터마크 필인 -> 메인 타이틀 -> 4열 카드 펼침 -> 풀스크린 확대 자동 연속 재생
      const playCardsSequence = () => {
        if (ownershipState !== 'idle') return;
        stopTimelineLoop();
        clearOwnershipActive();
        disableCardBgTransitions();
        snapToOwnershipTop();
        ownershipState = 'playing_cards';
        document.body.classList.add('is_ownership_locked');

        const stepCards = (now) => {
          if (lastFrameTs === null) lastFrameTs = now;
          const dt = Math.min(0.05, (now - lastFrameTs) / 1000);
          lastFrameTs = now;

          const nextT = Math.min(TL_CARDS_END, tlTime + dt * FORWARD_SPEED);
          renderOwnershipTimeline(nextT);

          if (nextT < TL_CARDS_END) {
            tlRafId = requestAnimationFrame(stepCards);
          } else {
            stopTimelineLoop();
            ownershipState = 'cards_ready';
            cardsReadyAt = performance.now() + 550;
            restoreCardBgHoverTransitions();
            document.body.classList.remove('is_ownership_locked');
          }
        };
        tlRafId = requestAnimationFrame(stepCards);
      };

      // Zone C: 사용자 자유 탐색 후 새 하향 스크롤 시 특별한 케어 차량 풀스크린 배너 등장
      const playBannerForward = () => {
        if (ownershipState !== 'cards_ready') return;
        stopTimelineLoop();
        clearOwnershipActive();
        snapToOwnershipTop();
        ownershipState = 'playing_banner';
        document.body.classList.add('is_ownership_locked');

        const stepBanner = (now) => {
          if (lastFrameTs === null) lastFrameTs = now;
          const dt = Math.min(0.05, (now - lastFrameTs) / 1000);
          lastFrameTs = now;

          const nextT = Math.min(TL_BANNER_END, tlTime + dt * FORWARD_SPEED);
          renderOwnershipTimeline(nextT);

          if (nextT < TL_BANNER_END) {
            tlRafId = requestAnimationFrame(stepBanner);
          } else {
            stopTimelineLoop();
            ownershipState = 'banner_shown';
            bannerReadyAt = performance.now() + 420;
            // 배너 등장 완료 즉시 일반 페이지 스크롤 복귀 (이미지+텍스트가 함께 위로 이동하며 다음 섹션 등장)
            document.body.classList.remove('is_ownership_locked');
          }
        };
        tlRafId = requestAnimationFrame(stepBanner);
      };

      // 역방향: 특별한 케어 배너 -> 4열 풀스크린 카드 탐색 상태로 부드럽게 복귀
      const playBannerReverse = () => {
        if (ownershipState !== 'banner_shown') return;
        stopTimelineLoop();
        clearOwnershipActive();
        snapToOwnershipTop();
        ownershipState = 'reversing_banner';
        document.body.classList.add('is_ownership_locked');

        const stepBannerRev = (now) => {
          if (lastFrameTs === null) lastFrameTs = now;
          const dt = Math.min(0.05, (now - lastFrameTs) / 1000);
          lastFrameTs = now;

          const nextT = Math.max(TL_CARDS_END, tlTime - dt * REVERSE_SPEED);
          renderOwnershipTimeline(nextT);

          if (nextT > TL_CARDS_END) {
            tlRafId = requestAnimationFrame(stepBannerRev);
          } else {
            stopTimelineLoop();
            ownershipState = 'cards_ready';
            cardsReadyAt = performance.now() + 450;
            restoreCardBgHoverTransitions();
            document.body.classList.remove('is_ownership_locked');
          }
        };
        tlRafId = requestAnimationFrame(stepBannerRev);
      };

      // 역방향: 풀스크린 카드 -> 아이보리 초기 상태로 복원 후 위쪽 섹션(#brand)으로 자연스럽게 스크롤 가능
      const playCardsReverse = () => {
        if (ownershipState !== 'cards_ready') return;
        stopTimelineLoop();
        clearOwnershipActive();
        disableCardBgTransitions();
        snapToOwnershipTop();
        ownershipState = 'reversing_cards';
        document.body.classList.add('is_ownership_locked');

        const stepCardsRev = (now) => {
          if (lastFrameTs === null) lastFrameTs = now;
          const dt = Math.min(0.05, (now - lastFrameTs) / 1000);
          lastFrameTs = now;

          const nextT = Math.max(0, tlTime - dt * 1.4);
          renderOwnershipTimeline(nextT);

          if (nextT > 0) {
            tlRafId = requestAnimationFrame(stepCardsRev);
          } else {
            stopTimelineLoop();
            ownershipState = 'idle';
            document.body.classList.remove('is_ownership_locked');
            // 역재생 완료 후 Brand Story 방향으로 자연스럽게 이탈할 수 있도록 살짝 상단으로 이동
            const top = ownershipSection.getBoundingClientRect().top + window.scrollY;
            window.scrollTo({ top: Math.max(0, top - 220), behavior: 'smooth' });
          }
        };
        tlRafId = requestAnimationFrame(stepCardsRev);
      };

      const isOwnershipDesktopActive = () => window.innerWidth > 1023;
      const isOwnershipAnimating = () =>
        ownershipState === 'playing_cards' ||
        ownershipState === 'playing_banner' ||
        ownershipState === 'reversing_banner' ||
        ownershipState === 'reversing_cards';
      const isOwnershipInControlBand = () => {
        const rect = ownershipSection.getBoundingClientRect();
        return rect.top <= 80 && rect.top >= -80;
      };

      // 초기 위치 동기화 (이미 #ownership 아래에서 로드된 경우 banner_shown 상태로 초기화)
      const initOwnershipState = () => {
        const rect = ownershipSection.getBoundingClientRect();
        if (rect.bottom < 0) {
          ownershipState = 'banner_shown';
          renderOwnershipTimeline(TL_BANNER_END);
        } else {
          ownershipState = 'idle';
          renderOwnershipTimeline(0);
        }
      };
      initOwnershipState();

      // 외부 앵커 이동·최상단 복귀 시 Ownership 잠금·진행 상태를 인접 섹션과 충돌 없이 동기화
      window.__syncGenesisOwnershipOnJump = () => {
        stopTimelineLoop();
        clearOwnershipActive();
        document.body.classList.remove('is_ownership_locked');
        const rect = ownershipSection.getBoundingClientRect();
        if (rect.bottom <= 0) {
          ownershipState = 'banner_shown';
          renderOwnershipTimeline(TL_BANNER_END);
        } else if (rect.top >= window.innerHeight * 0.85) {
          ownershipState = 'idle';
          renderOwnershipTimeline(0);
        }
      };

      // 스크롤 진입 감지(Zone A 자동 재생) 및 섹션 이탈 시 재진입 초기화 (인접 섹션 경계 분리)
      window.addEventListener(
        'scroll',
        () => {
          if (!isOwnershipDesktopActive() || isOverlayModalActive()) return;
          const rect = ownershipSection.getBoundingClientRect();
          const vh = Math.max(1, window.innerHeight);

          // 위쪽 섹션(#brand)으로 완전히 이탈 시 잠금 해제 및 idle(t=0) 초기화
          if (rect.top >= vh * 0.92) {
            if (isOwnershipAnimating() || ownershipState !== 'idle' || tlTime > 0) {
              stopTimelineLoop();
              clearOwnershipActive();
              disableCardBgTransitions();
              document.body.classList.remove('is_ownership_locked');
              ownershipState = 'idle';
              renderOwnershipTimeline(0);
            }
            return;
          }

          // 아래쪽 섹션(#service 등)으로 완전히 이탈 시 잠금 해제 및 banner_shown 정착 (화면 내 카드 갑작 소실 방지)
          if (rect.bottom <= 0) {
            if (isOwnershipAnimating() || ownershipState !== 'banner_shown' || tlTime < TL_BANNER_END) {
              stopTimelineLoop();
              clearOwnershipActive();
              document.body.classList.remove('is_ownership_locked');
              ownershipState = 'banner_shown';
              renderOwnershipTimeline(TL_BANNER_END);
            }
            reverseBannerCooldownUntil = performance.now() + 260;
            return;
          }

          if (isOwnershipAnimating()) return;

          // Brand Story에서 Ownership으로 진입 시 추가 스크롤 없이 Zone A(워터마크 -> 타이틀 -> 카드 -> 풀스크린) 자동 재생
          if (ownershipState === 'idle' && rect.top <= vh * 0.22 && rect.top >= -vh * 0.25) {
            playCardsSequence();
          }
        },
        { passive: true }
      );

      // 양방향 마우스 휠 제어 (Zone B 자유 탐색 -> Zone C 배너 등장 -> Zone D 일반 스크롤)
      window.addEventListener(
        'wheel',
        (event) => {
          if (!isOwnershipDesktopActive() || isOverlayModalActive()) return;
          if (Math.abs(event.deltaY) < 6) return;

          if (isOwnershipAnimating()) {
            event.preventDefault();
            return;
          }

          if (!isOwnershipInControlBand()) return;

          if (ownershipState === 'cards_ready') {
            // Zone B: 카드 확대 완료 직후의 잔여 관성 스크롤 차단
            if (performance.now() < cardsReadyAt) {
              event.preventDefault();
              return;
            }
            if (event.deltaY > 0) {
              // 새로운 하향 스크롤 입력 -> Zone C (특별한 케어 배너 등장)
              event.preventDefault();
              playBannerForward();
            } else if (event.deltaY < 0) {
              // 새로운 상향 스크롤 입력 -> 역재생 후 Brand Story 복귀
              event.preventDefault();
              playCardsReverse();
            }
            return;
          }

          if (ownershipState === 'banner_shown') {
            // 배너 등장 직후 잔여 관성만 짧게 흡수, 이후 하향 스크롤은 일반 페이지 스크롤로 통과(Zone D)
            if (event.deltaY > 0 && performance.now() < bannerReadyAt) {
              event.preventDefault();
              return;
            }
            // 배너 최상단에서 상향 스크롤 -> 카드 탐색 상태(Zone B)로 부드럽게 복귀
            if (event.deltaY < 0) {
              const rect = ownershipSection.getBoundingClientRect();
              if (rect.top >= -24 && rect.top <= 40) {
                event.preventDefault();
                if (performance.now() >= reverseBannerCooldownUntil) {
                  playBannerReverse();
                }
              }
            }
          }
        },
        { passive: false }
      );

      // 키보드(ArrowDown/PageDown/ArrowUp/PageUp) 지원
      window.addEventListener('keydown', (event) => {
        if (!isOwnershipDesktopActive() || isOverlayModalActive()) return;
        const tag = event.target?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

        if (isOwnershipAnimating()) {
          if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(event.key)) {
            event.preventDefault();
          }
          return;
        }
        if (!isOwnershipInControlBand()) return;

        const isDown = event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === ' ';
        const isUp = event.key === 'ArrowUp' || event.key === 'PageUp';

        if (ownershipState === 'cards_ready') {
          if (isDown) {
            event.preventDefault();
            playBannerForward();
          } else if (isUp) {
            event.preventDefault();
            playCardsReverse();
          }
        } else if (ownershipState === 'banner_shown' && isUp) {
          const rect = ownershipSection.getBoundingClientRect();
          if (rect.top >= -24 && rect.top <= 40) {
            event.preventDefault();
            playBannerReverse();
          }
        }
      });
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

  const membershipSection = document.getElementById('membership');
  const membershipTabsWrap = document.querySelector('#membership .membership-tabs');
  const membershipTabsArr = Array.from(membershipTabs);
  const MEMBERSHIP_AUTO_MS = 4500;
  let membershipAutoTimer = null;
  let isMembershipInView = false;
  let isMembershipHovered = false;
  const isMembershipReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const stopMembershipAuto = () => {
    if (membershipAutoTimer !== null) {
      clearInterval(membershipAutoTimer);
      membershipAutoTimer = null;
    }
  };

  const advanceMembershipTab = () => {
    if (membershipTabsArr.length === 0) return;
    const curIdx = membershipTabsArr.findIndex((btn) => btn.dataset.tab === currentMembershipId);
    const nextIdx = (curIdx + 1) % membershipTabsArr.length;
    activateMembershipTab(membershipTabsArr[nextIdx]);
  };

  const startMembershipAuto = () => {
    if (isMembershipReduced || !isMembershipInView || isMembershipHovered || membershipTabsArr.length < 2) return;
    stopMembershipAuto();
    membershipAutoTimer = setInterval(advanceMembershipTab, MEMBERSHIP_AUTO_MS);
  };

  membershipTabs.forEach((btn) => {
    btn.addEventListener('mouseenter', () => {
      isMembershipHovered = true;
      stopMembershipAuto();
      activateMembershipTab(btn);
    });
    btn.addEventListener('click', () => {
      activateMembershipTab(btn);
      startMembershipAuto();
    });
    btn.addEventListener('focus', () => {
      isMembershipHovered = true;
      stopMembershipAuto();
      activateMembershipTab(btn);
    });
  });

  if (membershipTabsWrap) {
    membershipTabsWrap.addEventListener('mouseleave', () => {
      isMembershipHovered = false;
      startMembershipAuto();
    });
    membershipTabsWrap.addEventListener('focusout', (e) => {
      if (!membershipTabsWrap.contains(e.relatedTarget)) {
        isMembershipHovered = false;
        startMembershipAuto();
      }
    });
  }

  if (membershipSection && 'IntersectionObserver' in window) {
    const membershipObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isMembershipInView = entry.isIntersecting;
          if (isMembershipInView) {
            startMembershipAuto();
          } else {
            stopMembershipAuto();
          }
        });
      },
      { threshold: 0.25 }
    );
    membershipObserver.observe(membershipSection);
  } else {
    isMembershipInView = true;
    startMembershipAuto();
  }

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
  // 9. 각 콘텐츠 섹션 도착 시 1회 화면 고정(Snap & Hold) -> 다음 스크롤 시 해제
  //    대상: #brand, #vehicle, #service, #membership, #news_journal, #support
  //    (#hero 2회 스냅 인트로 및 #ownership 양방향 마스터 타임라인은 기존 그대로 유지)
  // ------------------------------------------------------------------
  const initSectionContentSnapHold = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const sectionSpecs = [
      { id: 'brand', topSel: '.section-head', bottomSel: '.brand-bento', mode: 'center-bounds' },
      { id: 'service', topSel: '.section-head', bottomSel: '.service-grid', mode: 'center-bounds' },
      { id: 'membership', topSel: '.section-head', bottomSel: '.membership-tabs', mode: 'center-bounds' },
      { id: 'news_journal', topSel: '.news_journal_head_wrap', bottomSel: '.news_marquee_viewport', mode: 'center-bounds' },
    ];

    const targets = sectionSpecs
      .map((spec) => {
        const el = document.getElementById(spec.id);
        return el ? { ...spec, el } : null;
      })
      .filter(Boolean);

    if (targets.length === 0) return;

    let heldSectionId = null;
    let holdSettledAt = 0;
    let snapRafId = null;
    let isSnapping = false;
    let navBypassUntil = 0;
    let lastScrollY = window.scrollY;
    const releasedSections = new Set();

    const isBlockedByOtherLock = () =>
      window.innerWidth <= 1023 ||
      document.body.classList.contains('is_intro_locked') ||
      document.body.classList.contains('is_login_open') ||
      document.body.classList.contains('is_vehicle_modal_open') ||
      document.body.classList.contains('is_support_page_open') ||
      document.getElementById('navDrawer')?.classList.contains('is-open') ||
      document.getElementById('compareModal')?.classList.contains('is-open');

    const getLayoutTop = (el) => {
      let top = 0;
      let node = el;
      while (node) {
        top += node.offsetTop || 0;
        node = node.offsetParent;
      }
      return top;
    };

    const getFocusScrollY = (item) => {
      const vh = Math.max(1, window.innerHeight);
      const secTop = getLayoutTop(item.el);
      const secHeight = item.el.offsetHeight;

      if (item.mode === 'vehicle-frame') {
        // 나에게 맞는 제네시스 찾기: 상단 헤어라인·타이틀·차량·추천 기준 패널 전체가 한 화면에 들어오는 최적 프레임
        return Math.round(secTop + Math.min(26, Math.max(0, (secHeight - vh) * 0.25)));
      }

      if (item.mode === 'center-section') {
        return Math.round(secTop + Math.max(0, (secHeight - vh) / 2));
      }

      const topEl = item.topSel ? item.el.querySelector(item.topSel) : null;
      const bottomEl = item.bottomSel ? item.el.querySelector(item.bottomSel) : null;
      if (topEl && bottomEl) {
        const topY = getLayoutTop(topEl);
        const bottomY = getLayoutTop(bottomEl) + bottomEl.offsetHeight;
        const contentHeight = bottomY - topY;
        const headerOffset = 36;
        if (contentHeight < vh - 96) {
          return Math.round(topY - (vh - contentHeight) / 2 - headerOffset * 0.25);
        }
        return Math.round(topY - 96);
      }

      return Math.round(secTop + Math.max(0, (secHeight - vh) / 2));
    };

    const cancelSnapAnim = () => {
      if (snapRafId !== null) {
        window.cancelAnimationFrame(snapRafId);
        snapRafId = null;
      }
      isSnapping = false;
    };

    const snapAndHoldSection = (item, targetY) => {
      cancelSnapAnim();
      heldSectionId = item.id;
      isSnapping = true;
      const startY = window.scrollY;
      const delta = targetY - startY;
      const durationMs = Math.abs(delta) < 12 ? 120 : 420;
      holdSettledAt = performance.now() + durationMs + 140;

      if (Math.abs(delta) < 2) {
        window.scrollTo(0, targetY);
        isSnapping = false;
        lastScrollY = targetY;
        return;
      }

      const startTime = performance.now();
      const stepSnap = (now) => {
        const t = clamp((now - startTime) / durationMs, 0, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        const nextY = Math.round(startY + delta * eased);
        window.scrollTo(0, nextY);
        lastScrollY = nextY;

        if (t < 1) {
          snapRafId = window.requestAnimationFrame(stepSnap);
        } else {
          snapRafId = null;
          isSnapping = false;
          lastScrollY = window.scrollY;
        }
      };

      snapRafId = window.requestAnimationFrame(stepSnap);
    };

    const releaseHold = (idToRelease) => {
      cancelSnapAnim();
      if (idToRelease) {
        releasedSections.add(idToRelease);
      }
      heldSectionId = null;
    };

    // 앵커 내비게이션 클릭 시에는 스냅 방해 없이 목적지로 바로 이동
    document.addEventListener('click', (event) => {
      const anchor = event.target?.closest?.('a[href^="#"]');
      if (!anchor) return;
      cancelSnapAnim();
      heldSectionId = null;
      navBypassUntil = performance.now() + 950;
    });

    // 고정 상태에서 1) 안착 쿨타임 동안은 관성 휠 흡수, 2) 안착 후 다음 스크롤 입력 시 고정 해제
    window.addEventListener(
      'wheel',
      (event) => {
        if (isBlockedByOtherLock()) return;
        if (Math.abs(event.deltaY) < 4) return;

        if (heldSectionId !== null) {
          const now = performance.now();
          if (isSnapping || now < holdSettledAt) {
            event.preventDefault();
            return;
          }
          // 안착 완료 후 다음 스크롤 시 고정 해제하고 자연스럽게 이동
          if (Math.abs(event.deltaY) >= 10) {
            releaseHold(heldSectionId);
          }
        }
      },
      { passive: false }
    );

    // 키보드 스크롤 시에도 고정 해제 지원
    window.addEventListener('keydown', (event) => {
      if (heldSectionId === null) return;
      if (
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp' ||
        event.key === 'PageDown' ||
        event.key === 'PageUp' ||
        event.key === ' '
      ) {
        releaseHold(heldSectionId);
      }
    });

    // 스크롤 진행 중 각 섹션의 콘텐츠 포커스 지점에 도달하면 1회 부드럽게 스냅 고정
    let scrollCheckRaf = null;
    const onScrollCheck = () => {
      scrollCheckRaf = null;
      const curY = window.scrollY;
      const prevY = lastScrollY;
      lastScrollY = curY;

      if (isSnapping || isBlockedByOtherLock()) return;
      if (performance.now() < navBypassUntil) return;

      const vh = Math.max(1, window.innerHeight);

      // 충분히 벗어난 섹션은 다시 진입할 때 재작동하도록 해제 목록에서 제거
      targets.forEach((item) => {
        if (!releasedSections.has(item.id)) return;
        const focusY = getFocusScrollY(item);
        if (Math.abs(curY - focusY) > Math.max(vh * 0.65, 620)) {
          releasedSections.delete(item.id);
        }
      });

      if (heldSectionId !== null) return;

      const scrollingDown = curY > prevY;
      const scrollingUp = curY < prevY;
      if (!scrollingDown && !scrollingUp) return;

      const triggerZone = 220;
      for (let i = 0; i < targets.length; i += 1) {
        const item = targets[i];
        if (releasedSections.has(item.id)) continue;

        const focusY = getFocusScrollY(item);
        const crossedDown =
          scrollingDown && prevY < focusY + 40 && curY >= focusY - triggerZone && curY <= focusY + 340;
        const crossedUp =
          scrollingUp && prevY > focusY - 40 && curY <= focusY + triggerZone && curY >= focusY - 340;

        if (crossedDown || crossedUp) {
          snapAndHoldSection(item, focusY);
          break;
        }
      }
    };

    window.addEventListener(
      'scroll',
      () => {
        if (scrollCheckRaf !== null) return;
        scrollCheckRaf = window.requestAnimationFrame(onScrollCheck);
      },
      { passive: true }
    );
  };

  initSectionContentSnapHold();

  // ------------------------------------------------------------------
  // 10. GENESIS Customer Support (#service) Diagonal Wave + Mask Reveal 양방향 타임라인
  //     (Card Duration 0.65s, Diagonal Stagger 0.12s, Y 24->0px, Image Scale 1.05->1.0, 총 ~1.2s)
  // ------------------------------------------------------------------
  const initServiceDiagonalReveal = () => {
    const serviceSection = document.getElementById('service');
    if (!serviceSection) return;

    const serviceHead = serviceSection.querySelector('.service_head_reveal');
    const serviceCards = Array.from(serviceSection.querySelectorAll('.service-card'));
    if (serviceCards.length === 0) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      serviceSection.classList.add('is_revealed', 'is_reveal_done');
      return;
    }

    // 3열 x 2행 대각선 웨이브 그룹 (0: 차량 관련 문의 / 1: 정비 서비스·멤버십 문의 / 2: 거점 찾기·MY GENESIS / 3: 블루링크)
    const diagonalWaveIndex = [0, 1, 2, 1, 2, 3];
    const CARD_DURATION = 0.65;
    const DIAGONAL_STAGGER = 0.12;
    const CARD_BASE_START = 0.15;
    const TL_TOTAL = 1.2; // 0.15 + 3*0.12 + 0.65 = 1.16s (~1.2s)
    const easePower3Out = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

    const cardParts = serviceCards.map((card, idx) => ({
      card,
      bg: card.querySelector('.service-card__bg'),
      top: card.querySelector('.service-card__top'),
      bottom: card.querySelector('.service-card__bottom'),
      start: CARD_BASE_START + (diagonalWaveIndex[idx] ?? idx) * DIAGONAL_STAGGER,
    }));

    let tlTime = 0;
    let serviceState = 'idle'; // 'idle' | 'playing' | 'complete' | 'reversing'
    let rafId = null;
    let lastTs = null;

    const clearInlineForHover = () => {
      if (serviceHead) {
        serviceHead.style.transition = '';
        serviceHead.style.opacity = '';
        serviceHead.style.transform = '';
      }
      cardParts.forEach(({ card, bg, top, bottom }) => {
        card.style.transition = '';
        card.style.opacity = '';
        card.style.transform = '';
        if (bg) {
          bg.style.transition = '';
          bg.style.clipPath = '';
          bg.style.transform = '';
        }
        if (top) top.style.opacity = '';
        if (bottom) bottom.style.opacity = '';
      });
    };

    const disableTransitionsForTimeline = () => {
      if (serviceHead) serviceHead.style.transition = 'none';
      cardParts.forEach(({ card, bg }) => {
        card.style.transition = 'none';
        if (bg) bg.style.transition = 'none';
      });
    };

    const renderServiceTimeline = (tRaw) => {
      const t = clamp(tRaw, 0, TL_TOTAL);
      tlTime = t;

      // 상단 헤더 먼저 부드럽게 등장 (0.00 ~ 0.45s)
      if (serviceHead) {
        const headT = easePower3Out(t / 0.45);
        serviceHead.style.opacity = headT.toFixed(3);
        serviceHead.style.transform = `translate3d(0, ${(18 * (1 - headT)).toFixed(2)}px, 0)`;
      }

      // 6개 카드 대각선 웨이브 + Mask Reveal(하->상) + Image Scale(1.05->1.0) + 내부 텍스트 Fade-in
      cardParts.forEach(({ card, bg, top, bottom, start }) => {
        const cardT = easePower3Out((t - start) / CARD_DURATION);
        card.style.opacity = cardT.toFixed(3);
        card.style.transform = `translate3d(0, ${(24 * (1 - cardT)).toFixed(2)}px, 0)`;

        if (bg) {
          const insetTop = (1 - cardT) * 100;
          const imgScale = 1.05 - 0.05 * cardT;
          bg.style.clipPath = `inset(${insetTop.toFixed(2)}% 0% 0% 0%)`;
          bg.style.transform = `scale(${imgScale.toFixed(4)})`;
        }

        const textT = easePower3Out((t - (start + 0.14)) / 0.45);
        if (top) top.style.opacity = textT.toFixed(3);
        if (bottom) bottom.style.opacity = textT.toFixed(3);
      });
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTs = null;
    };

    const playServiceForward = () => {
      if (serviceState === 'playing' || serviceState === 'complete') return;
      stopLoop();
      serviceState = 'playing';
      serviceSection.classList.remove('is_reveal_done');
      disableTransitionsForTimeline();

      const stepForward = (now) => {
        if (lastTs === null) lastTs = now;
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;

        const nextT = Math.min(TL_TOTAL, tlTime + dt);
        renderServiceTimeline(nextT);

        if (nextT < TL_TOTAL) {
          rafId = requestAnimationFrame(stepForward);
        } else {
          stopLoop();
          serviceState = 'complete';
          serviceSection.classList.add('is_revealed', 'is_reveal_done');
          clearInlineForHover();
        }
      };
      rafId = requestAnimationFrame(stepForward);
    };

    const playServiceReverse = () => {
      if (serviceState === 'reversing' || serviceState === 'idle') return;
      stopLoop();
      serviceState = 'reversing';
      serviceSection.classList.remove('is_reveal_done', 'is_revealed');
      disableTransitionsForTimeline();

      const stepReverse = (now) => {
        if (lastTs === null) lastTs = now;
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;

        const nextT = Math.max(0, tlTime - dt * 1.15);
        renderServiceTimeline(nextT);

        if (nextT > 0) {
          rafId = requestAnimationFrame(stepReverse);
        } else {
          stopLoop();
          serviceState = 'idle';
        }
      };
      rafId = requestAnimationFrame(stepReverse);
    };

    // 초기 숨김 상태 세팅 (이미 뷰포트 안에 있으면 즉시 정방향 재생)
    disableTransitionsForTimeline();
    renderServiceTimeline(0);

    let scrollTicking = false;
    const syncServiceWithViewport = () => {
      scrollTicking = false;
      const rect = serviceSection.getBoundingClientRect();
      const vh = Math.max(1, window.innerHeight);

      // 정방향 진입 구역 (상단 여백 361px 기준 헤더 진입 시점): 좌상단 -> 우하단 대각선 웨이브 정재생
      if (rect.top <= vh * 0.58 && rect.bottom >= vh * 0.2) {
        if (serviceState === 'idle' || serviceState === 'reversing') {
          playServiceForward();
        }
        return;
      }

      // 위쪽 이전 섹션으로 되돌아갈 때 (상단이 뷰포트 72% 아래로 밀려남): 우하단 -> 좌상단 대각선 역재생
      if (rect.top > vh * 0.72) {
        if (serviceState === 'complete' || serviceState === 'playing') {
          playServiceReverse();
        }
        return;
      }

      // 아래쪽 섹션(#membership 등)으로 완전히 벗어난 경우 다음 재진입을 위해 조용히 초기화
      if (rect.bottom < vh * 0.05) {
        if (serviceState !== 'idle' || tlTime > 0) {
          stopLoop();
          serviceState = 'idle';
          serviceSection.classList.remove('is_revealed', 'is_reveal_done');
          disableTransitionsForTimeline();
          renderServiceTimeline(0);
        }
      }
    };

    const onServiceScroll = () => {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(syncServiceWithViewport);
    };

    syncServiceWithViewport();
    window.addEventListener('scroll', onServiceScroll, { passive: true });
    window.addEventListener('resize', onServiceScroll, { passive: true });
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
  // 12. GENESIS News & Journal (#news_journal) 하단 워터마크 1회 스크롤 진입 시 0%->100% 천천히 완충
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

    let scrollRafId = null;
    let fillRafId = null;
    let hasTriggeredFill = false;

    const cancelFillAnim = () => {
      if (fillRafId !== null) {
        window.cancelAnimationFrame(fillRafId);
        fillRafId = null;
      }
    };

    const startSlowWatermarkFill = () => {
      cancelFillAnim();
      const durationMs = 1800;
      const startTime = performance.now();
      const stepFill = (now) => {
        const rawT = clamp((now - startTime) / durationMs, 0, 1);
        const eased = 1 - Math.pow(1 - rawT, 3);
        newsWatermark.style.setProperty('--news-fill-progress', `${(eased * 100).toFixed(2)}%`);
        if (rawT < 1) {
          fillRafId = window.requestAnimationFrame(stepFill);
        } else {
          fillRafId = null;
        }
      };
      fillRafId = window.requestAnimationFrame(stepFill);
    };

    const updateNewsFill = () => {
      scrollRafId = null;
      const rect = newsSection.getBoundingClientRect();
      const vh = Math.max(1, window.innerHeight);

      if (rect.top <= vh * 0.35 && rect.bottom > vh * 0.15) {
        if (!hasTriggeredFill) {
          hasTriggeredFill = true;
          startSlowWatermarkFill();
        }
      } else if (rect.top > vh * 0.9 || rect.bottom < vh * 0.05) {
        if (hasTriggeredFill) {
          hasTriggeredFill = false;
          cancelFillAnim();
          newsWatermark.style.setProperty('--news-fill-progress', '0%');
        }
      }
    };

    const scheduleNewsFill = () => {
      if (scrollRafId !== null) return;
      scrollRafId = window.requestAnimationFrame(updateNewsFill);
    };

    newsWatermark.style.setProperty('--news-fill-progress', '0%');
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

  // ==================== P1: 인트로 2·3단계 이미지 백그라운드 프리디코딩 (초기 Step 0 디코딩 병목 최소화) ====================
  const warmDecodeIntroDeferredAssets = () => {
    const deferredIds = ['intro_door_headlamps_on', 'intro_door_full_lit'];
    const runWarm = () => {
      deferredIds.forEach((id) => {
        const img = document.getElementById(id);
        if (!img) return;
        img.loading = 'eager';
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {});
        }
      });
    };
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(runWarm, { timeout: 1200 });
    } else {
      window.setTimeout(runWarm, 600);
    }
  };
  warmDecodeIntroDeferredAssets();

  // ==================== P1: 최상단 복귀 버튼 (Back-to-Top) ====================
  const initBackToTop = () => {
    const topBtn = document.getElementById('global_top_btn');
    if (!topBtn) return;

    const updateTopBtn = () => {
      const shouldShow = window.scrollY > 420 && !isOverlayModalActive();
      topBtn.classList.toggle('is_visible', shouldShow);
    };

    window.addEventListener('scroll', updateTopBtn, { passive: true });
    updateTopBtn();

    topBtn.addEventListener('click', () => {
      if (typeof window.__syncGenesisOwnershipOnJump === 'function') {
        window.__syncGenesisOwnershipOnJump();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };
  initBackToTop();

  // ==================== P1: 상단 빠른 검색 바 (모델·섹션·고객지원 통합 검색) ====================
  const initHeaderQuickSearch = () => {
    const wrap = document.getElementById('header_search_wrap');
    const input = document.getElementById('header_search_input');
    const clearBtn = document.getElementById('header_search_clear');
    const dropdown = document.getElementById('header_search_dropdown');
    if (!wrap || !input || !dropdown) return;

    const SEARCH_ITEMS = [
      { label: 'G90 · 플래그십 세단', meta: '차량 팝업 ↗', keywords: 'g90 세단 플래그십 승용 가솔린', action: () => openVehicleModal({ fromDrawer: false }) },
      { label: 'GV90 · 플래그십 전기 SUV', meta: '차량 팝업 ↗', keywords: 'gv90 suv ev 전기 플래그십', action: () => openVehicleModal({ fromDrawer: false }) },
      { label: 'G80 · 프리미엄 세단', meta: '차량 팝업 ↗', keywords: 'g80 세단 승용 ev 가솔린', action: () => openVehicleModal({ fromDrawer: false }) },
      { label: 'GV80 · 럭셔리 SUV', meta: '차량 팝업 ↗', keywords: 'gv80 suv 하이브리드 hev 가솔린', action: () => openVehicleModal({ fromDrawer: false }) },
      { label: 'G70 · 스포츠 세단', meta: '차량 팝업 ↗', keywords: 'g70 스포츠 세단 승용', action: () => openVehicleModal({ fromDrawer: false }) },
      { label: 'GV70 · 미드사이즈 SUV', meta: '차량 팝업 ↗', keywords: 'gv70 suv ev 가솔린 전동화', action: () => openVehicleModal({ fromDrawer: false }) },
      { label: 'GV60 / GV60 MAGMA', meta: '차량 팝업 ↗', keywords: 'gv60 magma 마그마 전기 suv ev', action: () => openVehicleModal({ fromDrawer: false }) },
      { label: '나에게 맞는 제네시스 찾기', meta: '차량 팝업 ↗', keywords: '추천 비교 찾기 vehicle finder', action: () => openVehicleModal({ fromDrawer: false }) },
      { label: '브랜드 스토리 · 전동화 비전', meta: '섹션 이동', keywords: '브랜드 스토리 철학 전동화 비전 디자인', action: () => document.getElementById('brand')?.scrollIntoView({ behavior: 'smooth' }) },
      { label: '오너십 케어 · 차량 관리', meta: '섹션 이동', keywords: '오너십 케어 정비 예약 디지털 서비스', action: () => document.getElementById('ownership')?.scrollIntoView({ behavior: 'smooth' }) },
      { label: '멤버십 · 라이프스타일 혜택', meta: '섹션 이동', keywords: '멤버십 부티크 다이닝 문화 혜택', action: () => document.getElementById('membership')?.scrollIntoView({ behavior: 'smooth' }) },
      { label: '뉴스 & 저널 · 최신 소식', meta: '섹션 이동', keywords: '뉴스 저널 소식 어워드 마그마', action: () => document.getElementById('news_journal')?.scrollIntoView({ behavior: 'smooth' }) },
      {
        label: '고객지원 · FAQ / 시승 / 견적 상담',
        meta: '지원 팝업 ↗',
        keywords: '고객지원 faq 질문 문의 상담 보증 시승 견적 정비',
        action: (rawQuery) => {
          openSupportPage();
          const faqInput = document.getElementById('faq_search_input');
          if (faqInput && rawQuery) {
            faqInput.value = rawQuery;
            faqInput.dispatchEvent(new Event('input', { bubbles: true }));
          }
        },
      },
    ];

    const closeDropdown = () => {
      dropdown.hidden = true;
    };

    const renderResults = (query) => {
      const q = query.trim().toLowerCase();
      if (clearBtn) clearBtn.hidden = !q;

      const matched = q
        ? SEARCH_ITEMS.filter(
            (item) =>
              item.label.toLowerCase().includes(q) ||
              item.keywords.toLowerCase().includes(q)
          )
        : SEARCH_ITEMS.slice(0, 6);

      if (matched.length === 0) {
        dropdown.innerHTML = `<button type="button" class="header_search_item" data-fallback-faq="true"><span class="header_search_item__label">‘${query.trim()}’ 고객지원 FAQ에서 검색</span><span class="header_search_item__meta">지원 팝업 ↗</span></button>`;
        const fallbackBtn = dropdown.querySelector('[data-fallback-faq]');
        if (fallbackBtn) {
          fallbackBtn.addEventListener('click', () => {
            const val = input.value.trim();
            closeDropdown();
            openSupportPage();
            const faqInput = document.getElementById('faq_search_input');
            if (faqInput) {
              faqInput.value = val;
              faqInput.dispatchEvent(new Event('input', { bubbles: true }));
            }
          });
        }
      } else {
        dropdown.innerHTML = '';
        matched.slice(0, 6).forEach((item) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'header_search_item';
          btn.setAttribute('role', 'option');
          btn.innerHTML = `<span class="header_search_item__label">${item.label}</span><span class="header_search_item__meta">${item.meta}</span>`;
          btn.addEventListener('click', () => {
            const val = input.value.trim();
            closeDropdown();
            if (typeof window.__syncGenesisOwnershipOnJump === 'function') {
              window.__syncGenesisOwnershipOnJump();
            }
            item.action(val);
          });
          dropdown.appendChild(btn);
        });
      }
      dropdown.hidden = false;
    };

    input.addEventListener('focus', () => renderResults(input.value));
    input.addEventListener('input', () => renderResults(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeDropdown();
        input.blur();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const firstOpt = dropdown.querySelector('.header_search_item');
        if (firstOpt) firstOpt.click();
      }
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        input.value = '';
        renderResults('');
        input.focus();
      });
    }

    document.addEventListener('click', (e) => {
      if (!wrap.contains(e.target)) {
        closeDropdown();
      }
    });
  };
  initHeaderQuickSearch();

  // ==================== P2: 뉴스 & 저널 수동 스와이프·드래그 & 좌우 버튼 컨트롤러 ====================
  const initNewsManualSwipe = () => {
    const viewport = document.getElementById('news_marquee_viewport');
    const track = document.getElementById('news_marquee_track');
    const prevBtn = document.getElementById('news_prev_btn');
    const nextBtn = document.getElementById('news_next_btn');
    if (!viewport || !track) return;

    const firstSet = track.querySelector('.news_marquee_set');
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const AUTO_SPEED_PX_PER_SEC = isReduced ? 0 : 72; // 기존 ~42s/loop과 동일한 부드러운 자동 드리프트 속도
    const CARD_STEP_PX = 496; // 카드 470px + gap 26px

    let offsetX = 0;
    let velocityX = 0;
    let targetStepDelta = 0;
    let isPointerDown = false;
    let isHovered = false;
    let lastPointerX = 0;
    let lastMoveTs = 0;
    let dragDistance = 0;
    let lastFrameTs = null;

    const getLoopWidth = () => {
      if (!firstSet) return Math.max(1, track.scrollWidth / 2);
      return Math.max(1, firstSet.getBoundingClientRect().width);
    };

    const normalizeOffset = (val, loopW) => {
      if (loopW <= 1) return 0;
      let next = val % loopW;
      if (next > 0) next -= loopW;
      return next;
    };

    const tick = (now) => {
      if (lastFrameTs === null) lastFrameTs = now;
      const dt = Math.min(0.05, (now - lastFrameTs) / 1000);
      lastFrameTs = now;

      const loopW = getLoopWidth();

      if (!isPointerDown) {
        if (Math.abs(targetStepDelta) > 0.4) {
          const stepMove = targetStepDelta * Math.min(1, dt * 11);
          offsetX += stepMove;
          targetStepDelta -= stepMove;
        } else {
          targetStepDelta = 0;
          if (Math.abs(velocityX) > 6) {
            offsetX += velocityX * dt;
            velocityX *= Math.pow(0.08, dt);
          } else {
            velocityX = 0;
            if (!isHovered && AUTO_SPEED_PX_PER_SEC > 0) {
              offsetX -= AUTO_SPEED_PX_PER_SEC * dt;
            }
          }
        }
      }

      offsetX = normalizeOffset(offsetX, loopW);
      track.style.transform = `translate3d(${offsetX.toFixed(2)}px, 0, 0)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    viewport.addEventListener('mouseenter', () => {
      isHovered = true;
    });
    viewport.addEventListener('mouseleave', () => {
      isHovered = false;
    });

    viewport.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      isPointerDown = true;
      lastPointerX = e.clientX;
      lastMoveTs = performance.now();
      dragDistance = 0;
      velocityX = 0;
      targetStepDelta = 0;
      viewport.classList.add('is_dragging');
      if (typeof viewport.setPointerCapture === 'function') {
        try {
          viewport.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
    });

    viewport.addEventListener('pointermove', (e) => {
      if (!isPointerDown) return;
      const now = performance.now();
      const dx = e.clientX - lastPointerX;
      const dtSec = Math.max(0.008, (now - lastMoveTs) / 1000);
      lastPointerX = e.clientX;
      lastMoveTs = now;
      dragDistance += Math.abs(dx);
      offsetX = normalizeOffset(offsetX + dx, getLoopWidth());
      velocityX = Math.max(-1600, Math.min(1600, dx / dtSec));
    });

    const endDrag = (e) => {
      if (!isPointerDown) return;
      isPointerDown = false;
      viewport.classList.remove('is_dragging');
      if (typeof viewport.releasePointerCapture === 'function' && e && e.pointerId !== undefined) {
        try {
          viewport.releasePointerCapture(e.pointerId);
        } catch (_) {}
      }
    };

    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);

    // 드래그 직후 오클릭 방지
    viewport.addEventListener(
      'click',
      (e) => {
        if (dragDistance > 8) {
          e.preventDefault();
          e.stopPropagation();
          dragDistance = 0;
        }
      },
      true
    );

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        velocityX = 0;
        targetStepDelta += CARD_STEP_PX;
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        velocityX = 0;
        targetStepDelta -= CARD_STEP_PX;
      });
    }
  };
  initNewsManualSwipe();
})();
