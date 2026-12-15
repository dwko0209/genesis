(() => {
  // 0. 300vh 스티키 히어로 스크롤 페이드 전환 (GV80 -> GV60 -> GV90)
  const heroTrack = document.getElementById('hero');
  const heroSlides = document.querySelectorAll('.hero-slide');
  const heroDots = document.querySelectorAll('.hero-dot');
  const heroProgressFill = document.getElementById('heroProgressFill');

  const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

  const updateHeroScroll = () => {
    if (!heroTrack || heroSlides.length < 3) return;
    const rect = heroTrack.getBoundingClientRect();
    const maxScroll = Math.max(heroTrack.offsetHeight - window.innerHeight, 1);
    const p = clamp(-rect.top / maxScroll, 0, 1);

    // 0.00~0.25: GV80 | 0.25~0.45: GV80->GV60 | 0.45~0.65: GV60 | 0.65~0.85: GV60->GV90 | 0.85~1.00: GV90
    const fade1 = clamp((p - 0.25) / 0.2, 0, 1);
    const fade2 = clamp((p - 0.65) / 0.2, 0, 1);

    const opacities = [
      1 - fade1,
      fade1 * (1 - fade2),
      fade2,
    ];

    let activeIndex = 0;
    if (p >= 0.75) activeIndex = 2;
    else if (p >= 0.35) activeIndex = 1;

    heroSlides.forEach((slide, idx) => {
      slide.style.opacity = opacities[idx].toFixed(3);
      slide.classList.toggle('is-active', idx === activeIndex);
    });

    heroDots.forEach((dot, idx) => {
      const isAct = idx === activeIndex;
      dot.classList.toggle('is-active', isAct);
      dot.setAttribute('aria-selected', String(isAct));
    });

    if (heroProgressFill) {
      heroProgressFill.style.width = `${(p * 100).toFixed(1)}%`;
    }
  };

  heroDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const targetIdx = Number(dot.dataset.slideTarget);
      const maxScroll = Math.max(heroTrack.offsetHeight - window.innerHeight, 1);
      const targets = [0, 0.52, 0.96];
      const top = heroTrack.offsetTop + maxScroll * (targets[targetIdx] ?? 0);
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // 1. 헤더 스크롤 상태 & 햄버거 드로어
  const siteHeader = document.getElementById('siteHeader');
  const hamBtn = document.getElementById('hamBtn');
  const navDrawer = document.getElementById('navDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const drawerClose = document.getElementById('drawerClose');
  const drawerLinks = document.querySelectorAll('.drawer-link, .nav-drawer__utility a');

  const onScroll = () => {
    updateHeroScroll();
    if (window.scrollY > 40) {
      siteHeader.classList.add('is-scrolled');
    } else {
      siteHeader.classList.remove('is-scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateHeroScroll, { passive: true });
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
      id: 'g80',
      name: 'G80 · 프리미엄 세단',
      threeQuarter: './assets/images/g80-left.png',
      defaultFacing: 'left',
      side: './assets/images/g80-side-left.png',
      sideFacing: 'left',
      normalizeScale: { threeQuarter: 1.095, side: 0.950 },
      shiftY: { threeQuarter: '18.68%', side: '23.03%' },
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
      normalizeScale: { threeQuarter: 0.891, side: 0.900 },
      shiftY: { threeQuarter: '7.74%', side: '17.70%' },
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
      id: 'gv90',
      name: 'GV90 · 플래그십 전기 SUV',
      threeQuarter: './assets/images/gv90-left.png',
      defaultFacing: 'right',
      side: './assets/images/gv90-side-left.png',
      sideFacing: 'left',
      normalizeScale: { threeQuarter: 0.947, side: 0.922 },
      shiftY: { threeQuarter: '10.71%', side: '18.38%' },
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
      meta: '초대형 전동화 플래그십 SUV',
      price: '예정',
      power: '듀얼 모터 AWD',
      drive: 'AWD',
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
  let leftCarId = 'gv70';         // 기본값: Electrified GV70
  let rightCarId = 'gv60';        // 기본값: GV60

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
      if (filterState.purpose === '장거리') {
        leftCarId = 'g90';
        rightCarId = 'g80';
      } else if (filterState.fuel === 'EV') {
        leftCarId = 'g80';
        rightCarId = 'gv60';
      } else {
        leftCarId = 'g80';
        rightCarId = 'g90';
      }
    } else {
      if (filterState.fuel === 'EV' && filterState.purpose === '장거리') {
        leftCarId = 'gv90';
        rightCarId = 'gv70';
      } else if (filterState.fuel === 'EV' && filterState.purpose === '출퇴근') {
        leftCarId = 'gv60';
        rightCarId = 'gv60_magma';
      } else if (filterState.fuel === 'EV') {
        leftCarId = 'gv70';
        rightCarId = 'gv60';
      } else {
        leftCarId = 'gv90';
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
      selectInquiryType(actionType === 'quote' ? '구매 및 견적' : '차량 관련 문의');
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

  const setCompareModal = (open) => {
    if (open) {
      const rec = getCurrentRecommendation();
      compareGrid.innerHTML = [rec.primary, rec.compare]
        .map((car, idx) => {
          const isRecommended = idx === 1;
          const imgSrc = viewAngle === 'side' ? car.side : car.threeQuarter;
          return `
          <div class="compare-box${isRecommended ? ' is_recommended' : ''}">
            ${isRecommended ? '<span class="compare_recommend_badge">추천</span>' : ''}
            <div class="compare_box_body">
              ${imgSrc ? `<img src="${imgSrc}" alt="${car.name}" class="compare-box__img" />` : ''}
              <h4>${idx === 0 ? '선택 차량' : '비교 추천 차량'} · ${car.name}</h4>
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

  // 2-1. Section 01: 브랜드 스토리 3단계 스티키 시퀀스 (0~30% 배경무빙 → 30~65% 텍스트 → 65~100% 5카드 리빌 + 양방향 복원)
  const brandSection = document.getElementById('brand');
  if (brandSection) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      brandSection.classList.add('is_head_visible', 'is_cards_visible');
    } else {
      let isBrandSeqTicking = false;

      const updateBrandSequence = () => {
        isBrandSeqTicking = false;
        const rect = brandSection.getBoundingClientRect();
        const scrollable = Math.max(1, brandSection.offsetHeight - window.innerHeight);
        const p = Math.min(1, Math.max(0, -rect.top / scrollable));

        brandSection.classList.toggle('is_head_visible', p >= 0.3);
        brandSection.classList.toggle('is_cards_visible', p >= 0.65);
      };

      const handleBrandSequenceScroll = () => {
        if (!isBrandSeqTicking) {
          isBrandSeqTicking = true;
          window.requestAnimationFrame(updateBrandSequence);
        }
      };

      window.addEventListener('scroll', handleBrandSequenceScroll, { passive: true });
      window.addEventListener('resize', handleBrandSequenceScroll, { passive: true });
      updateBrandSequence();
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
    const isOwnershipReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp01 = (v) => Math.min(1, Math.max(0, v));
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    if (isOwnershipReduced) {
      if (ownershipWatermarkWrap) ownershipWatermarkWrap.style.setProperty('--fill-progress', '100%');
      ownershipBody.classList.add('is_revealed');
      ownershipAccordion.classList.add('is_revealed');
    } else {
      let isOwnershipScrollTicking = false;

      const updateOwnershipSequence = () => {
        isOwnershipScrollTicking = false;

        const rect = ownershipSection.getBoundingClientRect();
        const scrollable = Math.max(1, ownershipSection.offsetHeight - window.innerHeight);
        const p = clamp01(-rect.top / scrollable);

        // 1단계 (0.00 ~ 0.14): 풀스크린 이미지 단독 노출 (텍스트 숨김)
        // 2단계 (0.14 ~ 0.34): 메인 텍스트 페이드인 (0.14 ~ 0.26 등장, 0.26 ~ 0.34 유지)
        const textInT = easeOutCubic(clamp01((p - 0.14) / 0.12));

        // 3단계 (0.34 ~ 0.50): 메인 이미지 & 텍스트 함께 퇴장 + 웜 아이보리 전환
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

        // 4단계 (0.50 ~ 0.76): 웜 아이보리 배경 진입 & GENESIS OWNERSHIP 좌->우 컬러 필인
        ownershipBody.style.opacity = exitT.toFixed(3);
        ownershipBody.style.pointerEvents = exitT >= 0.5 ? 'auto' : 'none';

        const fillPercent = clamp01((p - 0.5) / 0.26) * 100;
        if (ownershipWatermarkWrap) {
          ownershipWatermarkWrap.style.setProperty('--fill-progress', `${fillPercent.toFixed(2)}%`);
        }

        // 5단계 (0.76 ~ 1.00): 컬러 필인 완료 -> 타이틀 페이드업 + 4열 카드 클립 패스 커튼 리빌 + 차등 패럴랙스
        const shouldReveal = p >= 0.76;
        ownershipBody.classList.toggle('is_revealed', shouldReveal);
        ownershipAccordion.classList.toggle('is_revealed', shouldReveal);
        if (!shouldReveal) {
          clearOwnershipActive();
        }

        const parallaxNorm = shouldReveal ? clamp01((p - 0.76) / 0.24) * 2 - 1 : -1;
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

  const activateMembershipTab = (tabBtn) => {
    const id = tabBtn.dataset.tab;
    const data = membershipData[id];
    if (!data) return;

    membershipTabs.forEach((btn) => {
      const active = btn === tabBtn;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    membershipPhotos.forEach((img) => {
      img.classList.toggle('is-active', img.dataset.photo === id);
    });
    membershipVisual.dataset.theme = id;
    membershipDesc.textContent = data.desc;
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

  // 6. Section 05: FAQ 아코디언 & 1:1 상담 폼
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-item__trigger');
    trigger.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      item.classList.toggle('is-open', willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
    });
  });

  const faqAllBtn = document.getElementById('faqAllBtn');
  let allFaqOpen = false;
  faqAllBtn.addEventListener('click', () => {
    allFaqOpen = !allFaqOpen;
    faqItems.forEach((item) => {
      item.classList.toggle('is-open', allFaqOpen);
      item.querySelector('.faq-item__trigger').setAttribute('aria-expanded', String(allFaqOpen));
    });
    faqAllBtn.textContent = allFaqOpen ? '모두 접기 ↑' : '전체 보기 →';
  });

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
      date: '2026.10.22',
      type: '구매 및 견적',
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
})();
