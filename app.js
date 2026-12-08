// ==========================================
// 1. Apple-Style Scroll Choreography Engine
// ==========================================
const progressBar = document.getElementById('scroll-progress');
const heroPin = document.getElementById('hero');
const chapterDots = document.querySelectorAll('.chapter-dot');
const sections = ['hero', 'timeline', 'constellation', 'bento', 'creator'].map(id => document.getElementById(id));

function onScrollFrame() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = `${Math.min(100, Math.max(0, pct))}%`;

  // Hero Pinned Scrubbing
  const heroRect = heroPin.getBoundingClientRect();
  const heroScrollable = heroPin.offsetHeight - window.innerHeight;
  if (heroScrollable > 0) {
    const p = Math.min(1, Math.max(0, -heroRect.top / heroScrollable));
    document.documentElement.style.setProperty('--hero-scale', (1.04 + p * 0.22).toFixed(3));
    document.documentElement.style.setProperty('--hero-blur', `${(p * 8).toFixed(2)}px`);
    document.documentElement.style.setProperty('--hero-ty', `${(-p * 65).toFixed(1)}px`);
    document.documentElement.style.setProperty('--hero-text-scale', (1 - p * 0.08).toFixed(3));
    document.documentElement.style.setProperty('--hero-opacity', Math.max(0, 1 - p * 1.45).toFixed(3));
  }

  // Active chapter dot
  let currentId = 'hero';
  sections.forEach(sec => {
    if (!sec) return;
    const rect = sec.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.42) {
      currentId = sec.id;
    }
  });
  chapterDots.forEach(dot => {
    dot.classList.toggle('active', dot.dataset.target === currentId);
  });

  // Responsive scroll-following active era in Chapter 1
  if (typeof syncActiveEraByScroll === 'function') {
    syncActiveEraByScroll();
  }

  // Dynamic Apple-style scroll bridges (slower, gentler dwell window)
  document.querySelectorAll('[data-bridge]').forEach(bridge => {
    const r = bridge.getBoundingClientRect();
    const vh = window.innerHeight;
    const center = r.top + r.height / 2;
    const distNorm = Math.min(1, Math.abs(center - vh * 0.5) / (vh * 0.88));
    const inner = bridge.querySelector('.bridge-inner');
    if (inner) {
      inner.style.setProperty('--bridge-op', (1 - distNorm * 0.72).toFixed(3));
      inner.style.setProperty('--bridge-scale', (1 - distNorm * 0.06).toFixed(3));
      inner.style.setProperty('--bridge-ty', `${(distNorm * 20).toFixed(1)}px`);
    }
  });
}

let ticking = false;
let gravityTimer = null;
let lastScrollY = window.scrollY;
let isScrollingDown = true;

function getStagePhotoCenterY() {
  const frame = document.getElementById('stage-photo-frame');
  if (frame && window.innerWidth > 920) {
    const r = frame.getBoundingClientRect();
    return r.top + r.height / 2;
  }
  return window.innerHeight * 0.48;
}

function applyChapter1Gravity() {
  if (window.innerWidth <= 920) return;
  const grid = document.querySelector('.scrolly-grid');
  if (!grid) return;
  const gRect = grid.getBoundingClientRect();
  if (gRect.top > window.innerHeight * 0.45 || gRect.bottom < window.innerHeight * 0.35) return;

  const anchorY = getStagePhotoCenterY();
  let bestEl = null;
  let bestOffset = Infinity;
  stepEls.forEach(el => {
    const r = el.getBoundingClientRect();
    const center = r.top + r.height / 2;
    const offset = center - anchorY;
    if (Math.abs(offset) < Math.abs(bestOffset)) {
      bestOffset = offset;
      bestEl = el;
    }
  });
  if (!bestEl || Math.abs(bestOffset) <= 8) return;

  // Asymmetric gravity: favor downward progression
  if (isScrollingDown) {
    // Wide pull for upcoming card below (0..340px); tight pull if already passed above (-120..0px)
    if ((bestOffset > 0 && bestOffset < 340) || (bestOffset < 0 && bestOffset > -120)) {
      window.scrollBy({ top: bestOffset, behavior: 'smooth' });
    }
  } else {
    // Scrolling up: wide pull for card above (-320..0px); tight pull below (0..140px)
    if ((bestOffset < 0 && bestOffset > -320) || (bestOffset > 0 && bestOffset < 140)) {
      window.scrollBy({ top: bestOffset, behavior: 'smooth' });
    }
  }
}

window.addEventListener('scroll', () => {
  const curY = window.scrollY;
  if (Math.abs(curY - lastScrollY) > 2) {
    isScrollingDown = curY >= lastScrollY;
    lastScrollY = curY;
  }
  if (!ticking) {
    requestAnimationFrame(() => {
      onScrollFrame();
      ticking = false;
    });
    ticking = true;
  }
  clearTimeout(gravityTimer);
  gravityTimer = setTimeout(applyChapter1Gravity, 160);
}, { passive: true });
onScrollFrame();

chapterDots.forEach(dot => {
  dot.addEventListener('click', () => {
    const target = document.getElementById(dot.dataset.target);
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });
});

// Reveal Observer
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.14 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ==========================================
// 2. Hero Golden Sparks Canvas
// ==========================================
const sparkCanvas = document.getElementById('hero-sparks');
const sCtx = sparkCanvas.getContext('2d');
const sparks = [];

function resizeSparks() {
  sparkCanvas.width = window.innerWidth;
  sparkCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeSparks);
resizeSparks();

for (let i = 0; i < 60; i++) {
  sparks.push({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: Math.random() * 2.2 + 0.6,
    vy: -(Math.random() * 0.65 + 0.25),
    vx: (Math.random() - 0.5) * 0.35,
    alpha: Math.random() * 0.65 + 0.2
  });
}

function animateSparks() {
  sCtx.clearRect(0, 0, sparkCanvas.width, sparkCanvas.height);
  sparks.forEach(p => {
    p.y += p.vy;
    p.x += p.vx;
    if (p.y < -10) {
      p.y = sparkCanvas.height + 10;
      p.x = Math.random() * sparkCanvas.width;
    }
    sCtx.beginPath();
    sCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    sCtx.fillStyle = `rgba(240, 213, 148, ${p.alpha})`;
    sCtx.fill();
  });
  requestAnimationFrame(animateSparks);
}
animateSparks();

// ==========================================
// 3. Chapter 1: Sticky Scrollytelling
// ==========================================
const eras = [
  {
    year: "1940",
    kicker: "延安自然科学院 · 杜甫川",
    title: "窑洞灯火中的第一所红色理工科大学",
    badge: "1940 · 延安初创",
    body: "1940年，面对抗战相持阶段的严密经济封锁，党中央在延安杜甫川创办延安自然科学院，徐特立任首任院长。师生打破关门读书旧模式，以马兰草造纸、研制边区印钞专用纸、科学考察并建议开发南泥湾，在艰苦环境中播下科技报国的火种。",
    quote: "“实事求是，不尚空谈；培养革命通人，业务专家。”",
    svg: `<svg viewBox="0 0 260 220" width="240" xmlns="http://www.w3.org/2000/svg">
      <circle cx="130" cy="110" r="92" fill="none" stroke="#C99A49" stroke-width="1.2" stroke-dasharray="4 6" opacity="0.55"/>
      <path d="M40,175 Q130,130 220,175" fill="none" stroke="#E8C984" stroke-width="2"/>
      <g transform="translate(106, 36)" fill="#F0D594">
        <polygon points="24,0 28,18 20,18"/>
        <polygon points="16,21 32,21 36,36 12,36"/>
        <polygon points="13,39 35,39 39,55 9,55"/>
        <polygon points="10,58 38,58 43,76 5,76"/>
        <rect x="16" y="79" width="16" height="24"/>
      </g>
      <circle cx="130" cy="110" r="18" fill="rgba(201,154,73,0.16)"/>
    </svg>`
  },
  {
    year: "1941",
    kicker: "延安民族学院 · 民族团结实践",
    title: "各民族儿女在延安汇聚共赴国难",
    badge: "1941—1945 · 同心共济",
    body: "延安时期不仅是抗战指导中心，也是汉、回、蒙、藏等各族群众交汇交融的热土。党创办延安民族学院，在陕甘宁边区践行民族平等与民族团结政策，各族青年在共同学习、生产与奋斗中深刻凝聚起“中华民族是一个整体”的共同体意识。",
    quote: "“各族人民团结起来，共同建设独立自由幸福的新中国。”",
    svg: `<svg viewBox="0 0 260 220" width="240" xmlns="http://www.w3.org/2000/svg">
      <circle cx="130" cy="110" r="76" fill="none" stroke="#F0D594" stroke-width="2"/>
      <circle cx="130" cy="110" r="52" fill="rgba(201,46,42,0.28)" stroke="#C99A49" stroke-width="1.5"/>
      <circle cx="130" cy="110" r="24" fill="#C92E2A"/>
      <g fill="#F0D594">
        <circle cx="130" cy="34" r="6"/><circle cx="196" cy="72" r="6"/>
        <circle cx="196" cy="148" r="6"/><circle cx="130" cy="186" r="6"/>
        <circle cx="64" cy="148" r="6"/><circle cx="64" cy="72" r="6"/>
      </g>
    </svg>`
  },
  {
    year: "1948",
    kicker: "华北大学工学院 · 进驻北平",
    title: "带着延安基因奔赴新中国建设一线",
    badge: "1948—1949 · 辗转北上",
    body: "抗战胜利后，学校奉命北迁，历经晋察冀边区工业专门学校等阶段，于1948年合并成立华北大学工学院，并于1949年迁入北平。无论校址如何变迁，“延安根”的红色血脉始终未曾中断。",
    quote: "“从延安窑洞走向祖国最需要的地方。”",
    svg: `<svg viewBox="0 0 260 220" width="240" xmlns="http://www.w3.org/2000/svg">
      <path d="M55,155 C95,145 120,95 205,65" fill="none" stroke="#F0D594" stroke-width="2.5" stroke-dasharray="6 5"/>
      <circle cx="55" cy="155" r="9" fill="#C92E2A" stroke="#F0D594" stroke-width="2"/>
      <circle cx="130" cy="112" r="7" fill="#E8C984"/>
      <polygon points="205,52 211,64 224,66 214,75 217,88 205,81 193,88 196,75 186,66 199,64" fill="#F0D594"/>
    </svg>`
  },
  {
    year: "1952",
    kicker: "北京工业学院 → 北京理工大学",
    title: "新中国第一所国防工业院校的担当",
    badge: "1952—1988 · 铸剑强国",
    body: "1952年改建为新中国第一所国防工业院校——北京工业学院，1988年更名为北京理工大学。一代代北理工人将延安精神转化为“德以明理、学以精工”的校训与矢志强国的科研攻关精神。",
    quote: "“延安根、军工魂、领军人。”",
    svg: `<svg viewBox="0 0 260 220" width="240" xmlns="http://www.w3.org/2000/svg">
      <polygon points="130,28 202,64 188,150 130,190 72,150 58,64" fill="rgba(155,27,24,0.35)" stroke="#F0D594" stroke-width="2"/>
      <circle cx="130" cy="110" r="38" fill="none" stroke="#E8C984" stroke-width="1.5"/>
      <polygon points="130,78 138,102 162,102 142,116 150,140 130,126 110,140 118,116 98,102 122,102" fill="#F0D594"/>
    </svg>`
  },
  {
    year: "2026",
    kicker: "铸牢中华民族共同体意识 · 大国重器",
    title: "北理智造铸重器，五十六族学子共筑梦",
    badge: "新时代 · 强国同心",
    body: "从延安窑洞走向强国前沿，北理工校友领衔研发99A主战坦克等大国重器。今日校园里，五十六个民族学子在“延安根、军工魂”感召下并肩攻关、携手同行，把青春融入民族复兴伟业。",
    quote: "“一脉延安红，千籽同心圆；精工报国，强国有我。”"
  }
];

const stepsContainer = document.getElementById('scrolly-steps');
stepsContainer.innerHTML = eras.map((era, idx) => `
  <article class="era-step ${idx === 0 ? 'is-active' : ''}" data-idx="${idx}">
    <span class="era-badge">${era.badge}</span>
    <h3 class="era-title">${era.title}</h3>
    <p class="era-body">${era.body}</p>
    <div class="era-quote">${era.quote}</div>
  </article>
`).join('');

const stageYear = document.getElementById('stage-year');
const stagePhotoLayer = document.getElementById('stage-photo-layer');
const stageImgArchival = document.getElementById('stage-img-archival');
const stageImgNobel = document.getElementById('stage-img-nobel');
const stageBlendBar = document.getElementById('stage-blend-bar');
const nobelSlider = document.getElementById('nobel-slider');
const stageKicker = document.getElementById('stage-kicker');
const stageTitle = document.getElementById('stage-title');
const stepEls = document.querySelectorAll('.era-step');

// Preload all era & region images to eliminate flicker
for (let i = 1; i <= 5; i++) {
  new Image().src = `./assets/era-${i}-archival.jpg`;
  new Image().src = `./assets/era-${i}-nobel.png`;
}
for (let i = 0; i <= 6; i++) {
  new Image().src = `./assets/region-${i}.jpg`;
}

let currentEraIdx = -1;
let morphRaf = null;
let morphTimer = null;
let swapTimer = null;

nobelSlider.addEventListener('input', () => {
  document.documentElement.style.setProperty('--nobel-mix', (nobelSlider.value / 100).toFixed(2));
});

function runAutoGoldToPhoto() {
  if (morphRaf) cancelAnimationFrame(morphRaf);
  if (morphTimer) clearTimeout(morphTimer);

  stageBlendBar.classList.remove('unlocked');
  nobelSlider.value = 100;
  document.documentElement.style.setProperty('--nobel-mix', '1');

  morphTimer = setTimeout(() => {
    const duration = 1100;
    const start = performance.now();
    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      // Exponential ease-out: fast initial reveal, smooth lingering finish
      const ease = 1 - Math.pow(1 - t, 3);
      const mix = 1 - ease;
      document.documentElement.style.setProperty('--nobel-mix', mix.toFixed(3));
      nobelSlider.value = Math.round(mix * 100);
      if (t < 1) {
        morphRaf = requestAnimationFrame(step);
      } else {
        stageBlendBar.classList.add('unlocked');
      }
    }
    morphRaf = requestAnimationFrame(step);
  }, 180);
}

function setActiveEra(idx) {
  if (idx === currentEraIdx) return;
  const era = eras[idx];
  if (!era) return;
  currentEraIdx = idx;

  stepEls.forEach((el, i) => el.classList.toggle('is-active', i === idx));
  stageYear.textContent = era.year;
  stageKicker.textContent = era.kicker;
  stageTitle.textContent = era.title;

  if (swapTimer) clearTimeout(swapTimer);
  if (morphRaf) cancelAnimationFrame(morphRaf);
  if (morphTimer) clearTimeout(morphTimer);

  const num = idx + 1;
  stagePhotoLayer.style.opacity = '0.15';
  swapTimer = setTimeout(() => {
    stageImgArchival.src = `./assets/era-${num}-archival.jpg`;
    stageImgNobel.src = `./assets/era-${num}-nobel.png`;
    document.documentElement.style.setProperty('--nobel-mix', '1');
    stagePhotoLayer.style.opacity = '1';
    runAutoGoldToPhoto();
  }, 150);
}

function syncActiveEraByScroll() {
  const tl = document.getElementById('timeline');
  if (!tl) return;
  const tlRect = tl.getBoundingClientRect();
  if (tlRect.bottom < 0 || tlRect.top > window.innerHeight) return;

  const anchorY = getStagePhotoCenterY();
  let bestIdx = 0;
  let bestDist = Infinity;
  stepEls.forEach((el, i) => {
    const r = el.getBoundingClientRect();
    const center = r.top + r.height / 2;
    const dist = Math.abs(center - anchorY);
    // Non-linear Gaussian gravitational falloff
    const norm = Math.min(1, dist / (window.innerHeight * 0.52));
    const gravity = Math.exp(-norm * norm * 2.8);
    el.style.setProperty('--era-op', (0.32 + gravity * 0.68).toFixed(3));
    el.style.setProperty('--era-scale', (0.94 + gravity * 0.06).toFixed(3));
    el.style.setProperty('--era-ty', `${((1 - gravity) * 14).toFixed(1)}px`);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  });
  setActiveEra(bestIdx);
}

stepEls.forEach(el => {
  el.addEventListener('click', () => {
    setActiveEra(Number(el.dataset.idx));
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
});

setActiveEra(0);

// ==========================================
// 4. Chapter 2: 山河同心 · 丝路金线石榴图谱
// ==========================================
const uCanvas = document.getElementById('unity-canvas');
const uCtx = uCanvas.getContext('2d');
let uSize = 580;
let activeRegion = 'all';
let pulseEnergy = 0;
let hoveredCluster = null;
let flowT = 0;

const regions = [
  {
    id: 0, name: "延安旧址", sub: "延安寻根", angle: -Math.PI * 0.52, dist: 0.34,
    proof: "实景档案 · 延安办学旧址窑洞",
    title: "延安办学旧址 · 窑洞里的红色起点",
    desc: "1940年延安自然科学院在杜甫川窑洞创立，1941年延安民族学院成立。如今北理工师生常态化赴延安办学旧址开展“延安寻根”实践，重温自力更生与民族团结初心。",
    detail: "1940年延安自然科学院在杜甫川窑洞创立，1941年延安民族学院成立，奠定了中国共产党创办理工科高等教育与民族干部培养的共同起点。2024年5月7日，北京理工大学延安办学旧址校史专题展馆正式启用，师生常态化赴延安旧址开展“延安寻根”实践，重温自力更生、实事求是与各民族团结抗战的红色初心。",
    facts: "可核事实：2024年5月7日，延安办学旧址校史专题展馆正式启用，展出大量历史图片、珍贵文献与实物。",
    links: [{ label: "北理新闻网 · 延安办学旧址展馆启用", url: "https://www.bit.edu.cn/xww/zhxw/dxwh/783d760da21f470a8de3d0a3d5cb268d.htm" }]
  },
  {
    id: 1, name: "铸牢宣讲", sub: "青年发声", angle: -Math.PI * 0.16, dist: 0.35,
    proof: "实景档案 · 北京高校铸牢中华民族共同体意识宣讲展示活动",
    title: "铸牢宣讲 · 青年发声与模范引领",
    desc: "北理工师生在北京高校铸牢中华民族共同体意识宣讲展示活动中喜获佳绩，全国民族团结进步模范个人艾克热木·艾尔肯等优秀代表生动讲述民族团结故事。",
    detail: "在北京市高校铸牢中华民族共同体意识宣讲展示活动中，北理工师生团队凭借扎实的校史叙事与真挚的青春视角喜获佳绩。活动中特别邀请全国民族团结进步模范个人艾克热木·艾尔肯等优秀代表，结合自身成长与服务经历，生动讲述各族青年在校园共居共学、矢志报国的感人故事。",
    facts: "可核事实：2026年5月27日报道，北理工师生在北京市铸牢中华民族共同体意识宣讲展示活动中获奖。",
    links: [{ label: "北理统战部 · 铸牢宣讲展示活动喜获佳绩", url: "https://tzb.bit.edu.cn/xwdt/32ce5157f44c4b619212d652b660f33d.htm" }]
  },
  {
    id: 2, name: "石榴花开", sub: "美育共创", angle: -Math.PI * 0.84, dist: 0.37,
    proof: "实景档案 · “石榴花开美京城”海报设计作品展",
    title: "石榴花开美京城 · 优秀组织与作品入选",
    desc: "在北京市“石榴花开美京城——铸牢中华民族共同体意识海报设计作品征集展”中，北理工获评优秀组织单位，杜康安、符海灵、栾奕、高敏4位同学作品入选。",
    detail: "在北京市“石榴花开美京城——铸牢中华民族共同体意识海报设计作品征集展”中，北理工高度重视美育育人，获评“优秀组织单位”。杜康安、符海灵、栾奕、高敏4位同学的原创视觉作品成功入选展出，张梦雯、巩超、董红羽3位教师获评“优秀指导教师”，以青年设计语言诠释石榴籽精神。",
    facts: "可核事实：学校获优秀组织单位；张梦雯、巩超、董红羽3位教师获评优秀指导教师。",
    links: [{ label: "北理新闻网 · 优秀组织单位报道", url: "https://www.bit.edu.cn/xww/zhxw/yljs/0d638f28a7cb4759ac5506fe80d4fda8.htm" }]
  },
  {
    id: 3, name: "四个与共", sub: "宣传月侧记", angle: Math.PI * 0.92, dist: 0.37,
    proof: "实景档案 · “一脉延安红 千籽同心圆”宣传月",
    title: "四个与共 · 八支实践团与文化体验长廊",
    desc: "在“一脉延安红 千籽同心圆”宣传月活动中，八支实践团现场分享边疆故事，各族同学在文化体验长廊里让“四个与共”理念变得可感可及。",
    detail: "2026年11月《一脉延安红 千籽同心圆——北京理工大学第二届“铸牢中华民族共同体意识宣传月”侧记》记录了校园里的生动场景：八支暑期社会实践团轮流登台分享边疆调研见闻，室外文化体验长廊汇聚多民族非遗与服饰展示，让“休戚与共、荣辱与共、生死与共、命运与共”的共同体理念可感可及。",
    facts: "可核事实：2026年11月12日新闻特写报道，涵盖“八支实践团”分享与文化体验长廊。",
    links: [{ label: "北理新闻网 · 《一脉延安红 千籽同心圆》侧记", url: "https://www.bit.edu.cn/xww/zhxw/yljs/dc9bd3f01d2f486abda78e62a857620b.htm" }]
  },
  {
    id: 4, name: "温暖乡村", sub: "科技助农", angle: -Math.PI * 0.33, dist: 0.39,
    proof: "实景档案 · “温暖乡村”助力方山县冬季供暖",
    title: "温暖乡村 · 信息与电子学院科技暖冬",
    desc: "北理工信息与电子学院“温暖乡村”实践团队持续助力解决山西省方山县胡堡村冬季供暖难题，用硬核专业技术服务基层群众。",
    detail: "自2021年起，北京理工大学信息与电子学院“温暖乡村”实践团队长期扎根山西省吕梁市方山县胡堡村，发挥电子信息与工程控制专业优势，调研并持续助力解决当地农村冬季清洁取暖难题，让北理科技力量真正转化为老区群众温暖过冬的民生保障。",
    facts: "可核事实：2021年12月7日报道，信息与电子学院实践团队持续推进方山县胡堡村冬季供暖工程。",
    links: [{ label: "北理新闻网 · “温暖乡村”计划报道", url: "https://www.bit.edu.cn/xww/zhxw/yljs/057416a1e66d445db5e941ecf950473f.htm" }]
  },
  {
    id: 5, name: "同心手印", sub: "班团日常", angle: Math.PI * 0.66, dist: 0.37,
    proof: "实景档案 · 民族团结主题班会手掌画",
    title: "同心手印 · 班团一体的温暖日常",
    desc: "在各书院、学院的民族团结主题班会上，各族同学共同绘就“同心手掌画”，结合纪录片观影与专题研讨，把民族团结融入日常学习生活。",
    detail: "2025年11月《石榴籽紧紧相拥 绘就民族团结新画卷》报道了宣传月期间各书院、学院开展的主题班会：同学们共同观看民族团结纪录片、围绕“延安精神与青年担当”开展专题研讨，并用颜料共同印下“同心手掌画”，把铸牢中华民族共同体意识融入日常班团建设。",
    facts: "可核事实：2025年11月27日《石榴籽紧紧相拥 绘就民族团结新画卷》新闻特写报道。",
    links: [{ label: "北理新闻网 · 石榴籽紧紧相拥侧记", url: "https://www.bit.edu.cn/xww/zhxw/yljs/3b3bb5de18c549d39b1097db2e43c599.htm" }]
  },
  {
    id: 6, name: "研支接力", sub: "山河共富", angle: Math.PI * 0.32, dist: 0.36,
    proof: "实景档案 · 北理工定点帮扶与研究生支教团",
    title: "研支接力 · 2004年起累计派出385人",
    desc: "自2004年起，北理工研究生支教团累计派出385名志愿者奔赴山西、陕西、广西（第25届赴方山与富川瑶族自治县），在祖国最需要的地方书写北理担当。",
    detail: "自2004年响应国家西部计划以来，北京理工大学研究生支教团已累计派出385名优秀毕业生奔赴山西、陕西、广西等地区开展接力支教；第25届研支团更直接扎根山西省方山县与广西富川瑶族自治县。同时校领导多次带队赴方山县实地调研定点帮扶，形成教育帮扶与产业振兴的长效合力。",
    facts: "可核事实：2004年起累计派出385人；校领导多次赴方山县实地指导定点帮扶工作。",
    links: [
      { label: "第25届研支团出征报道", url: "https://www.bit.edu.cn/xww/zhxw/jxky1/7d96ef114d464fa4895a4d86bc1e0784.htm" },
      { label: "方山县定点帮扶调研", url: "https://www.bit.edu.cn/xww/zhxw/yljs/5ebbb90603524519ab3242639f447678.htm" }
    ]
  }
];

const extraCases = [
  {
    tag: "文脉物证", title: "中国民族典籍文化展",
    desc: "多文种古籍珍本同框亮相校园（含藏文《大藏经》等），生动展现各民族文化交融互鉴的历史物证。",
    detail: "2025年9月，学校举办“中国民族典籍文化展”，集中展出包括藏文《大藏经》在内的多文种珍贵古籍文献。不同民族文字的典籍在同一展厅对话，直观印证了各民族文化长期交往交流交融、共同缔造中华文明的历史脉络。",
    facts: "2025年9月11日发布展览预约通知，集中展示多文种民族古籍典籍。",
    links: [{ label: "北理统战部 · 展览预约通知", url: "https://tzb.bit.edu.cn/tzgg/467335637af4470586c197fa4ea7bd3f.htm" }]
  },
  {
    tag: "十一年坚守", title: "星火支教团 · 婺源长溪村",
    desc: "2015年刘炎带领13名同学首次进村，2016年定名“星火支教团”，11年间累计190余名志愿者接力服务1200人次。",
    detail: "2015年，北理工学子刘炎带领13名志愿者首次走进江西婺源长溪村；2016年团队正式定名为“星火支教团”。十一年来，累计190余名北理志愿者接力进山，开展科普实验、红色宣讲与课业辅导，累计服务乡村学生1200人次，用青春点亮山区孩子的梦想。",
    facts: "11年坚守、190余名志愿者、累计服务1200人次。",
    links: [{ label: "北理新闻网 · 星火支教团11年", url: "https://www.bit.edu.cn/xww/zhxw/jxky1/f5c6634436fb4546b4feb9a2ed979111.htm" }]
  },
  {
    tag: "军工启蒙", title: "巍山孩子的纸板坦克",
    desc: "支教队员用回收材料带云南巍山孩子制作净水器、生态瓶，并结合边防科技史带孩子做出纸板坦克，作品在南诏博物馆展陈两个月。",
    detail: "在云南巍山支教期间，北理工实践队员利用回收材料带领孩子们动手制作简易净水器与生态瓶，并结合人民军工发展史，指导孩子们亲手拼装出纸板坦克模型。这批充满科学想象力的作品随后在南诏博物馆公开展陈两个月，日接待观众逾百人，二年级小学生茶莉婷还担任了小小讲解员。",
    facts: "南诏博物馆展陈2个月、日接待逾百人，二年级茶莉婷担任小讲解员。",
    links: [{ label: "中国青年网系 · 巍山支教纪实", url: "https://www.dxsyb.com/paper/2025/0821/793551.html" }]
  },
  {
    tag: "科学家的边疆", title: "黄元 · 从壁虎到西藏无人区",
    desc: "民盟盟员、前沿交叉科学院教授黄元（中国科协“十大科技新锐”），2021年带队进入海拔5000米西藏无人区采集热泉气体并检出高浓度氦气。",
    detail: "北京理工大学前沿交叉科学院教授、民盟盟员黄元曾获评中国科协“十大科技新锐”。2021年，他带队挺进海拔5000米的西藏无人区开展野外科考，克服高寒缺氧在恶劣环境下采集热泉气体并成功检出高浓度氦气，以实际行动践行科技报国的科学家精神。",
    facts: "2021年挺进海拔5000米无人区开展科研采样，将科技报国写在雪域高原。",
    links: [{ label: "北理统战部 · 黄元教授事迹", url: "https://tzb.bit.edu.cn/xwdt/12df3080102940ea929284a9f70967ce.htm" }]
  },
  {
    tag: "援疆阵地", title: "新疆昆玉 · 援疆辅导员史继筠",
    desc: "作为教育部首批援南疆辅导员，赴昆玉职业技术学院共建实践基地与辅导员工作室，捐赠教材助力边疆职教发展。",
    detail: "2026年3月报道的援疆事迹中，北理工辅导员史继筠作为教育部首批援南疆辅导员奔赴新疆昆玉职业技术学院，牵头共建社会实践基地与辅导员工作室，并组织捐赠大批专业教材与学习物资，与西部计划志愿者共同筑牢南疆思政育人阵地。",
    facts: "2026年3月30日报道，教育部首批援南疆辅导员与西部计划志愿者实践记录。",
    links: [{ label: "北理学工部 · 援疆辅导员报道", url: "https://xgb.bit.edu.cn/xgdt/rdxw/07c4d8d822c04ce8b2930b1518711e2c.htm" }]
  },
  {
    tag: "雪域家访", title: "西藏调研 · 旦增达瓦家访",
    desc: "校领导赴西藏调研期间，专程前往求是书院本科生旦增达瓦家中家访，把学校的关怀送到雪域家庭。",
    detail: "2026年8月，北理工校领导带队赴西藏自治区开展校地合作调研期间，专程前往求是书院本科生旦增达瓦家中进行实地家访，详细了解同学的成长环境与家庭需求，把来自北京校园的温暖关怀直接送到雪域高原的家庭之中。",
    facts: "2026年8月10日北理新闻网报道，深化校地联动与少数民族学生关怀。",
    links: [{ label: "北理新闻网 · 西藏调研家访", url: "https://www.bit.edu.cn/xww/zhxw/yljs/124b0fed3d2d40d0b35a70925736aa40.htm" }]
  },
  {
    tag: "美育共鸣", title: "民族管弦乐新年音乐会",
    desc: "2026新年民族管弦乐音乐会在校园奏响，以中华传统民族器乐凝聚全校各族师生的文化认同。",
    detail: "2026年1月，北京理工大学举办新年民族管弦乐音乐会，通过二胡、琵琶、古筝、笛箫等传统民族器乐的合奏共鸣，为全校各族师生献上一场高水准的中华优秀传统文化盛宴，以美育浸润心灵、增进文化认同。",
    facts: "2026年1月9日北理新闻网报道。",
    links: [{ label: "北理新闻网 · 新年民族管弦乐音乐会", url: "https://www.bit.edu.cn/xww/zhxw/dxwh/6827be6cac964b36936558e4a637436c.htm" }]
  }
];

let currentDetailItem = regions[0];

function renderRegionDetail(reg) {
  currentDetailItem = reg;
  document.getElementById('seed-detail').innerHTML = `
    <div class="region-proof-wrap">
      <img src="./assets/region-${reg.id}.jpg" alt="${reg.name}" />
      <span class="region-proof-tag">${reg.proof}</span>
    </div>
    <h4>${reg.title}</h4>
    <p>${reg.desc}</p>
  `;
}

function toggleCaseModal(show) {
  document.getElementById('case-modal').classList.toggle('open', show);
}

function openCaseModal(item) {
  if (!item) return;
  document.getElementById('case-modal-badge').textContent = item.tag || item.sub || "实践案例";
  document.getElementById('case-modal-title').textContent = item.title;
  document.getElementById('case-modal-desc').textContent = item.detail || item.desc;

  const imgWrap = document.getElementById('case-modal-img-wrap');
  const imgEl = document.getElementById('case-modal-img');
  if (typeof item.id === 'number') {
    imgEl.src = `./assets/region-${item.id}.jpg`;
    imgEl.alt = item.title;
    imgWrap.style.display = 'block';
  } else {
    imgWrap.style.display = 'none';
  }

  const linksEl = document.getElementById('case-modal-links');
  linksEl.innerHTML = (item.links || []).map(l => `
    <a class="case-link-btn" href="${l.url}" target="_blank" rel="noopener noreferrer">
      ↗ ${l.label}
    </a>
  `).join('');

  toggleCaseModal(true);
}

function openCurrentRegionDetail() {
  openCaseModal(currentDetailItem);
}

const allWallCases = [
  ...regions.map(r => ({ ...r, tag: r.sub })),
  ...extraCases
];

function buildMarqueeHTML(list) {
  const cards = list.map((item, idx) => `
    <button class="marquee-item" data-wall-idx="${idx}">
      <span class="marquee-item-tag">${item.tag}</span>
      <h5>${item.title}</h5>
      <p>${item.desc}</p>
    </button>
  `).join('');
  return cards + cards;
}

const track1 = document.getElementById('marquee-track-1');
const track2 = document.getElementById('marquee-track-2');
if (track1 && track2) {
  const half = Math.ceil(allWallCases.length / 2);
  const row1 = allWallCases.slice(0, half);
  const row2 = allWallCases.slice(half);
  track1.innerHTML = buildMarqueeHTML(row1);
  track2.innerHTML = buildMarqueeHTML(row2);

  track1.querySelectorAll('.marquee-item').forEach(btn => {
    btn.addEventListener('click', () => openCaseModal(row1[Number(btn.dataset.wallIdx)]));
  });
  track2.querySelectorAll('.marquee-item').forEach(btn => {
    btn.addEventListener('click', () => openCaseModal(row2[Number(btn.dataset.wallIdx)]));
  });
}

function resizeUnityCanvas() {
  const rect = uCanvas.parentElement.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  uSize = Math.min(rect.width, 580);
  uCanvas.width = uSize * dpr;
  uCanvas.height = uSize * dpr;
  uCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resizeUnityCanvas);
resizeUnityCanvas();

function triggerPulse() {
  pulseEnergy = 1.0;
}

const nodesLayer = document.getElementById('region-nodes-layer');
const medallionCore = document.getElementById('medallion-core');
const mobileRibbon = document.getElementById('mobile-region-ribbon');

function selectRegion(regId) {
  activeRegion = String(regId);
  document.querySelectorAll('#region-tabs .ring-tab').forEach(b => {
    b.classList.toggle('active', b.dataset.region === activeRegion);
  });
  document.querySelectorAll('.region-node-btn').forEach(btn => {
    const id = btn.dataset.id;
    btn.classList.toggle('active', activeRegion !== 'all' && id === activeRegion);
    btn.classList.toggle('dimmed', activeRegion !== 'all' && id !== activeRegion);
  });
  if (mobileRibbon) {
    mobileRibbon.querySelectorAll('.mobile-ribbon-item').forEach(btn => {
      const targetId = activeRegion === 'all' ? '0' : activeRegion;
      btn.classList.toggle('active', btn.dataset.id === targetId);
    });
  }
  if (activeRegion !== 'all') {
    const reg = regions[Number(activeRegion)];
    if (reg) renderRegionDetail(reg);
  } else {
    renderRegionDetail(regions[0]);
  }
}

if (mobileRibbon) {
  mobileRibbon.innerHTML = regions.map((reg, i) => `
    <button class="mobile-ribbon-item ${i === 0 ? 'active' : ''}" data-id="${reg.id}">
      <img src="./assets/region-${reg.id}.jpg" alt="${reg.name}" />
      <span>${reg.name}</span>
    </button>
  `).join('');
  mobileRibbon.querySelectorAll('.mobile-ribbon-item').forEach(btn => {
    btn.addEventListener('click', () => selectRegion(btn.dataset.id));
  });
}

// Build 7 Circular Photo Medallions
nodesLayer.innerHTML = regions.map(reg => {
  const xPct = (50 + Math.cos(reg.angle) * reg.dist * 100).toFixed(2);
  const yPct = (50 + Math.sin(reg.angle) * reg.dist * 100).toFixed(2);
  return `
    <button class="region-node-btn" data-id="${reg.id}" style="left: ${xPct}%; top: ${yPct}%;">
      <div class="region-node-avatar">
        <img src="./assets/region-${reg.id}.jpg" alt="${reg.name}" />
      </div>
      <span class="region-node-pill">${reg.name}</span>
    </button>
  `;
}).join('');

document.querySelectorAll('.region-node-btn').forEach(btn => {
  const reg = regions[Number(btn.dataset.id)];
  btn.addEventListener('mouseenter', () => {
    hoveredCluster = reg;
    renderRegionDetail(reg);
  });
  btn.addEventListener('mouseleave', () => {
    hoveredCluster = null;
  });
  btn.addEventListener('click', () => {
    selectRegion(reg.id);
    triggerPulse();
  });
});

document.querySelectorAll('#region-tabs .ring-tab').forEach(btn => {
  btn.addEventListener('click', () => selectRegion(btn.dataset.region));
});

function getRegionPos(reg) {
  const cx = uSize / 2, cy = uSize / 2;
  const r = uSize * reg.dist;
  return { x: cx + Math.cos(reg.angle) * r, y: cy + Math.sin(reg.angle) * r };
}

function animateUnity() {
  const cx = uSize / 2, cy = uSize / 2;
  uCtx.clearRect(0, 0, uSize, uSize);
  if (pulseEnergy > 0) pulseEnergy = Math.max(0, pulseEnergy - 0.014);
  flowT += 0.009 * (1 + pulseEnergy * 2.6);

  if (medallionCore) {
    const scale = 1 + pulseEnergy * 0.08;
    medallionCore.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(3)})`;
  }

  // Golden silk-thread Bezier curves + luminous traveling sparks
  regions.forEach(reg => {
    const isSelected = activeRegion === 'all' || Number(activeRegion) === reg.id || hoveredCluster === reg;
    const pos = getRegionPos(reg);
    const midX = (pos.x + cx) / 2 + (cy - pos.y) * 0.16;
    const midY = (pos.y + cy) / 2 + (pos.x - cx) * 0.16;

    // Subtle silk thread
    uCtx.beginPath();
    uCtx.moveTo(pos.x, pos.y);
    uCtx.quadraticCurveTo(midX, midY, cx, cy);
    uCtx.strokeStyle = isSelected ? "rgba(240, 213, 148, 0.62)" : "rgba(240, 213, 148, 0.12)";
    uCtx.lineWidth = isSelected ? 1.5 : 0.8;
    uCtx.stroke();

    // Flowing golden light particles along the curve into central Yan'an-Red medallion
    if (isSelected) {
      [0, 0.5].forEach(offset => {
        const t = (flowT + reg.id * 0.17 + offset) % 1;
        const it = 1 - t;
        const px = it * it * pos.x + 2 * it * t * midX + t * t * cx;
        const py = it * it * pos.y + 2 * it * t * midY + t * t * cy;
        uCtx.beginPath();
        uCtx.arc(px, py, 2.8 + pulseEnergy * 1.8, 0, Math.PI * 2);
        uCtx.fillStyle = "#FFF7E6";
        uCtx.shadowBlur = 14;
        uCtx.shadowColor = "#F0D594";
        uCtx.fill();
        uCtx.shadowBlur = 0;
      });
    }
  });

  requestAnimationFrame(animateUnity);
}
animateUnity();

// ==========================================
// 5. Chapter 3: 3D Tilt + Spotlight Bento Cards
// ==========================================
document.querySelectorAll('.tilt-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * 100;
    const py = ((e.clientY - r.top) / r.height) * 100;
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -9;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 9;
    card.style.setProperty('--mx', `${px.toFixed(1)}%`);
    card.style.setProperty('--my', `${py.toFixed(1)}%`);
    card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px) scale(1.015)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(900px) rotateX(0) rotateY(0) translateY(0) scale(1)';
  });
});

// Animated Number Counters in Chapter 3
const countObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    const target = Number(el.dataset.target);
    const start = performance.now();
    const dur = 1100;
    function tick(now) {
      const t = Math.min(1, (now - start) / dur);
      const ease = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * ease);
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    }
    requestAnimationFrame(tick);
  });
}, { threshold: 0.4 });

document.querySelectorAll('.count-num').forEach(el => countObserver.observe(el));

// ==========================================
// 6. Chapter 4: Bespoke 3-Theme Postcard
// ==========================================
const pCanvas = document.getElementById('postcard-canvas');
const pCtx = pCanvas.getContext('2d');
const inputName = document.getElementById('input-name');
const inputRegion = document.getElementById('input-region');
const inputMotto = document.getElementById('input-motto');
let cardTheme = 'lacquer';

const cardLacquerImg = new Image();
cardLacquerImg.src = './assets/card-lacquer.png';
cardLacquerImg.onload = () => { if (cardTheme === 'lacquer') drawPostcard(); };

const cardXuanImg = new Image();
cardXuanImg.src = './assets/card-xuan.png';
cardXuanImg.onload = () => { if (cardTheme === 'xuan') drawPostcard(); };

const cardEmeraldImg = new Image();
cardEmeraldImg.src = './assets/card-emerald.png';
cardEmeraldImg.onload = () => { if (cardTheme === 'emerald') drawPostcard(); };

document.querySelectorAll('.theme-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('.theme-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    cardTheme = pill.dataset.theme;
    drawPostcard();
  });
});

function drawSealStamp(cx, cy, bg, border, fg) {
  pCtx.save();
  pCtx.fillStyle = bg;
  pCtx.fillRect(cx - 22, cy - 22, 44, 44);
  pCtx.strokeStyle = border;
  pCtx.lineWidth = 1.4;
  pCtx.strokeRect(cx - 22, cy - 22, 44, 44);
  pCtx.fillStyle = fg;
  pCtx.font = "bold 15px 'Noto Serif SC', serif";
  pCtx.textAlign = "center";
  pCtx.textBaseline = "middle";
  pCtx.fillText("同心", cx, cy);
  pCtx.restore();
}

// Theme 1: 朱砂描金 · 宝塔星火大漆版 (精准避让上方圆形宝塔)
function drawLacquerCard(w, h, name, region, motto) {
  const cx = w / 2;
  if (cardLacquerImg.complete && cardLacquerImg.naturalWidth > 0) {
    pCtx.drawImage(cardLacquerImg, 0, 0, w, h);
  } else {
    pCtx.fillStyle = "#1D0C0A";
    pCtx.fillRect(0, 0, w, h);
  }

  pCtx.textAlign = "center";
  pCtx.fillStyle = "#F0D594";
  pCtx.font = "13px 'Noto Sans SC', sans-serif";
  pCtx.fillText("一 脉 延 安 红  ·  千 籽 同 心 圆", cx, 56);

  // Subtle dark-lacquer scrim to keep typography crisp against gold ring edge
  const scrim = pCtx.createLinearGradient(0, 395, 0, 505);
  scrim.addColorStop(0, "rgba(25, 10, 9, 0)");
  scrim.addColorStop(0.35, "rgba(25, 10, 9, 0.72)");
  scrim.addColorStop(1, "rgba(25, 10, 9, 0)");
  pCtx.fillStyle = scrim;
  pCtx.fillRect(40, 395, w - 80, 110);

  pCtx.fillStyle = "#FFF7E6";
  pCtx.font = "bold 27px 'Noto Serif SC', serif";
  pCtx.fillText("延安星火 · 同心共筑", cx, 438);
  pCtx.fillStyle = "#F0D594";
  pCtx.font = "15px 'Noto Serif SC', serif";
  pCtx.fillText(region, cx, 474);

  pCtx.beginPath();
  pCtx.moveTo(140, 498);
  pCtx.lineTo(w - 140, 498);
  pCtx.strokeStyle = "rgba(240, 213, 148, 0.35)";
  pCtx.stroke();

  pCtx.fillStyle = "#FFF7E6";
  pCtx.font = "bold 20px 'Noto Serif SC', serif";
  pCtx.fillText(`“${motto}”`, cx, 536);

  pCtx.fillStyle = "rgba(240, 213, 148, 0.78)";
  pCtx.font = "13px 'Noto Sans SC', sans-serif";
  pCtx.fillText("数字纪念签 · 共绘人", cx, 592);
  pCtx.fillStyle = "#FFF7E6";
  pCtx.font = "bold 28px 'Noto Serif SC', serif";
  pCtx.fillText(name, cx, 630);

  drawSealStamp(cx, 690, "#9B1B18", "#F0D594", "#FFF7E6");
}

// Theme 2: 宣纸墨韵 · 非对称立轴版画版 (避让右上红石榴与左下水墨宝塔)
function drawXuanCard(w, h, name, region, motto) {
  if (cardXuanImg.complete && cardXuanImg.naturalWidth > 0) {
    pCtx.drawImage(cardXuanImg, 0, 0, w, h);
  } else {
    pCtx.fillStyle = "#FBF6EC";
    pCtx.fillRect(0, 0, w, h);
  }

  pCtx.strokeStyle = "rgba(34, 23, 21, 0.25)";
  pCtx.lineWidth = 1.5;
  pCtx.strokeRect(24, 24, w - 48, h - 48);

  // Left-top vertical calligraphy strip (clean rice paper area)
  pCtx.fillStyle = "#9B1B18";
  pCtx.fillRect(52, 54, 42, 230);
  pCtx.fillStyle = "#FFF7E6";
  pCtx.font = "bold 21px 'Noto Serif SC', serif";
  pCtx.textAlign = "center";
  ["一", "脉", "延", "安", "红"].forEach((ch, idx) => {
    pCtx.fillText(ch, 73, 92 + idx * 41);
  });

  // Middle band: Region & Motto (clear of upper-right branch & lower-left pagoda)
  pCtx.textAlign = "left";
  pCtx.fillStyle = "#9B1B18";
  pCtx.font = "bold 15px 'Noto Serif SC', serif";
  pCtx.fillText(region, 54, 348);

  pCtx.fillStyle = "#221715";
  pCtx.font = "bold 23px 'Noto Serif SC', serif";
  pCtx.fillText(`“${motto}”`, 54, 398);

  pCtx.beginPath();
  pCtx.moveTo(54, 434);
  pCtx.lineTo(w - 54, 434);
  pCtx.strokeStyle = "rgba(155, 27, 24, 0.3)";
  pCtx.stroke();

  // Lower-right signer block (clean space opposite the lower-left pagoda)
  pCtx.textAlign = "right";
  pCtx.fillStyle = "#68554E";
  pCtx.font = "13px 'Noto Sans SC', sans-serif";
  pCtx.fillText("题款共绘人", w - 54, 525);
  pCtx.fillStyle = "#221715";
  pCtx.font = "bold 32px 'Noto Serif SC', serif";
  pCtx.fillText(name, w - 54, 572);

  pCtx.fillStyle = "#68554E";
  pCtx.font = "12px 'Noto Sans SC', sans-serif";
  pCtx.fillText("1940—2026 · 延安精神薪火相传", w - 118, 682);

  drawSealStamp(w - 76, 678, "#9B1B18", "#9B1B18", "#FFF7E6");
}

// Theme 3: 松烟青绿 · 千里山河同心版 (避让上方金星与七道丝路金线)
function drawEmeraldCard(w, h, name, region, motto) {
  const cx = w / 2;
  if (cardEmeraldImg.complete && cardEmeraldImg.naturalWidth > 0) {
    pCtx.drawImage(cardEmeraldImg, 0, 0, w, h);
  } else {
    pCtx.fillStyle = "#0A1816";
    pCtx.fillRect(0, 0, w, h);
  }

  const scrim = pCtx.createLinearGradient(0, h * 0.52, 0, h);
  scrim.addColorStop(0, "rgba(10, 24, 22, 0)");
  scrim.addColorStop(0.45, "rgba(10, 24, 22, 0.72)");
  scrim.addColorStop(1, "rgba(8, 18, 16, 0.94)");
  pCtx.fillStyle = scrim;
  pCtx.fillRect(0, h * 0.52, w, h * 0.48);

  pCtx.strokeStyle = "#E5C687";
  pCtx.lineWidth = 1.6;
  pCtx.strokeRect(22, 22, w - 44, h - 44);

  pCtx.textAlign = "center";
  pCtx.fillStyle = "#E5C687";
  pCtx.font = "13px 'Noto Sans SC', sans-serif";
  pCtx.fillText("山 河 同 心  ·  千 籽 共 筑", cx, 56);

  pCtx.fillStyle = "#F4F7F4";
  pCtx.font = "bold 20px 'Noto Serif SC', serif";
  pCtx.fillText(region, cx, 474);

  pCtx.fillStyle = "#F4F7F4";
  pCtx.font = "bold 20px 'Noto Serif SC', serif";
  pCtx.fillText(`“${motto}”`, cx, 518);

  pCtx.fillStyle = "#E5C687";
  pCtx.font = "13px 'Noto Sans SC', sans-serif";
  pCtx.fillText("同心同行者", cx, 582);
  pCtx.fillStyle = "#FFF7E6";
  pCtx.font = "bold 28px 'Noto Serif SC', serif";
  pCtx.fillText(name, cx, 622);

  drawSealStamp(cx, 686, "#9B1B18", "#E5C687", "#FFF7E6");
}

function drawPostcard() {
  const w = pCanvas.width, h = pCanvas.height;
  const name = inputName.value.trim() || "延安薪火传人";
  const region = inputRegion.value;
  const motto = inputMotto.value;

  pCtx.clearRect(0, 0, w, h);
  if (cardTheme === 'lacquer') drawLacquerCard(w, h, name, region, motto);
  else if (cardTheme === 'xuan') drawXuanCard(w, h, name, region, motto);
  else drawEmeraldCard(w, h, name, region, motto);
}

[inputName, inputRegion, inputMotto].forEach(el => {
  el.addEventListener('input', drawPostcard);
  el.addEventListener('change', drawPostcard);
});
drawPostcard();

function renderUntaintedExportCanvas() {
  const ec = document.createElement('canvas');
  ec.width = 1080;
  ec.height = 1520;
  const ctx = ec.getContext('2d');
  ctx.scale(2, 2);

  const w = 540, h = 760, cx = w / 2;
  const name = inputName.value.trim() || "延安薪火传人";
  const region = inputRegion.value;
  const motto = inputMotto.value;

  const palette = {
    lacquer: { bg1: "#1D0C0A", bg2: "#591311", bg3: "#140807", accent: "#F0D594", text: "#FFF7E6" },
    xuan:    { bg1: "#FBF6EC", bg2: "#EFE4D0", bg3: "#E7D7BA", accent: "#9B1B18", text: "#221715" },
    emerald: { bg1: "#0A1816", bg2: "#153832", bg3: "#081210", accent: "#E5C687", text: "#F4F7F4" }
  }[cardTheme];

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, palette.bg1);
  grad.addColorStop(0.52, palette.bg2);
  grad.addColorStop(1, palette.bg3);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, w - 44, h - 44);
  ctx.lineWidth = 0.8;
  ctx.strokeRect(30, 30, w - 60, h - 60);

  // Vector Pagoda & Concentric Astrolabe
  [140, 112, 82].forEach((r, i) => {
    ctx.beginPath();
    ctx.arc(cx, 235, r, 0, Math.PI * 2);
    ctx.strokeStyle = palette.accent;
    ctx.globalAlpha = 0.28 + i * 0.22;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  });
  ctx.globalAlpha = 1;

  ctx.fillStyle = palette.accent;
  ctx.beginPath(); ctx.moveTo(cx, 155); ctx.lineTo(cx + 8, 175); ctx.lineTo(cx - 8, 175); ctx.closePath(); ctx.fill();
  ctx.fillRect(cx - 11, 179, 22, 9);
  ctx.fillRect(cx - 15, 192, 30, 11);
  ctx.fillRect(cx - 19, 207, 38, 12);
  ctx.fillRect(cx - 23, 223, 46, 12);
  ctx.fillRect(cx - 10, 239, 20, 24);

  ctx.textAlign = "center";
  ctx.fillStyle = palette.accent;
  ctx.font = "13px 'Noto Sans SC', sans-serif";
  ctx.fillText("一 脉 延 安 红  ·  千 籽 同 心 圆", cx, 62);

  ctx.fillStyle = palette.text;
  ctx.font = "bold 27px 'Noto Serif SC', serif";
  ctx.fillText("延安星火 · 同心共筑", cx, 438);
  ctx.fillStyle = palette.accent;
  ctx.font = "15px 'Noto Serif SC', serif";
  ctx.fillText(region, cx, 474);

  ctx.fillStyle = palette.text;
  ctx.font = "bold 20px 'Noto Serif SC', serif";
  ctx.fillText(`“${motto}”`, cx, 536);

  ctx.fillStyle = palette.accent;
  ctx.font = "13px 'Noto Sans SC', sans-serif";
  ctx.fillText("数字纪念签 · 共绘人", cx, 592);
  ctx.fillStyle = palette.text;
  ctx.font = "bold 28px 'Noto Serif SC', serif";
  ctx.fillText(name, cx, 630);

  ctx.fillStyle = "#9B1B18";
  ctx.fillRect(cx - 22, 668, 44, 44);
  ctx.strokeStyle = palette.accent;
  ctx.strokeRect(cx - 22, 668, 44, 44);
  ctx.fillStyle = "#FFF7E6";
  ctx.font = "bold 15px 'Noto Serif SC', serif";
  ctx.textBaseline = "middle";
  ctx.fillText("同心", cx, 690);

  return ec;
}

function downloadCard() {
  const filename = `一脉延安红_千籽同心卡_${inputName.value.trim() || '纪念'}.png`;
  let dataUrl = '';
  try {
    dataUrl = pCanvas.toDataURL('image/png');
  } catch (err) {
    // Fallback when opened via file:// where local images taint canvas
    dataUrl = renderUntaintedExportCanvas().toDataURL('image/png');
  }
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function toggleModal(show) {
  document.getElementById('ai-modal').classList.toggle('open', show);
}

// ==========================================
// 7. Ambient BGM (<audio> Auto-Play + Gesture Unlock)
// ==========================================
let bgmPlaying = false;
let userMutedBGM = false;

function startBGM() {
  const btn = document.getElementById('btn-bgm');
  const audio = document.getElementById('bgm-audio');
  if (!audio || !btn || userMutedBGM) return Promise.resolve(false);

  audio.volume = 0.85;
  return audio.play().then(() => {
    bgmPlaying = true;
    btn.classList.add('playing');
    btn.textContent = '♪ 雅乐：开';
    const hint = document.getElementById('audio-unlock-hint');
    if (hint) hint.classList.add('hidden');
    return true;
  }).catch(() => false);
}

function toggleBGM() {
  const btn = document.getElementById('btn-bgm');
  const audio = document.getElementById('bgm-audio');
  if (!audio) return;

  if (audio.paused) {
    userMutedBGM = false;
    startBGM();
  } else {
    userMutedBGM = true;
    audio.pause();
    bgmPlaying = false;
    btn.classList.remove('playing');
    btn.textContent = '♪ 雅乐：关';
  }
}

function tryAutoStartBGM() {
  startBGM().then(ok => {
    if (ok) return;
    const btn = document.getElementById('btn-bgm');
    if (btn && !userMutedBGM) btn.textContent = '♪ 雅乐：待唤醒';
    const unlock = (e) => {
      if (e.target && e.target.closest && e.target.closest('#btn-bgm')) return;
      if (bgmPlaying || userMutedBGM) return;
      startBGM().then(started => {
        if (started) {
          ['mousedown', 'pointerdown', 'touchstart', 'keydown', 'click'].forEach(evt => {
            window.removeEventListener(evt, unlock, true);
          });
        }
      });
    };
    ['mousedown', 'pointerdown', 'touchstart', 'keydown', 'click'].forEach(evt => {
      window.addEventListener(evt, unlock, { capture: true, passive: true });
    });
  });
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', tryAutoStartBGM);
} else {
  tryAutoStartBGM();
}

// ==========================================
// 8. Voice Echoes Gallery (Click-to-Play + BGM Ducking)
// ==========================================
const voiceAudio = new Audio();
let activeVoiceCard = null;

function restoreBGMVolume() {
  const bgm = document.getElementById('bgm-audio');
  if (bgm && !bgm.paused) bgm.volume = 0.85;
}

function stopActiveVoice() {
  voiceAudio.pause();
  voiceAudio.currentTime = 0;
  if (activeVoiceCard) {
    activeVoiceCard.classList.remove('is-playing');
    const pill = activeVoiceCard.querySelector('.voice-play-pill');
    if (pill) pill.textContent = '▶ 点击聆听';
    activeVoiceCard = null;
  }
  restoreBGMVolume();
}

document.querySelectorAll('.voice-card').forEach(card => {
  card.addEventListener('click', () => {
    const src = card.dataset.src;
    if (!src) return;

    if (activeVoiceCard === card && !voiceAudio.paused) {
      stopActiveVoice();
      return;
    }

    stopActiveVoice();
    activeVoiceCard = card;
    card.classList.add('is-playing');
    const pill = card.querySelector('.voice-play-pill');
    if (pill) pill.textContent = '❚❚ 正在朗读';

    const bgm = document.getElementById('bgm-audio');
    if (bgm && !bgm.paused) bgm.volume = 0.16;

    voiceAudio.src = src;
    voiceAudio.volume = 1.0;
    voiceAudio.play().catch(() => stopActiveVoice());
  });
});

voiceAudio.addEventListener('ended', stopActiveVoice);
