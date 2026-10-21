/* Resolve before the first paint; controls share this state on every page. */
(function () {
  'use strict';
  const KEY = 'guanxiang-theme';
  const choices = ['system', 'light', 'dark'];
  const labels = { system: '跟随系统', light: '白天', dark: '夜间' };
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  let preference = 'system';
  let resolved;
  let control;
  try {
    const saved = localStorage.getItem(KEY);
    if (choices.includes(saved)) preference = saved;
  } catch (_) { /* Private browsing can disable storage. */ }

  function apply() {
    resolved = preference === 'system' ? (media.matches ? 'dark' : 'light') : preference;
    root.dataset.theme = resolved;
    root.dataset.themePreference = preference;
    root.style.colorScheme = resolved;
    if (control) refreshControl();
    window.dispatchEvent(new CustomEvent('gx-theme-change', {
      detail: { preference: preference, resolved: resolved }
    }));
  }

  window.GuanxiangTheme = Object.freeze({
    getPreference: function () { return preference; },
    getResolved: function () { return resolved; },
    setPreference: function (value) {
      if (!choices.includes(value)) throw new TypeError('Unknown theme preference');
      preference = value;
      try { localStorage.setItem(KEY, value); } catch (_) { /* Keep the current tab usable. */ }
      apply();
      return resolved;
    }
  });
  apply();
  function systemChanged() { if (preference === 'system') apply(); }
  if (media.addEventListener) media.addEventListener('change', systemChanged);
  else media.addListener(systemChanged);
  window.addEventListener('storage', function (event) {
    if (event.key === KEY || event.key === null) {
      preference = choices.includes(event.newValue) ? event.newValue : 'system';
      apply();
    }
  });

  function refreshControl() {
    control.querySelectorAll('[data-preference]').forEach(function(item) {
      const active=item.dataset.preference===preference;
      item.setAttribute('aria-checked',String(active));item.tabIndex=active?0:-1;
    });
    control.setAttribute('aria-label','外观，当前'+labels[preference]);
    const tint=resolved==='light'?'#f5f2eb':'#0a0e16';
    let meta=document.querySelector('meta[name="theme-color"]');
    if(!meta){meta=document.createElement('meta');meta.name='theme-color';document.head.append(meta);}
    meta.content=tint;
  }
  function mount() {
    const header=document.querySelector('header')||document.querySelector('body.legal-page main > nav');
    if(!header||document.getElementById('gx-theme-control'))return;
    header.classList.add('gx-theme-header');
    control=document.createElement('div');control.id='gx-theme-control';control.setAttribute('role','radiogroup');
    const short={system:'自动',light:'昼',dark:'夜'};
    choices.forEach(function(choice){
      const item=document.createElement('button');item.type='button';item.dataset.preference=choice;
      item.setAttribute('role','radio');item.setAttribute('aria-label',labels[choice]);item.title=labels[choice];
      const text=document.createElement('span');text.textContent=short[choice];item.append(text);
      item.addEventListener('click',function(){window.GuanxiangTheme.setPreference(choice);});
      control.append(item);
    });
    control.addEventListener('keydown',function(event){
      const index=choices.indexOf(preference);
      const next=event.key==='Home'?0:event.key==='End'?2:['ArrowRight','ArrowDown'].includes(event.key)?(index+1)%3:['ArrowLeft','ArrowUp'].includes(event.key)?(index+2)%3:null;
      if(next!==null){event.preventDefault();window.GuanxiangTheme.setPreference(choices[next]);control.children[next].focus();}
    });
    header.insertBefore(control,header.querySelector('.account-entry'));refreshControl();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
