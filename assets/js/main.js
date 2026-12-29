document.addEventListener('DOMContentLoaded', function () {
  var header = document.querySelector('.header');
  var menuToggle = document.querySelector('.menu-toggle');
  var navList = document.querySelector('.nav-list');

  window.addEventListener('scroll', function () {
    header.classList.toggle('scrolled', window.scrollY > 20);
  });

  function closeMenu() {
    navList.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  function openMenu() {
    navList.classList.add('open');
    menuToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  if (menuToggle && navList) {
    menuToggle.addEventListener('click', function () {
      var expanded = this.getAttribute('aria-expanded') === 'true';
      if (expanded) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    navList.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    var menuCloseBtn = navList.querySelector('.menu-close');
    if (menuCloseBtn) {
      menuCloseBtn.addEventListener('click', function () {
        closeMenu();
        menuToggle.focus();
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navList.classList.contains('open')) {
        closeMenu();
        menuToggle.focus();
      }
    });
  }

  var currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(function (link) {
    var href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });

  // Scroll-triggered reveal animations
  var revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .stagger-children');

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
          // Drop the stagger classes once the entrance finishes, otherwise the
          // per-child transition-delay also delays every later hover effect
          if (entry.target.classList.contains('stagger-children')) {
            setTimeout(function () {
              entry.target.classList.remove('stagger-children', 'visible');
            }, 1100);
          }
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealElements.forEach(function (el) {
      el.classList.add('visible');
    });
  }

  // Custom video player
  document.querySelectorAll('[data-video]').forEach(function (player) {
    var video = player.querySelector('video');
    var playBtn = player.querySelector('.video-play-btn');
    var progress = player.querySelector('[data-progress]');
    var progressFilled = player.querySelector('[data-progress-filled]');
    var timeDisplay = player.querySelector('[data-time]');
    var fullscreenBtn = player.querySelector('[data-fullscreen]');
    var caption = player.closest('.video-item').querySelector('.video-caption span');
    var clipName = caption ? caption.textContent : 'video';

    progress.setAttribute('tabindex', '0');
    progress.setAttribute('role', 'slider');
    progress.setAttribute('aria-label', 'Video progress');
    progress.setAttribute('aria-valuemin', '0');
    progress.setAttribute('aria-valuemax', '100');
    progress.setAttribute('aria-valuenow', '0');
    playBtn.setAttribute('aria-label', 'Play: ' + clipName);

    function formatTime(seconds) {
      var m = Math.floor(seconds / 60);
      var s = Math.floor(seconds % 60);
      return m + ':' + (s < 10 ? '0' : '') + s;
    }

    function updateTime() {
      if (video.duration) {
        var pct = (video.currentTime / video.duration) * 100;
        progressFilled.style.width = pct + '%';
        progress.setAttribute('aria-valuenow', Math.round(pct));
        timeDisplay.textContent = formatTime(video.currentTime) + ' / ' + formatTime(video.duration);
      }
    }

    function togglePlay() {
      if (video.paused) {
        document.querySelectorAll('[data-video] video').forEach(function (v) {
          if (v !== video && !v.paused) {
            v.pause();
            v.closest('[data-video]').classList.remove('playing');
          }
        });
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        video.pause();
      }
    }

    video.addEventListener('play', function () {
      player.classList.add('playing');
      playBtn.setAttribute('aria-label', 'Pause: ' + clipName);
    });

    video.addEventListener('pause', function () {
      player.classList.remove('playing');
      playBtn.setAttribute('aria-label', 'Play: ' + clipName);
    });

    video.addEventListener('ended', function () {
      player.classList.remove('playing');
      playBtn.setAttribute('aria-label', 'Play: ' + clipName);
    });

    video.addEventListener('timeupdate', updateTime);
    video.addEventListener('loadedmetadata', updateTime);

    playBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      togglePlay();
    });

    // Touch: tap video to toggle controls visibility
    var touchTimer;
    video.addEventListener('click', function () {
      togglePlay();
      player.classList.add('show-controls');
      clearTimeout(touchTimer);
      touchTimer = setTimeout(function () {
        if (!video.paused) player.classList.remove('show-controls');
      }, 3000);
    });

    // Progress bar click to seek
    progress.addEventListener('click', function (e) {
      if (!video.duration) return;
      var rect = progress.getBoundingClientRect();
      var pct = (e.clientX - rect.left) / rect.width;
      video.currentTime = pct * video.duration;
    });

    // Progress bar keyboard (arrow keys)
    progress.addEventListener('keydown', function (e) {
      if (!video.duration) return;
      var step = video.duration * 0.05;
      if (e.key === 'ArrowRight') {
        video.currentTime = Math.min(video.duration, video.currentTime + step);
        e.preventDefault();
      } else if (e.key === 'ArrowLeft') {
        video.currentTime = Math.max(0, video.currentTime - step);
        e.preventDefault();
      }
    });

    if (fullscreenBtn) {
      fullscreenBtn.addEventListener('click', function () {
        if (document.fullscreenElement || document.webkitFullscreenElement) {
          if (document.exitFullscreen) {
            document.exitFullscreen();
          } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
          }
        } else {
          if (player.requestFullscreen) {
            player.requestFullscreen();
          } else if (player.webkitRequestFullscreen) {
            player.webkitRequestFullscreen();
          } else if (video.webkitEnterFullscreen) {
            video.webkitEnterFullscreen();
          }
        }
      });
    }
  });

  // Contact form submission
  var contactForm = document.getElementById('contact-form');
  if (contactForm) {
    var SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxxbesHvDnRmTpYiTgVkDPSMi64_FV3jYzPdKOnnjf_ExMNnSsTv_ihmii8GEJraUHA/exec';

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var btn = document.getElementById('submit-btn');
      var btnText = btn.querySelector('.btn-text');
      var btnLoading = btn.querySelector('.btn-loading');
      var status = document.getElementById('form-status');

      // Validate fields
      var firstName = contactForm.querySelector('[name="first_name"]').value.trim();
      var lastName = contactForm.querySelector('[name="last_name"]').value.trim();
      var email = contactForm.querySelector('[name="email"]').value.trim();
      var subject = contactForm.querySelector('[name="subject"]').value;
      var message = contactForm.querySelector('[name="message"]').value.trim();

      if (!firstName || !lastName || !email || !subject || !message) {
        status.style.display = 'block';
        status.style.background = '#fef2f2';
        status.style.color = '#991b1b';
        status.style.border = '1px solid #fecaca';
        status.textContent = 'Please fill in all fields.';
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        status.style.display = 'block';
        status.style.background = '#fef2f2';
        status.style.color = '#991b1b';
        status.style.border = '1px solid #fecaca';
        status.textContent = 'Please enter a valid email address.';
        return;
      }

      // Show loading state
      btn.disabled = true;
      btnText.style.display = 'none';
      btnLoading.style.display = 'inline';
      status.style.display = 'none';

      fetch(SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          email: email,
          subject: subject,
          message: message
        })
      })
      .then(function () {
        status.style.display = 'block';
        status.style.background = '#f0fdf4';
        status.style.color = '#166534';
        status.style.border = '1px solid #bbf7d0';
        status.textContent = 'Message sent successfully! We\'ll get back to you soon.';
        contactForm.reset();
      })
      .catch(function () {
        status.style.display = 'block';
        status.style.background = '#fef2f2';
        status.style.color = '#991b1b';
        status.style.border = '1px solid #fecaca';
        status.textContent = 'Something went wrong. Please try again or email us directly.';
      })
      .finally(function () {
        btn.disabled = false;
        btnText.style.display = 'inline';
        btnLoading.style.display = 'none';
      });
    });
  }

  // Photo lightbox
  var lightbox = document.getElementById('lightbox');
  if (lightbox) {
    var lbImg = lightbox.querySelector('.lightbox-img');
    var lbCaption = lightbox.querySelector('.lightbox-caption');
    var lbClose = lightbox.querySelector('.lightbox-close');
    var lbPrev = lightbox.querySelector('.lightbox-prev');
    var lbNext = lightbox.querySelector('.lightbox-next');
    var galleryItems = document.querySelectorAll('.gallery-item');
    var currentIndex = 0;
    var images = [];

    galleryItems.forEach(function (item, i) {
      var img = item.querySelector('img');
      if (img) {
        images.push({ src: img.src, alt: img.alt });
        item.setAttribute('tabindex', '0');
        item.setAttribute('role', 'button');
        item.setAttribute('aria-label', 'View photo: ' + img.alt);

        function openAt() {
          currentIndex = i;
          showImage(i);
          lightbox.classList.add('active');
          lightbox.setAttribute('aria-hidden', 'false');
          document.body.style.overflow = 'hidden';
          lbClose.focus();
        }

        item.addEventListener('click', openAt);
        item.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openAt();
          }
        });
      }
    });

    function showImage(index) {
      if (images.length === 0) return;
      currentIndex = (index + images.length) % images.length;
      lbImg.src = images[currentIndex].src;
      lbImg.alt = images[currentIndex].alt;
      lbCaption.textContent = images[currentIndex].alt;
    }

    function closeLightbox() {
      lightbox.classList.remove('active');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (galleryItems[currentIndex]) galleryItems[currentIndex].focus();
    }

    lbClose.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', function (e) {
      e.stopPropagation();
      showImage(currentIndex - 1);
    });
    lbNext.addEventListener('click', function (e) {
      e.stopPropagation();
      showImage(currentIndex + 1);
    });

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    var focusableEls = [lbClose, lbPrev, lbNext];
    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('active')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showImage(currentIndex - 1);
      if (e.key === 'ArrowRight') showImage(currentIndex + 1);
      if (e.key === 'Tab') {
        var first = focusableEls[0];
        var last = focusableEls[focusableEls.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) { e.preventDefault(); last.focus(); }
        } else {
          if (document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      }
    });
  }
});
