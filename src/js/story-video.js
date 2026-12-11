// قسم الفيديو التفاعلي
export function initStoryVideo() {
  const video    = document.getElementById('sv-video');
  const overlay  = document.getElementById('sv-overlay');
  const playBtn  = document.getElementById('sv-play-btn');
  const controls = document.getElementById('sv-controls');
  const toggle   = document.getElementById('sv-toggle');
  const muteBtn  = document.getElementById('sv-mute');
  const fsBtn    = document.getElementById('sv-fullscreen');
  const fill     = document.getElementById('sv-progress-fill');
  const thumb    = document.getElementById('sv-progress-thumb');
  const progress = document.getElementById('sv-progress');
  const wrap     = document.getElementById('sv-video-wrap');
  const cards    = document.querySelectorAll('.sv-card');

  if (!video) return;

  // ===== تشغيل أول مرة =====
  playBtn?.addEventListener('click', () => {
    video.muted = false;
    video.play().then(() => {
      overlay?.classList.add('sv-hidden');
      if (controls) controls.hidden = false;
      wrap?.classList.add('sv-playing');
    }).catch(() => {
      // إن رُفض الصوت — شغّل بكتم
      video.muted = true;
      video.play().then(() => {
        overlay?.classList.add('sv-hidden');
        if (controls) controls.hidden = false;
        wrap?.classList.add('sv-playing');
        if (muteBtn) muteBtn.textContent = '🔇';
      });
    });
  });

  // ===== إيقاف/تشغيل =====
  toggle?.addEventListener('click', () => {
    if (video.paused) {
      video.play();
      toggle.textContent = '⏸';
    } else {
      video.pause();
      toggle.textContent = '▶';
    }
  });

  // ===== كتم =====
  muteBtn?.addEventListener('click', () => {
    video.muted = !video.muted;
    muteBtn.textContent = video.muted ? '🔇' : '🔊';
  });

  // ===== ملء الشاشة =====
  fsBtn?.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      wrap.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  });

  // ===== شريط التقدم =====
  video.addEventListener('timeupdate', () => {
    if (!video.duration) return;
    const pct = (video.currentTime / video.duration) * 100;
    if (fill)  fill.style.width = pct + '%';
    if (thumb) thumb.style.left = pct + '%';

    // تحديث البطاقة النشطة
    activateCard(video.currentTime);
  });

  progress?.addEventListener('click', e => {
    const r = progress.getBoundingClientRect();
    const pct = (e.clientX - r.left) / r.width;
    video.currentTime = pct * video.duration;
  });

  // drag على شريط التقدم
  let dragging = false;
  progress?.addEventListener('pointerdown', e => {
    dragging = true;
    progress.setPointerCapture(e.pointerId);
  });
  progress?.addEventListener('pointermove', e => {
    if (!dragging) return;
    const r = progress.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    video.currentTime = pct * video.duration;
  });
  progress?.addEventListener('pointerup', () => { dragging = false; });

  // ===== بطاقات المنتج — تنشيط بالوقت =====
  const cardTimes = Array.from(cards).map(c => Number(c.dataset.time || 0));

  function activateCard(t) {
    let activeIdx = 0;
    for (let i = cardTimes.length - 1; i >= 0; i--) {
      if (t >= cardTimes[i]) { activeIdx = i; break; }
    }
    cards.forEach((c, i) => c.classList.toggle('sv-card--active', i === activeIdx));
  }

  // النقر على بطاقة يقفز لوقتها
  cards.forEach((c, i) => {
    c.addEventListener('click', () => {
      if (video.paused && i === 0) {
        // شغّل من البداية
        playBtn?.click();
      }
      if (!video.paused || video.readyState >= 2) {
        video.currentTime = cardTimes[i];
        if (video.paused) video.play();
      }
    });
  });

  // ===== Intersection Observer: شغّل عند الظهور (muted) =====
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && video.paused && overlay?.classList.contains('sv-hidden')) {
      video.play().catch(() => {});
    } else if (!entry.isIntersecting) {
      video.pause();
    }
  }, { threshold: 0.4 }).observe(wrap || video);

  // ===== Keyboard shortcuts =====
  document.addEventListener('keydown', e => {
    if (!wrap?.contains(document.activeElement) && document.activeElement !== document.body) return;
    if (e.key === ' ') { e.preventDefault(); toggle?.click(); }
    if (e.key === 'ArrowRight') { video.currentTime = Math.min(video.duration, video.currentTime + 5); }
    if (e.key === 'ArrowLeft')  { video.currentTime = Math.max(0, video.currentTime - 5); }
    if (e.key === 'm') { muteBtn?.click(); }
  });
}
