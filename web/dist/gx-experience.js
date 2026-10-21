/* 观象 · gx-experience.js (release 20261016-ui-1)
   Navigation aids for long result pages. Reads only what is already rendered
   on the page; stores nothing and sends nothing. */
(function () {
  'use strict';
  const by = id => document.getElementById(id);
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollOpts = block => ({ behavior: reduced() ? 'auto' : 'smooth', block: block || 'start' });
  const result = by('result');
  const form = by('birth-form');

  /* ---- 1. Chart quick bar ------------------------------------------------ */
  let bar = null;
  if (result && form) {
    bar = document.createElement('div');
    bar.className = 'gx-quickbar';
    bar.id = 'gx-quickbar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', '当前命盘快捷操作');
    bar.hidden = true;
    bar.innerHTML =
      '<div class="gx-quickbar-inner">' +
      '<div class="gx-quickbar-chart"><span class="gx-quickbar-name"></span><span class="gx-quickbar-pillars" aria-label="四柱"></span></div>' +
      '<div class="gx-quickbar-actions">' +
      '<button type="button" data-gx-quick="edit">修改出生信息</button>' +
      '<button type="button" data-gx-quick="top" aria-label="回到命盘顶部">回到命盘顶部 <span aria-hidden="true">↑</span></button>' +
      '</div></div>';
    document.body.append(bar);

    const nameNode = bar.querySelector('.gx-quickbar-name');
    const pillarNode = bar.querySelector('.gx-quickbar-pillars');
    const refresh = () => {
      const name = (by('result-name')?.textContent || '').trim();
      nameNode.textContent = name || '当前命盘';
      const cols = [...document.querySelectorAll('#pillars .pillar')].map(p => {
        const glyphs = [...p.querySelectorAll('strong span')].map(s => s.textContent.trim()).join('');
        return glyphs || (p.querySelector('strong')?.textContent || '').replace(/\s+/g, '');
      }).filter(Boolean);
      pillarNode.replaceChildren(...cols.map((c, i) => {
        const cell = document.createElement('span');
        cell.textContent = c;
        cell.title = ['年柱', '月柱', '日柱', '时柱'][i] || '';
        return cell;
      }));
    };

    bar.addEventListener('click', event => {
      const action = event.target.closest('[data-gx-quick]')?.dataset.gxQuick;
      if (action === 'edit') {
        form.scrollIntoView(scrollOpts('start'));
        const date = by('date');
        if (date) setTimeout(() => date.focus({ preventScroll: true }), reduced() ? 0 : 420);
      } else if (action === 'top') {
        result.scrollIntoView(scrollOpts('start'));
      }
    });

    let ticking = false;
    const update = () => {
      ticking = false;
      const visible = !result.hidden && result.offsetParent !== null;
      if (!visible) { bar.hidden = true; document.body.classList.remove('gx-quickbar-on'); return; }
      const title = result.querySelector('.result-title') || result;
      const passed = title.getBoundingClientRect().bottom < 0;
      const end = result.getBoundingClientRect().bottom < innerHeight * 0.35;
      const show = passed && !end;
      if (show && bar.hidden) refresh();
      bar.hidden = !show;
      document.body.classList.toggle('gx-quickbar-on', show);
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll, { passive: true });
    new MutationObserver(() => { refresh(); onScroll(); }).observe(result, { attributes: true, attributeFilter: ['hidden'] });
    const pillars = by('pillars');
    if (pillars) new MutationObserver(refresh).observe(pillars, { childList: true, subtree: true });
  }

  /* ---- 2. Back-to-top for long reading pages ----------------------------- */
  const top = document.createElement('button');
  top.type = 'button';
  top.className = 'gx-backtop';
  top.setAttribute('aria-label', '回到页面顶部');
  top.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  top.hidden = true;
  top.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });
    const main = by('main');
    if (main) main.focus({ preventScroll: true });
  });
  document.body.append(top);
  let tick2 = false;
  const updateTop = () => {
    tick2 = false;
    const far = scrollY > innerHeight * 1.6;
    top.hidden = !far || (bar && !bar.hidden);
  };
  addEventListener('scroll', () => { if (!tick2) { tick2 = true; requestAnimationFrame(updateTop); } }, { passive: true });
})();
