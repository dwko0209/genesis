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

  // 2. Section 01: 차량 추천 필터 & 비교 모달
  const filterState = {
    type: 'SUV',
    purpose: '패밀리카',
    fuel: 'HEV',
  };

  const vehicleCatalog = {
    '승용:가솔린': {
      primary: { name: 'G80 · 프리미엄 세단', img: './assets/images/model_g80.png', meta: '2.5 터보 가솔린 · 복합연비 10.6km/L', price: '5,890만 원~', power: '304마력', drive: '후륜 / AWD' },
      compare: { name: 'GV70 · 프리미엄 SUV', img: './assets/images/model_gv70.png', meta: '2.5 터보 가솔린 · 다이내믹 SUV', price: '5,380만 원~', power: '304마력', drive: 'AWD 선택' },
    },
    '승용:HEV': {
      primary: { name: 'G80 HEV · 럭셔리 하이브리드', img: './assets/images/model_g80.png', meta: '정숙한 하이브리드 세단 · 장거리 특화', price: '6,490만 원~', power: '330마력(시스템)', drive: 'AWD' },
      compare: { name: 'G90 · 플래그십 세단', img: './assets/images/model_g90.png', meta: '최상위 쇼퍼드리븐 승차감', price: '9,540만 원~', power: '380마력', drive: 'AWD' },
    },
    '승용:EV': {
      primary: { name: 'Electrified G80 · 전동화 세단', img: './assets/images/model_g80.png', meta: '1회 충전 475km · 초급속 충전', price: '8,390만 원~', power: '370마력', drive: 'AWD' },
      compare: { name: 'GV60 · 럭셔리 전기 SUV', img: './assets/images/model_gv60.png', meta: 'E-GMP 전용 전기차 · 민첩한 도심 주행', price: '6,433만 원~', power: '228~490마력', drive: 'RWD / AWD' },
    },
    'SUV:가솔린': {
      primary: { name: 'GV70 · 프리미엄 SUV', img: './assets/images/model_gv70.png', meta: '역동적 주행감 · 패밀리/도심 올라운더', price: '5,380만 원~', power: '304마력', drive: 'AWD 선택' },
      compare: { name: 'GV80 · 플래그십 SUV', img: './assets/images/model_gv80.png', meta: '여유로운 실내 공간 · 3열 선택 가능', price: '6,930만 원~', power: '304~380마력', drive: 'AWD' },
    },
    'SUV:HEV': {
      primary: { name: 'GV80 HEV · 감성 하이브리드 SUV', img: './assets/images/model_gv80.png', meta: '장거리·패밀리카 최적 효율과 정숙성', price: '7,480만 원~', power: '362마력(시스템)', drive: 'AWD' },
      compare: { name: 'GV70 · 프리미엄 SUV', img: './assets/images/model_gv70.png', meta: '민첩한 차체와 세련된 실내', price: '5,380만 원~', power: '304마력', drive: 'AWD 선택' },
    },
    'SUV:EV': {
      primary: { name: 'Electrified GV70 · 전동화 SUV', img: './assets/images/model_gv70.png', meta: '부스트 모드 490마력 · 정숙한 패밀리 EV', price: '7,332만 원~', power: '490마력', drive: 'AWD' },
      compare: { name: 'GV60 · 럭셔리 전기 SUV', img: './assets/images/model_gv60.png', meta: '컴팩트 프리미엄 EV · 페이스 커넥트', price: '6,433만 원~', power: '228~490마력', drive: 'RWD / AWD' },
    },
  };

  const primaryCarName = document.getElementById('primaryCarName');
  const compareCarName = document.getElementById('compareCarName');
  const stageCarLeft = document.getElementById('stage-car-left');
  const stageCarRight = document.getElementById('stage-car-right');
  const stageCarLeftImg = document.getElementById('stageCarLeftImg');
  const stageCarRightImg = document.getElementById('stageCarRightImg');

  const getCurrentRecommendation = () => {
    // 주행 목적에 따른 세부 분기 포함
    if (filterState.type === '승용' && filterState.fuel === '가솔린' && filterState.purpose === '장거리') {
      return {
        primary: { name: 'G90 · 플래그십 세단', img: './assets/images/model_g90.png', meta: '최상위 장거리 쇼퍼드리븐 세단', price: '9,540만 원~', power: '380마력', drive: 'AWD' },
        compare: { name: 'G80 · 프리미엄 세단', img: './assets/images/model_g80.png', meta: '2.5 터보 가솔린 · 균형 잡힌 투어링', price: '5,890만 원~', power: '304마력', drive: '후륜 / AWD' },
      };
    }
    if (filterState.type === '승용' && filterState.fuel === '가솔린' && filterState.purpose === '출퇴근') {
      return {
        primary: { name: 'G70 · 스포츠 세단', img: './assets/images/model_g70.png', meta: '민첩한 도심 주행 · 2.5 터보', price: '4,347만 원~', power: '304마력', drive: '후륜 / AWD' },
        compare: { name: 'G80 · 프리미엄 세단', img: './assets/images/model_g80.png', meta: '2.5 터보 가솔린 · 복합연비 10.6km/L', price: '5,890만 원~', power: '304마력', drive: '후륜 / AWD' },
      };
    }
    if (filterState.type === 'SUV' && filterState.fuel === 'EV' && filterState.purpose === '장거리') {
      return {
        primary: { name: 'GV90 · 플래그십 전기 SUV', img: './assets/images/model_gv90.png', meta: '초대형 전동화 플래그십 · 장거리 투어링', price: '예정', power: '듀얼 모터 AWD', drive: 'AWD' },
        compare: { name: 'Electrified GV70 · 전동화 SUV', img: './assets/images/model_gv70.png', meta: '부스트 모드 490마력 · 정숙한 패밀리 EV', price: '7,332만 원~', power: '490마력', drive: 'AWD' },
      };
    }
    if (filterState.type === 'SUV' && filterState.fuel === 'EV' && filterState.purpose === '출퇴근') {
      return {
        primary: { name: 'GV60 · 럭셔리 전기 SUV', img: './assets/images/model_gv60.png', meta: '컴팩트 프리미엄 EV · 도심 출퇴근 최적', price: '6,433만 원~', power: '228~490마력', drive: 'RWD / AWD' },
        compare: { name: 'GV60 MAGMA · 고성능 EV', img: './assets/images/model_gv60_magma.png', meta: '마그마 퍼포먼스 전동화 SUV', price: '예정', power: '고출력 AWD', drive: 'AWD' },
      };
    }
    const key = `${filterState.type}:${filterState.fuel}`;
    return vehicleCatalog[key] || vehicleCatalog['SUV:HEV'];
  };

  let carSwapTimer = null;
  const renderRecommendation = (animate = true) => {
    const rec = getCurrentRecommendation();
    primaryCarName.textContent = rec.primary.name;
    compareCarName.textContent = rec.compare.name;

    if (!stageCarLeftImg || !stageCarRightImg) return;
    const applyImages = () => {
      stageCarLeftImg.src = rec.primary.img;
      stageCarLeftImg.alt = rec.primary.name;
      stageCarRightImg.src = rec.compare.img;
      stageCarRightImg.alt = rec.compare.name;
    };

    if (!animate) {
      applyImages();
      return;
    }

    clearTimeout(carSwapTimer);
    stageCarLeft.classList.add('is-switching');
    stageCarRight.classList.add('is-switching');

    carSwapTimer = setTimeout(() => {
      applyImages();
      requestAnimationFrame(() => {
        stageCarLeft.classList.remove('is-switching');
        stageCarRight.classList.remove('is-switching');
      });
    }, 180);
  };

  renderRecommendation(false);

  document.querySelectorAll('.filter-group').forEach((group) => {
    const key = group.dataset.filterKey;
    const btns = group.querySelectorAll('.filter-btn');
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        btns.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        filterState[key] = btn.dataset.value;
        renderRecommendation();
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
        renderRecommendation();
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

  const setCompareModal = (open) => {
    if (open) {
      const rec = getCurrentRecommendation();
      compareGrid.innerHTML = [rec.primary, rec.compare]
        .map(
          (car, idx) => `
          <div class="compare-box">
            ${car.img ? `<img src="${car.img}" alt="${car.name}" class="compare-box__img" />` : ''}
            <h4>${idx === 0 ? '선택 차량' : '비교 추천 차량'} · ${car.name}</h4>
            <ul>
              <li><strong>특징:</strong> ${car.meta}</li>
              <li><strong>시작 가격:</strong> ${car.price}</li>
              <li><strong>최고 출력:</strong> ${car.power}</li>
              <li><strong>구동 방식:</strong> ${car.drive}</li>
            </ul>
          </div>`
        )
        .join('');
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

  // 3. Section 03: 오너십 카드 호버/클릭 확장
  const ownershipCards = document.querySelectorAll('#ownershipAccordion .ownership-card');
  const activateOwnership = (target) => {
    ownershipCards.forEach((card) => card.classList.toggle('is-active', card === target));
  };
  ownershipCards.forEach((card) => {
    card.addEventListener('mouseenter', () => activateOwnership(card));
    card.addEventListener('focus', () => activateOwnership(card));
    card.addEventListener('click', () => activateOwnership(card));
  });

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
})();
