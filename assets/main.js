// assets/main.js
// View-based navigation untuk index.html (Home & Uji penetrasi).
// - Tombol header berpindah antar .view (view-home, view-modules, dst).
// - Start Learning mengarah ke view-modules.
// - Kartu "Web pentest" diarahkan ke halaman web-pen.html terpisah.

document.addEventListener('DOMContentLoaded', () => {
  // Semua view top-level (section dengan class="view")
  const allViews = Array.from(document.querySelectorAll('.view'));

  // Helper: sembunyikan semua view
  function hideAllViews() {
    allViews.forEach(v => {
      v.hidden = true;
    });
  }

  // Tampilkan sebuah view berdasarkan id (mis. "view-home", "view-modules")
  function showViewById(viewId) {
    if (!allViews.length) return; // tidak ada .view di halaman ini
    const el = document.getElementById(viewId);
    if (!el) {
      console.warn('showViewById: view not found ->', viewId);
      return;
    }
    hideAllViews();
    el.hidden = false;

    // aksesibilitas: fokus ke view yang tampil
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Tombol nav di header (hanya ada di index.html)
  const navHomeBtn      = document.getElementById('nav-home');
  const navModulesBtn   = document.getElementById('nav-modules');
  const startLearningBtn= document.getElementById('start-learning');

  function clearNavActive() {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  }

  function setNavActive(btn) {
    clearNavActive();
    if (btn) btn.classList.add('active');
  }

  // Wire header nav (jika elemen ada)
  if (navHomeBtn) {
    navHomeBtn.addEventListener('click', () => {
      showViewById('view-home');
      setNavActive(navHomeBtn);
    });
  }

  if (navModulesBtn) {
    navModulesBtn.addEventListener('click', () => {
      showViewById('view-modules');
      setNavActive(navModulesBtn);
    });
  }

  if (startLearningBtn) {
    startLearningBtn.addEventListener('click', () => {
      showViewById('view-modules');
      setNavActive(navModulesBtn);
    });
  }

  // Kartu modul yang masih memakai data-view (kalau ada)
  const moduleCardsWithView = Array.from(
    document.querySelectorAll('.module-card[data-view]')
  );

  moduleCardsWithView.forEach(card => {
    card.addEventListener('click', () => {
      const targetView = card.getAttribute('data-view');
      if (!targetView) return;
      showViewById(targetView);

      if (targetView === 'view-modules') {
        setNavActive(navModulesBtn);
      } else if (targetView === 'view-home') {
        setNavActive(navHomeBtn);
      }
    });

    // keyboard accessibility
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    });
  });

  // INITIAL STATE: tampilkan view-home (kalau ada)
  (function initInitialView() {
    if (!allViews.length) return;

    const homeView = document.getElementById('view-home');
    if (homeView) {
      hideAllViews();
      homeView.hidden = false;
      setNavActive(navHomeBtn);
    } else {
      // fallback: tampilkan view pertama
      hideAllViews();
      allViews[0].hidden = false;
    }
  })();

  /* ===== Redirect override untuk kartu "Web pentest" =====
     Menjaga index.html tetap statis: klik kartu Web pentest
     selalu membuka halaman web-pen.html, bukan view internal.
  */
  (function addRedirectForWebPen() {
    function isWebPenCard(card) {
      const dv = card.getAttribute('data-view');
      if (dv && dv.toLowerCase().includes('web-pen')) return true;

      const titleEl = card.querySelector('.module-title');
      const txt = (titleEl ? titleEl.textContent : card.textContent || '')
        .trim()
        .toLowerCase();

      return (
        txt.includes('web pentest') ||
        txt.includes('web penetrasi') ||
        (txt.includes('web') && txt.includes('pent'))
      );
    }

    const allModuleCards = Array.from(document.querySelectorAll('.module-card'));

    allModuleCards.forEach(card => {
      if (!isWebPenCard(card)) return;

      // pastikan bisa fokus & klik
      if (!card.hasAttribute('tabindex')) card.setAttribute('tabindex', '0');
      card.style.cursor = 'pointer';

      // klik: paksa redirect ke web-pen.html
      card.addEventListener(
        'click',
        function redirectHandler(e) {
          if (e.stopImmediatePropagation) e.stopImmediatePropagation();
          e.preventDefault();
          e.stopPropagation();
          window.location.href = 'web-pen.html';
        },
        { capture: true }
      );

      // keyboard Enter/Space juga redirect
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          window.location.href = 'web-pen.html';
        }
      });
    });
  })();
});
