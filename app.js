/* ==========================================================================
   EDISTO ISLAND HERITAGE — Interactive Controls
   1. Reading Text-Size Comfort Toggle
   2. Gentle Scroll Reveals & Hero Parallax
   3. Persistent Background Jazz Player ("Written In The Field") + Fallback
   4. Zoomable Lightbox Viewer + Client-Side Family Photo Upload Slots
   5. Audiobook Listening Studio (Local MP3 Chapters + Natural Voice Read Aloud)
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  /* ------------------------------------------------------------------------
     1. READING TEXT-SIZE COMFORT TOGGLE
     ------------------------------------------------------------------------ */
  const sizeButtons = document.querySelectorAll('.size-btn');
  const savedSize = localStorage.getItem('edisto-text-size');

  function applyTextSize(size) {
    document.body.classList.remove('text-size-normal', 'text-size-large', 'text-size-xlarge');
    document.body.classList.add(`text-size-${size}`);
    sizeButtons.forEach((btn) => {
      const active = btn.dataset.size === size;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    try {
      localStorage.setItem('edisto-text-size', size);
    } catch (_) {
      // Ignore storage restrictions
    }
  }

  if (savedSize && ['normal', 'large', 'xlarge'].includes(savedSize)) {
    applyTextSize(savedSize);
  }

  sizeButtons.forEach((btn) => {
    btn.addEventListener('click', () => applyTextSize(btn.dataset.size));
  });

  /* ------------------------------------------------------------------------
     2. SLOW SUBTLE SCROLL REVEALS & PARALLAX HERO
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  const heroParallax = document.getElementById('hero-parallax');
  if (heroParallax && !prefersReducedMotion) {
    let ticking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(() => {
            const offset = Math.min(window.scrollY * 0.22, 160);
            heroParallax.style.transform = `translate3d(0, ${offset}px, 0)`;
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     3. PERSISTENT BACKGROUND JAZZ PLAYER ("Written In The Field")
     ------------------------------------------------------------------------ */
  const jazzAudio = document.getElementById('jazz-audio');
  const jazzControlsWrap = document.getElementById('jazz-controls-wrap');
  const jazzFallbackWrap = document.getElementById('jazz-fallback-wrap');
  const jazzStatusText = document.getElementById('jazz-status-text');
  const jazzPlayBtn = document.getElementById('jazz-play-btn');
  const jazzPlayIcon = document.getElementById('jazz-play-icon');
  const jazzPlayLabel = document.getElementById('jazz-play-label');
  const jazzLoopBtn = document.getElementById('jazz-loop-btn');
  const jazzProgress = document.getElementById('jazz-progress');
  const jazzCurrentTime = document.getElementById('jazz-current-time');
  const jazzDuration = document.getElementById('jazz-duration');
  const jazzVolumeSlider = document.getElementById('jazz-volume-slider');
  const jazzFileInput = document.getElementById('jazz-file-input');
  const heroPlayJazzBtn = document.getElementById('hero-play-jazz-btn');

  let jazzObjectUrl = null;
  let jazzSourceFailed = false;

  if (jazzAudio) {
    jazzAudio.volume = parseFloat(jazzVolumeSlider.value) || 0.65;

    function showJazzFallback() {
      jazzSourceFailed = true;
      jazzControlsWrap.hidden = true;
      jazzFallbackWrap.hidden = false;
      jazzStatusText.textContent = 'Ready to load local MP3';
    }

    function showJazzControls(statusMsg) {
      jazzSourceFailed = false;
      jazzControlsWrap.hidden = false;
      jazzFallbackWrap.hidden = true;
      jazzStatusText.textContent = statusMsg || 'Background Lowcountry Jazz';
    }

    function updateJazzPlayUI() {
      const playing = !jazzAudio.paused && !jazzAudio.ended;
      jazzPlayIcon.innerHTML = playing ? '&#10074;&#10074;' : '&#9654;';
      jazzPlayLabel.textContent = playing ? 'Pause' : 'Play';
      jazzPlayBtn.setAttribute('aria-label', playing ? 'Pause Written In The Field' : 'Play Written In The Field');
    }

    jazzAudio.addEventListener('loadedmetadata', () => {
      showJazzControls('Background Lowcountry Jazz');
      jazzDuration.textContent = formatTime(jazzAudio.duration);
    });

    jazzAudio.addEventListener('canplay', () => {
      if (jazzSourceFailed) showJazzControls('Background Lowcountry Jazz');
    });

    jazzAudio.addEventListener('error', () => {
      showJazzFallback();
    });

    // Proactively verify whether ./assets/audio/Written_In_The_Field.mp3 exists over HTTP(S)
    if (window.location.protocol.startsWith('http')) {
      fetch('./assets/audio/Written_In_The_Field.mp3', { method: 'HEAD' })
        .then((res) => {
          if (!res.ok) showJazzFallback();
        })
        .catch(() => {
          // Audio element error handler will also handle missing local files
        });
    }

    function toggleJazzPlayback() {
      if (jazzSourceFailed) {
        // Trigger local file chooser gracefully if MP3 isn't present yet
        jazzFileInput.click();
        return;
      }
      if (jazzAudio.paused) {
        // Pause audiobook if playing so audio tracks never clash
        const abAudio = document.getElementById('audiobook-audio');
        if (abAudio && !abAudio.paused) abAudio.pause();
        jazzAudio.play().catch(() => {
          jazzStatusText.textContent = 'Tap Play again to start audio';
        });
      } else {
        jazzAudio.pause();
      }
    }

    jazzPlayBtn.addEventListener('click', toggleJazzPlayback);
    if (heroPlayJazzBtn) {
      heroPlayJazzBtn.addEventListener('click', toggleJazzPlayback);
    }

    jazzAudio.addEventListener('play', () => {
      updateJazzPlayUI();
      jazzStatusText.textContent = 'Now Playing • Lowcountry Jazz';
    });

    jazzAudio.addEventListener('pause', () => {
      updateJazzPlayUI();
      if (!jazzSourceFailed) {
        jazzStatusText.textContent = 'Paused • Written In The Field';
      }
    });

    jazzAudio.addEventListener('timeupdate', () => {
      if (!jazzAudio.duration) return;
      jazzCurrentTime.textContent = formatTime(jazzAudio.currentTime);
      jazzProgress.value = (jazzAudio.currentTime / jazzAudio.duration) * 100;
    });

    jazzProgress.addEventListener('input', () => {
      if (!jazzAudio.duration) return;
      jazzAudio.currentTime = (parseFloat(jazzProgress.value) / 100) * jazzAudio.duration;
    });

    jazzLoopBtn.addEventListener('click', () => {
      jazzAudio.loop = !jazzAudio.loop;
      jazzLoopBtn.setAttribute('aria-pressed', String(jazzAudio.loop));
      jazzLoopBtn.querySelector('span:last-child').textContent = jazzAudio.loop ? 'Loop: On' : 'Loop: Off';
    });

    jazzVolumeSlider.addEventListener('input', () => {
      jazzAudio.volume = parseFloat(jazzVolumeSlider.value);
    });

    // Load local MP3 fallback
    jazzFileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (jazzObjectUrl) URL.revokeObjectURL(jazzObjectUrl);
      jazzObjectUrl = URL.createObjectURL(file);
      jazzAudio.src = jazzObjectUrl;
      jazzAudio.load();
      showJazzControls(`Loaded: ${file.name}`);
      jazzAudio.play().catch(() => {});
    });
  }

  /* ------------------------------------------------------------------------
     4. HISTORIC PHOTO GALLERY LIGHTBOX & CLIENT-SIDE FAMILY PHOTO UPLOADS
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('photo-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxImageWrap = document.getElementById('lightbox-image-wrap');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');
  const lbZoomIn = document.getElementById('lb-zoom-in');
  const lbZoomOut = document.getElementById('lb-zoom-out');
  const lbZoomReset = document.getElementById('lb-zoom-reset');

  const photoCards = Array.from(document.querySelectorAll('.photo-card'));
  let currentPhotoIndex = 0;
  let currentZoom = 1;
  let lastFocusedTrigger = null;

  function applyLightboxZoom(zoom) {
    currentZoom = Math.min(Math.max(zoom, 1), 2.75);
    lightboxImageWrap.style.transform = `scale(${currentZoom})`;
    lightboxImageWrap.classList.toggle('is-zoomed', currentZoom > 1);
    lbZoomReset.textContent = `${Math.round(currentZoom * 100)}%`;
  }

  function renderLightboxPhoto(index) {
    currentPhotoIndex = (index + photoCards.length) % photoCards.length;
    const card = photoCards[currentPhotoIndex];
    const img = card.querySelector('img');
    const title = card.querySelector('h3');
    const desc = card.querySelector('figcaption p');

    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxTitle.textContent = title ? title.textContent : 'Archival Photograph';
    lightboxDesc.textContent = desc ? desc.textContent : '';
    applyLightboxZoom(1);
  }

  function openLightbox(index, triggerEl) {
    lastFocusedTrigger = triggerEl || null;
    renderLightboxPhoto(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
    applyLightboxZoom(1);
    if (lastFocusedTrigger) lastFocusedTrigger.focus();
  }

  photoCards.forEach((card, idx) => {
    const trigger = card.querySelector('.photo-trigger');
    if (trigger) {
      trigger.addEventListener('click', () => openLightbox(idx, trigger));
    }
  });

  if (lightbox) {
    lbClose.addEventListener('click', closeLightbox);
    lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });
    lbPrev.addEventListener('click', () => renderLightboxPhoto(currentPhotoIndex - 1));
    lbNext.addEventListener('click', () => renderLightboxPhoto(currentPhotoIndex + 1));
    lbZoomIn.addEventListener('click', () => applyLightboxZoom(currentZoom + 0.35));
    lbZoomOut.addEventListener('click', () => applyLightboxZoom(currentZoom - 0.35));
    lbZoomReset.addEventListener('click', () => applyLightboxZoom(1));

    lightboxImg.addEventListener('click', () => {
      applyLightboxZoom(currentZoom > 1 ? 1 : 1.75);
    });

    document.addEventListener('keydown', (e) => {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') renderLightboxPhoto(currentPhotoIndex - 1);
      if (e.key === 'ArrowRight') renderLightboxPhoto(currentPhotoIndex + 1);
      if (e.key === '+' || e.key === '=') applyLightboxZoom(currentZoom + 0.35);
      if (e.key === '-') applyLightboxZoom(currentZoom - 0.35);
    });
  }

  // Client-Side FileReader Preview for the 2 Optional Family Photo Slots
  document.querySelectorAll('.family-photo-input').forEach((input) => {
    const slot = input.dataset.slot;
    const defaultSrc = input.dataset.defaultSrc;
    const previewImg = document.getElementById(`upload-preview-${slot}`);
    const statusEl = document.getElementById(`upload-status-${slot}`);
    const resetBtn = document.querySelector(`.reset-upload-btn[data-slot="${slot}"]`);

    input.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        statusEl.textContent = 'Please select an image file (JPG, PNG, or WebP).';
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        previewImg.src = ev.target.result;
        statusEl.textContent = `Previewing "${file.name}" locally on your device. Click the photo to view full-screen.`;
        if (resetBtn) resetBtn.hidden = false;
      };
      reader.readAsDataURL(file);
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        previewImg.src = defaultSrc;
        input.value = '';
        statusEl.textContent = 'Restored default archival frame.';
        resetBtn.hidden = true;
      });
    }
  });

  /* ------------------------------------------------------------------------
     5. AUDIOBOOK LISTENING STUDIO (Local MP3 Chapters + Read Aloud)
     ------------------------------------------------------------------------ */
  const abFileInput = document.getElementById('audiobook-file-input');
  const abAudio = document.getElementById('audiobook-audio');
  const abTrackTitle = document.getElementById('audiobook-track-title');
  const abProgress = document.getElementById('audiobook-progress');
  const abCurrentTime = document.getElementById('audiobook-current-time');
  const abDuration = document.getElementById('audiobook-duration');
  const abPlayPause = document.getElementById('ab-play-pause');
  const abBack15 = document.getElementById('ab-back-15');
  const abFwd15 = document.getElementById('ab-fwd-15');
  const abChapterList = document.getElementById('audiobook-chapter-list');
  const speedPills = document.querySelectorAll('.speed-pill');

  let chapters = [];
  let currentChapterIndex = -1;

  function renderChapterList() {
    abChapterList.innerHTML = '';
    if (!chapters.length) {
      abChapterList.innerHTML =
        '<li class="chapter-empty">Loaded MP3 chapters will appear here for one-tap switching.</li>';
      return;
    }
    chapters.forEach((chap, idx) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chapter-item-btn' + (idx === currentChapterIndex ? ' is-current' : '');
      btn.innerHTML = `<span>${idx + 1}. ${chap.name}</span><span>${idx === currentChapterIndex ? 'Selected' : 'Play'}</span>`;
      btn.addEventListener('click', () => loadChapter(idx, true));
      li.appendChild(btn);
      abChapterList.appendChild(li);
    });
  }

  function loadChapter(index, autoplay) {
    if (index < 0 || index >= chapters.length) return;
    currentChapterIndex = index;
    const chap = chapters[index];
    abAudio.src = chap.url;
    abTrackTitle.textContent = chap.name;
    abPlayPause.disabled = false;
    abBack15.disabled = false;
    abFwd15.disabled = false;
    abProgress.disabled = false;
    renderChapterList();
    if (autoplay) {
      if (jazzAudio && !jazzAudio.paused) jazzAudio.pause();
      abAudio.play().catch(() => {});
    }
  }

  if (abFileInput && abAudio) {
    abFileInput.addEventListener('change', (e) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;

      // Release prior URLs
      chapters.forEach((c) => URL.revokeObjectURL(c.url));
      chapters = files
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
        .map((file) => ({
          name: file.name.replace(/\.[^/.]+$/, ''),
          url: URL.createObjectURL(file),
        }));

      loadChapter(0, false);
    });

    abPlayPause.addEventListener('click', () => {
      if (abAudio.paused) {
        if (jazzAudio && !jazzAudio.paused) jazzAudio.pause();
        abAudio.play().catch(() => {});
      } else {
        abAudio.pause();
      }
    });

    abAudio.addEventListener('play', () => {
      abPlayPause.innerHTML = '&#10074;&#10074; Pause Chapter';
    });

    abAudio.addEventListener('pause', () => {
      abPlayPause.innerHTML = '&#9654; Play Chapter';
    });

    abAudio.addEventListener('loadedmetadata', () => {
      abDuration.textContent = formatTime(abAudio.duration);
    });

    abAudio.addEventListener('timeupdate', () => {
      if (!abAudio.duration) return;
      abCurrentTime.textContent = formatTime(abAudio.currentTime);
      abProgress.value = (abAudio.currentTime / abAudio.duration) * 100;
    });

    abAudio.addEventListener('ended', () => {
      if (currentChapterIndex + 1 < chapters.length) {
        loadChapter(currentChapterIndex + 1, true);
      } else {
        abPlayPause.innerHTML = '&#9654; Play Chapter';
      }
    });

    abProgress.addEventListener('input', () => {
      if (!abAudio.duration) return;
      abAudio.currentTime = (parseFloat(abProgress.value) / 100) * abAudio.duration;
    });

    abBack15.addEventListener('click', () => {
      abAudio.currentTime = Math.max(0, abAudio.currentTime - 15);
    });

    abFwd15.addEventListener('click', () => {
      if (!abAudio.duration) return;
      abAudio.currentTime = Math.min(abAudio.duration, abAudio.currentTime + 15);
    });

    speedPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const rate = parseFloat(pill.dataset.rate) || 1;
        abAudio.playbackRate = rate;
        speedPills.forEach((p) => p.classList.toggle('is-active', p === pill));
      });
    });
  }

  /* ------------------------------------------------------------------------
     FALLBACK BROWSER READ ALOUD (Natural / Neural Voices Sorted First)
     ------------------------------------------------------------------------ */
  const ttsVoiceSelect = document.getElementById('tts-voice-select');
  const ttsRateSlider = document.getElementById('tts-rate-slider');
  const ttsRateValue = document.getElementById('tts-rate-value');
  const ttsPassage = document.getElementById('tts-passage');
  const ttsPlayBtn = document.getElementById('tts-play-btn');
  const ttsPauseBtn = document.getElementById('tts-pause-btn');
  const ttsStopBtn = document.getElementById('tts-stop-btn');
  const ttsStatus = document.getElementById('tts-status');

  const speechSupported = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  let sortedVoices = [];

  function voiceScore(v) {
    let score = 0;
    const name = (v.name || '').toLowerCase();
    const lang = (v.lang || '').toLowerCase();
    if (lang.startsWith('en-us')) score += 40;
    else if (lang.startsWith('en')) score += 30;
    if (name.includes('natural')) score += 100;
    if (name.includes('neural')) score += 95;
    if (name.includes('online')) score += 35;
    if (name.includes('enhanced') || name.includes('premium')) score += 50;
    if (name.includes('google')) score += 25;
    if (name.includes('aria') || name.includes('jenny') || name.includes('guy') || name.includes('samantha')) score += 15;
    return score;
  }

  function populateVoices() {
    if (!speechSupported || !ttsVoiceSelect) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return;

    sortedVoices = voices.slice().sort((a, b) => {
      const diff = voiceScore(b) - voiceScore(a);
      if (diff !== 0) return diff;
      return a.name.localeCompare(b.name);
    });

    ttsVoiceSelect.innerHTML = '';
    sortedVoices.forEach((voice, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      const isNatural = /natural|neural|enhanced|premium/i.test(voice.name);
      opt.textContent = `${isNatural ? '★ ' : ''}${voice.name} (${voice.lang})`;
      ttsVoiceSelect.appendChild(opt);
    });
  }

  if (speechSupported) {
    populateVoices();
    window.speechSynthesis.onvoiceschanged = populateVoices;

    ttsRateSlider.addEventListener('input', () => {
      ttsRateValue.textContent = `${parseFloat(ttsRateSlider.value).toFixed(2)}×`;
    });

    ttsPlayBtn.addEventListener('click', () => {
      const text = (ttsPassage.value || '').trim();
      if (!text) {
        ttsStatus.textContent = 'Please enter or paste a passage to read aloud.';
        return;
      }
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        ttsStatus.textContent = 'Resumed reading aloud.';
        ttsPauseBtn.textContent = '❚❚ Pause';
        return;
      }

      window.speechSynthesis.cancel();
      if (jazzAudio && !jazzAudio.paused) jazzAudio.pause();
      if (abAudio && !abAudio.paused) abAudio.pause();

      const utterance = new SpeechSynthesisUtterance(text);
      const selectedIdx = parseInt(ttsVoiceSelect.value, 10);
      if (sortedVoices[selectedIdx]) {
        utterance.voice = sortedVoices[selectedIdx];
      }
      utterance.rate = parseFloat(ttsRateSlider.value) || 0.95;

      utterance.onstart = () => {
        ttsStatus.textContent = 'Reading passage aloud…';
        ttsPauseBtn.disabled = false;
        ttsStopBtn.disabled = false;
        ttsPauseBtn.textContent = '❚❚ Pause';
      };

      utterance.onend = () => {
        ttsStatus.textContent = 'Finished reading passage.';
        ttsPauseBtn.disabled = true;
        ttsStopBtn.disabled = true;
      };

      utterance.onerror = () => {
        ttsStatus.textContent = 'Reading stopped.';
        ttsPauseBtn.disabled = true;
        ttsStopBtn.disabled = true;
      };

      window.speechSynthesis.speak(utterance);
    });

    ttsPauseBtn.addEventListener('click', () => {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        ttsPauseBtn.textContent = '❚❚ Pause';
        ttsStatus.textContent = 'Resumed reading aloud.';
      } else if (window.speechSynthesis.speaking) {
        window.speechSynthesis.pause();
        ttsPauseBtn.textContent = '▶ Resume';
        ttsStatus.textContent = 'Reading paused.';
      }
    });

    ttsStopBtn.addEventListener('click', () => {
      window.speechSynthesis.cancel();
      ttsStatus.textContent = 'Reading stopped.';
      ttsPauseBtn.disabled = true;
      ttsStopBtn.disabled = true;
      ttsPauseBtn.textContent = '❚❚ Pause';
    });
  } else if (ttsStatus) {
    ttsStatus.textContent = 'Browser Read Aloud is not supported on this device. Please use the MP3 player or online link.';
    ttsPlayBtn.disabled = true;
  }
})();
