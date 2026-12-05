/**
 * شركة حجاج عبدالرحمن الضويحي للمحاماة والاستشارات القانونية
 * محرك شاشة الاستقبال المتطورة (Reception Display Screen Engine)
 * الصوت الرسمي المعتمد للشاشة
 */

import { startInterruptions } from './interruptions.js';

document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Selectors ---
  const clockDisplay = document.getElementById('clockDisplay');
  const hijriDateDisplay = document.getElementById('hijriDateDisplay');
  const gregorianDateDisplay = document.getElementById('gregorianDateDisplay');
  
  const svcButtons = document.querySelectorAll('.svc-btn');
  const slideCategoryLabel = document.getElementById('slideCategoryLabel');
  const slideTopicTitle = document.getElementById('slideTopicTitle');
  const slideBulletsList = document.getElementById('slideBulletsList');
  const carouselDotsContainer = document.getElementById('carouselDots');
  const tickerScrollTrack = document.getElementById('tickerScrollTrack');

  // Voice Selectors
  const voiceToggleBtn = document.getElementById('voiceToggleBtn');
  const voiceIcon = document.querySelector('#voiceIcon use');
  const voiceText = document.getElementById('voiceText');

  // --- Audio State ---
  let isVoiceEnabled = true;
  let receptionAudio = new Audio('assets/audio/reception-welcome.wav');
  let userInteracted = false;
  let audioReplayTimer = null;
  let interrupted = false;

  // Audio Event Listeners
  receptionAudio.onplay = () => {
    if (voiceToggleBtn) voiceToggleBtn.classList.add('speaking');
  };
  receptionAudio.onpause = () => {
    if (voiceToggleBtn) voiceToggleBtn.classList.remove('speaking');
  };
  receptionAudio.onended = () => {
    if (voiceToggleBtn) voiceToggleBtn.classList.remove('speaking');
    // Replay the reception announcement every 2.5 minutes in the lounge
    if (audioReplayTimer) clearTimeout(audioReplayTimer);
    audioReplayTimer = setTimeout(() => {
      if (isVoiceEnabled) {
        playWelcomeAudio();
      }
    }, 150000);
  };

  function playWelcomeAudio() {
    if (!isVoiceEnabled || interrupted) return;
    try {
      receptionAudio.currentTime = 0;
      const playPromise = receptionAudio.play();
      if (playPromise !== undefined) {
        playPromise.catch(err => {
          console.log("Audio autoplay waiting for user interaction.");
        });
      }
    } catch (e) {
      console.warn("Audio play error:", e);
    }
  }

  function stopWelcomeAudio() {
    try {
      receptionAudio.pause();
      receptionAudio.currentTime = 0;
    } catch(e) {}
    if (voiceToggleBtn) voiceToggleBtn.classList.remove('speaking');
    if (audioReplayTimer) clearTimeout(audioReplayTimer);
  }

  // Voice Toggle Button Handler
  if (voiceToggleBtn) {
    voiceToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      userInteracted = true;
      isVoiceEnabled = !isVoiceEnabled;
      voiceToggleBtn.setAttribute('aria-pressed', String(isVoiceEnabled));

      if (isVoiceEnabled) {
        voiceToggleBtn.classList.remove('muted');
        voiceToggleBtn.classList.add('active');
        voiceIcon.setAttribute('href', 'assets/icons/display.svg#sound');
        if (voiceText) voiceText.textContent = 'الصوت الرسمي: مفعّل';
        playWelcomeAudio();
      } else {
        voiceToggleBtn.classList.add('muted');
        voiceToggleBtn.classList.remove('active');
        voiceIcon.setAttribute('href', 'assets/icons/display.svg#mute');
        if (voiceText) voiceText.textContent = 'الصوت: صامت';
        stopWelcomeAudio();
      }
    });
  }

  // Unlock audio automatically on the first user interaction
  document.addEventListener('click', () => {
    if (!userInteracted) {
      userInteracted = true;
      if (isVoiceEnabled) {
        playWelcomeAudio();
      }
    }
  }, { once: true });

  // --- 8 Legal Services Slides Data ---
  const showcaseSlides = [
    {
      category: "مجالات التخصص",
      topic: "تغطية قانونية شاملة",
      bullets: [
        { title: "التمثيل القضائي والمرافعة:", desc: "الترافع والدفاع أمام المحاكم التجارية والعمالية والعامة والإدارية والاستئناف." },
        { title: "خدمات التوثيق والإفراغ العقاري:", desc: "إصدار الوكالات وتوثيق عقود الشركات والإفراغات فورياً بشكل مرخص." },
        { title: "تحصيل الديون والائتمان:", desc: "متابعة المطالبات المالية والتنفيذ القضائي لتحصيل مستحقات الشركات والأفراد بحزم." },
        { title: "صياغة ومراجعة العقود:", desc: "كتابة وتدقيق عقود الشركات والعقود المدنية والتجارية والعمالية وسد الثغرات القانونية." }
      ]
    },
    {
      category: "خدمات الشركات والامتياز التجاري",
      topic: "تأسيس الشركات وحوكمتها",
      bullets: [
        { title: "تأسيس الكيانات التجارية:", desc: "تحويل المؤسسات إلى شركات وتعديل عقود التأسيس واستخراج التراخيص الاستثمارية." },
        { title: "لوائح الحوكمة والامتثال:", desc: "صياغة لوائح العمل الداخلية وسياسات الحوكمة لحماية مجالس الإدارة والمساهمين." },
        { title: "عقود الامتياز التجاري (الفرنشايز):", desc: "تسجيل وصياغة اتفاقيات الامتياز وفق نظام الامتياز التجاري السعودي." },
        { title: "الاندماج والاستحواذ:", desc: "إجراء الفحص النافي للجهالة القانوني وإتمام صفقات الاستحواذ وحماية المصالح." }
      ]
    },
    {
      category: "العقود والاتفاقيات",
      topic: "صياغة ومراجعة العقود",
      bullets: [
        { title: "عقود المقاولات والتوريد:", desc: "صياغة عقود المقاولات والمشاريع الكبرى وفق نماذج فيديك والمعايير المعتمدة." },
        { title: "اتفاقيات الشراكة والتحالفات:", desc: "تأطير التزامات الشركاء وحصص الأرباح وآليات التخارج وفض النزاعات باحترافية." },
        { title: "عقود العمل وكبار التنفيذيين:", desc: "صياغة بنود عدم المنافسة وسرية المعلومات ومكافآت الأداء وفق نظام العمل." },
        { title: "المراجعة الوقائية وسد الثغرات:", desc: "فحص العقود القائمة لتفادي الالتزامات المفاجئة والمخاطر المالية المحتملة." }
      ]
    },
    {
      category: "التقاضي والتمثيل القضائي",
      topic: "التقاضي وتمثيل العملاء",
      bullets: [
        { title: "المحاكم التجارية والعمالية:", desc: "تمثيل الشركات والأفراد في النزاعات العقدية والمطالبات المالية والعمالية." },
        { title: "ديوان المظالم واللجان شبه القضائية:", desc: "مباشرة الدعاوى الإدارية والضريبية والتمويلية والمصرفية باقتدار." },
        { title: "محاكم الاستئناف والمحكمة العليا:", desc: "إعداد اللوائح الاعتراضية ولوائح النقض بصياغة محكمة وأسانيد شرعية رصينة." },
        { title: "محاكم التنفيذ:", desc: "تنفيذ الأحكام القضائية والسندات التنفيذية وحجز الأموال والأصول جبراً." }
      ]
    },
    {
      category: "الحلول القانونية الوقائية",
      topic: "الاستشارات المستمرة",
      bullets: [
        { title: "عقود الإشراف القانوني السنوي:", desc: "توفير مستشار قانوني مخصص لشركتك لمتابعة كافة المعاملات والقرارات يومياً." },
        { title: "الدراسات والآراء المكتوبة:", desc: "إصدار مذكرات قانونية وشرعية متعمقة تساند متخذي القرار في الصفقات الكبرى." },
        { title: "إدارة المخاطر والامتثال التنظيمي:", desc: "تحديث سياسات المنشأة دورياً لمواكبة التعديلات في الأنظمة واللوائح السعودية." },
        { title: "التفاوض والوساطة الودية:", desc: "إدارة جلسات التفاوض مع الخصوم والشركاء للوصول إلى تسويات مرضية دون تقاضٍ." }
      ]
    },
    {
      category: "حماية الأصول المعنوية",
      topic: "الملكية الفكرية",
      bullets: [
        { title: "تسجيل العلامات التجارية:", desc: "حماية الهوية التجارية للمنشأة وتسجيلها محلياً ودولياً ومتابعة الاعتراضات." },
        { title: "براءات الاختراع والنماذج الصناعية:", desc: "صياغة وإيداع طلبات براءات الاختراع وحماية الابتكارات الصناعية والتقنية." },
        { title: "مكافحة التعدي والتقليد:", desc: "ملاحقة مقلدي العلامات التجارية والمصنفات وحجز البضائع والمطالبة بالتعويضات." },
        { title: "عقود التراخيص وحقوق المؤلف:", desc: "تنظيم تراخيص استغلال المصنفات الرقمية والبرمجيات والعلامات التجارية." }
      ]
    },
    {
      category: "التركات والشؤون الأسرية",
      topic: "تصفية التركات وقسمتها",
      bullets: [
        { title: "حصر وتقييم الأصول والشركات:", desc: "حصر شامل لتركات المتوفين من عقارات وشركات وأسهم وتثمينها بعدالة." },
        { title: "القسمة الرضائية والصلح الودي:", desc: "صياغة عقود قسمة رضائية موثقة تضمن رضا جميع الورثة وتحفظ الروابط الأسرية." },
        { title: "القسمة الجبرية أمام القضاء:", desc: "مباشرة دعاوى قسمة التركات المعقدة وتعيين المصفي القضائي وإجراء المزادات." },
        { title: "الأوقاف والوصايا:", desc: "تأسيس الكيانات الوقفية وصياغة صكوك الأوقاف والوصايا وتنظيم نظارتها." }
      ]
    },
    {
      category: "التحصيل والتنفيذ القضائي",
      topic: "تحصيل الديون",
      bullets: [
        { title: "التحصيل الودي السريع:", desc: "التواصل الاحترافي مع المدينين وجدولة المديونيات بموجب سندات تنفيذية رسمية." },
        { title: "التنفيذ الجبري القضائي:", desc: "استصدار أوامر التنفيذ وإيقاف الخدمات والمنع من السفر وحجز الحسابات." },
        { title: "إدارة محافظ المديونيات:", desc: "حلول متكاملة للشركات والبنوك ومؤسسات التمويل لتحصيل الديون المتعثرة." },
        { title: "المتابعة المستمرة وإعادة الأصول:", desc: "فريق ميداني وقضائي متخصص لتتبع أموال المدينين واسترداد المستحقات." }
      ]
    },
    {
      category: "علاقات العمل",
      topic: "القضايا العمالية",
      bullets: [
        { title: "التمثيل في المطالبات العمالية:", desc: "تمثيل الشركات والأفراد في النزاعات العقدية والمطالبات المالية والعمالية." },
        { title: "عقود العمل وكبار التنفيذيين:", desc: "صياغة بنود عدم المنافسة وسرية المعلومات ومكافآت الأداء وفق نظام العمل." }
      ]
    }
  ];

  let currentSlide = 0;
  let autoSlideTimer = null;
  const SLIDE_DURATION = 12000;
  let slideDeadline = 0;
  let remainingSlideTime = SLIDE_DURATION;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  carouselDotsContainer.replaceChildren(...showcaseSlides.map(() => {
    const dot = document.createElement('span');
    dot.className = 'dot';
    return dot;
  }));

  // ==========================================
  // 1. Live Clock & Calendar Update
  // ==========================================
  function updateTimeAndDate() {
    const now = new Date();

    let hours = now.getHours();
    const realAmpm = hours >= 12 ? 'م' : 'ص';
    hours = hours % 12;
    hours = hours ? hours : 12;
    const strHours = String(hours).padStart(2, '0');
    const strMinutes = String(now.getMinutes()).padStart(2, '0');
    const strSeconds = String(now.getSeconds()).padStart(2, '0');

    if (clockDisplay) {
      clockDisplay.textContent = `${strHours}:${strMinutes}:${strSeconds} ${realAmpm}`;
    }

    // Hijri Um Al-Qura Date
    try {
      const hijriFormatter = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
      if (hijriDateDisplay) {
        hijriDateDisplay.textContent = hijriFormatter.format(now);
      }
    } catch (e) {
      if (hijriDateDisplay) hijriDateDisplay.textContent = '19 جمادى الأولى 1448 هـ';
    }

    // Gregorian Date
    try {
      const gregFormatter = new Intl.DateTimeFormat('ar-EG', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
      if (gregorianDateDisplay) {
        gregorianDateDisplay.textContent = gregFormatter.format(now) + ' م';
      }
    } catch (e) {
      if (gregorianDateDisplay) gregorianDateDisplay.textContent = 'الخميس، 29 أكتوبر 2026 م';
    }
  }

  updateTimeAndDate();
  setInterval(updateTimeAndDate, 1000);

  // ==========================================
  // 2. Showcase Slide Switcher
  // ==========================================
  let serviceAnimations = [];

  function renderSlide(index, animate = true) {
    if (index < 0) index = showcaseSlides.length - 1;
    if (index >= showcaseSlides.length) index = 0;
    currentSlide = index;

    const data = showcaseSlides[index];

    // Update active service button
    svcButtons.forEach((btn, i) => {
      const active = i + 1 === index;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    // Update Hero Card details
    if (slideCategoryLabel) slideCategoryLabel.textContent = data.category;
    if (slideTopicTitle) slideTopicTitle.textContent = data.topic;

    if (slideBulletsList) {
      slideBulletsList.innerHTML = data.bullets.map(b => `
        <div class="bullet-item">
          <svg class="legal-icon bullet-check" aria-hidden="true"><use href="assets/icons/display.svg#check"></use></svg>
          <div class="bullet-text">
            <strong>${b.title}</strong> ${b.desc}
          </div>
        </div>
      `).join('');
    }

    // Update Dots
    updateDots(index);

    serviceAnimations.forEach(animation => animation.cancel());
    if (animate && !reduceMotion.matches) {
      serviceAnimations = [slideCategoryLabel, slideTopicTitle, slideBulletsList].map((element, position) =>
        element.animate(
          [{ opacity: 0.25, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 330, delay: position * 35, easing: 'cubic-bezier(.2,.65,.3,1)', fill: 'backwards' }
        ));
    }
  }

  function updateDots(activeIdx) {
    if (!carouselDotsContainer) return;
    const dots = carouselDotsContainer.querySelectorAll('.dot');
    dots.forEach((dot, idx) => {
      dot.className = 'dot';
      if (idx === activeIdx) {
        dot.classList.add('bar-active');
      } else if (idx < activeIdx) {
        dot.classList.add('active');
      }
    });
  }

  function nextSlide() {
    renderSlide((currentSlide + 1) % showcaseSlides.length);
  }

  function startAutoSlide(delay = SLIDE_DURATION) {
    stopAutoSlide();
    slideDeadline = performance.now() + delay;
    autoSlideTimer = setTimeout(() => {
      nextSlide();
      startAutoSlide();
    }, delay);
  }

  function stopAutoSlide() {
    clearTimeout(autoSlideTimer);
  }

  // Bind service buttons on click
  svcButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      renderSlide(idx + 1);
      startAutoSlide();
    });
  });

  // Duplicate ticker text for infinite marquee loop
  if (tickerScrollTrack) {
    const messages = [...tickerScrollTrack.children];
    const group = document.createElement('div');
    group.className = 'ticker-messages';
    group.append(...messages);
    const duplicate = group.cloneNode(true);
    duplicate.setAttribute('aria-hidden', 'true');
    tickerScrollTrack.replaceChildren(group, duplicate);
  }

  // Fullscreen support on key 'F'
  document.addEventListener('keydown', (e) => {
    if (e.key === 'f' || e.key === 'F' || e.code === 'KeyF') {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    } else if (!interrupted && e.key === 'ArrowLeft') {
      nextSlide();
      startAutoSlide();
    } else if (!interrupted && e.key === 'ArrowRight') {
      renderSlide((currentSlide - 1 + showcaseSlides.length) % showcaseSlides.length);
      startAutoSlide();
    }
  });

  // Initial Slide Start
  renderSlide(0, false);
  startAutoSlide();

  startInterruptions({
    website: document.querySelector('.screen-layout'),
    video: document.getElementById('screen-video'),
    onInterrupt() {
      interrupted = true;
      remainingSlideTime = Math.max(0, slideDeadline - performance.now());
      stopAutoSlide();
      stopWelcomeAudio();
    },
    onReturn() {
      interrupted = false;
      startAutoSlide(remainingSlideTime);
      if (isVoiceEnabled && userInteracted) {
        audioReplayTimer = setTimeout(playWelcomeAudio, 150000);
      }
    },
  });
});
