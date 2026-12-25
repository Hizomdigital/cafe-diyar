/* DIAR signature motion runtime — no backend dependencies */
(() => {
  const root = document.documentElement;
  const body = document.body;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Add enhancement classes only after the runtime is ready; content remains visible if JS fails.
  body.classList.add('motion-ready');

  let scrollTicking = false;
  const updateProgress = () => {
    const max = root.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    body.style.setProperty('--scroll-progress', (progress / 100).toFixed(4));
    scrollTicking = false;
  };
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateProgress);
    }
  }, { passive: true });
  updateProgress();

  if (!reduceMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

    const revealTargets = [
      '.category-showcase', '.showcase-card', '.showcase-heading',
      '.menu-section-frame', '.section-head', '.visit-copy', '.visit-card',
      '.footer-inner'
    ];
    const seen = new WeakSet();
    const prepareReveal = scope => {
      if (!scope || scope.nodeType !== 1) return;
      if (scope.matches && scope.matches(revealTargets.join(',')) && !seen.has(scope)) {
        seen.add(scope);
        scope.classList.add('motion-reveal');
        const motion = scope.matches('.showcase-card:nth-child(odd),.visit-copy') ? 'left' :
          scope.matches('.showcase-card:nth-child(even),.visit-card') ? 'right' : 'up';
        if (motion !== 'up') scope.dataset.motion = motion;
        const siblings = scope.parentElement ? Array.from(scope.parentElement.children).filter(el => el.matches && el.matches(revealTargets.join(','))) : [];
        const index = Math.max(0, siblings.indexOf(scope));
        scope.style.setProperty('--motion-delay', `${Math.min(index * 75, 300)}ms`);
        revealObserver.observe(scope);
      }
      if (scope.querySelectorAll) scope.querySelectorAll(revealTargets.join(',')).forEach(el => prepareReveal(el));
    };
    prepareReveal(document.body);
    const contentObserver = new MutationObserver(records => {
      records.forEach(record => record.addedNodes.forEach(node => {
        if (node.nodeType === 1) prepareReveal(node);
      }));
    });
    contentObserver.observe(document.body, { childList: true, subtree: true });
  }

  // Keep count feedback tied to the actual rendered cart count.
  document.querySelectorAll('.count').forEach(count => {
    let previous = count.textContent;
    const countObserver = new MutationObserver(() => {
      const next = count.textContent;
      if (next !== previous) {
        previous = next;
        count.classList.remove('bump');
        void count.offsetWidth;
        count.classList.add('bump');
        window.setTimeout(() => count.classList.remove('bump'), 450);
      }
    });
    countObserver.observe(count, { childList: true, characterData: true, subtree: true });
  });

  // Delegated click feedback works with dynamically rendered product and admin controls.
  document.addEventListener('click', event => {
    const control = event.target.closest('button, .quick-action, .admin-tab, .filter');
    if (!control || control.disabled || reduceMotion) return;
    control.classList.remove('motion-pressed');
    void control.offsetWidth;
    control.classList.add('motion-pressed');
    window.setTimeout(() => control.classList.remove('motion-pressed'), 240);
  }, { passive: true });

  // Small cursor-following highlight on large product images only; never used on touch.
  if (finePointer && !reduceMotion) {
    document.addEventListener('pointermove', event => {
      const card = event.target.closest('.product-card');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--pointer-x', `${x.toFixed(1)}%`);
      card.style.setProperty('--pointer-y', `${y.toFixed(1)}%`);
    }, { passive: true });
  }
})();
