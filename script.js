// Copy-to-clipboard for the email buttons
(function () {
  var EMAIL = 'aleahbwdesigns@gmail.com';

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      ok ? resolve() : reject();
    });
  }

  document.querySelectorAll('.copy-email').forEach(function (btn) {
    var original = btn.getAttribute('data-tip');
    var timer;
    btn.addEventListener('click', function () {
      copyText(btn.getAttribute('data-email') || EMAIL).then(function () {
        btn.setAttribute('data-tip', 'email copied!');
        btn.classList.add('copied');
        clearTimeout(timer);
        timer = setTimeout(function () {
          btn.classList.remove('copied');
          if (original) btn.setAttribute('data-tip', original); else btn.removeAttribute('data-tip');
        }, 2000);
      }).catch(function () {
        window.prompt('Copy my email:', btn.getAttribute('data-email') || EMAIL);
      });
    });
  });
})();

// Case study: highlight the current section in the contents list
(function () {
  var links = document.querySelectorAll('.cs-toc a');
  if (!links.length || !('IntersectionObserver' in window)) return;
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        links.forEach(function (a) { a.classList.remove('on'); });
        if (map[e.target.id]) map[e.target.id].classList.add('on');
      }
    });
  }, { rootMargin: '-20% 0px -70% 0px' });
  document.querySelectorAll('.cs-sec').forEach(function (sec) { io.observe(sec); });
})();

/* case study modals: murals (damd) + the two ad banner packages (bhc, hnc) */
(function(){
  var HASH={damd:'damd-murals',bhc:'ad-being',hnc:'ad-hey-neighbour',wed:'wedding-prints'}, dlgs={};
  Object.keys(HASH).forEach(function(id){ var d=document.getElementById(id); if(d) dlgs[id]=d; });
  if(!Object.keys(dlgs).length) return;
  function anyOpen(){ return !!document.querySelector('dialog.modal[open]'); }
  function open(id){
    var d=dlgs[id]; if(!d) return;
    if(!d.open){ d.showModal(); document.body.classList.add('modal-open'); }
    try{history.replaceState(null,'','#'+HASH[id]);}catch(e){}
  }
  Object.keys(dlgs).forEach(function(id){
    var d=dlgs[id];
    d.addEventListener('close',function(){
      if(anyOpen()) return; /* switching straight to another case study */
      document.body.classList.remove('modal-open');
      try{history.replaceState(null,'',location.pathname);}catch(e){}
    });
    document.querySelectorAll('[data-open="'+id+'"]').forEach(function(b){ b.addEventListener('click',function(){ open(id); }); });
    d.querySelector('.modal-close').addEventListener('click',function(){ d.close(); });
    d.addEventListener('click',function(e){ if(e.target===d) d.close(); });
    d.querySelectorAll('[data-switch]').forEach(function(b){
      b.addEventListener('click',function(){ var to=b.getAttribute('data-switch'); d.close(); open(to); });
    });
  });
  Object.keys(HASH).forEach(function(id){ if(location.hash==='#'+HASH[id]) open(id); });
})();

/* banner carousels (swipe, arrows, dots, keyboard) */
(function(){
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-carousel]').forEach(function(root){
    var track=root.querySelector('.cs-car-track'), slides=[].slice.call(root.querySelectorAll('.cs-car-slide')),
        dots=[].slice.call(root.querySelectorAll('.cs-car-dot')), count=root.querySelector('.cs-car-count'),
        prev=root.querySelector('.cs-car-prev'), next=root.querySelector('.cs-car-next'), cur=0, ticking=false;
    if(!track||slides.length<2) return;
    function go(n,instant){
      n=Math.max(0,Math.min(slides.length-1,n));
      track.scrollTo({left:n*track.clientWidth,behavior:(reduce||instant)?'auto':'smooth'});
    }
    function paint(n){
      cur=n;
      dots.forEach(function(d,i){ if(i===n) d.setAttribute('aria-current','true'); else d.removeAttribute('aria-current'); });
      if(count) count.textContent=(n+1)+' / '+slides.length;
      prev.disabled=(n===0); next.disabled=(n===slides.length-1);
    }
    function sync(){
      ticking=false;
      if(!track.clientWidth) return;
      var n=Math.round(track.scrollLeft/track.clientWidth);
      if(n!==cur) paint(n);
    }
    track.addEventListener('scroll',function(){ if(!ticking){ ticking=true; requestAnimationFrame(sync); } },{passive:true});
    prev.addEventListener('click',function(){ go(cur-1); });
    next.addEventListener('click',function(){ go(cur+1); });
    dots.forEach(function(d,i){ d.addEventListener('click',function(){ go(i); }); });
    root.addEventListener('keydown',function(e){
      if(e.key==='ArrowLeft'){ e.preventDefault(); go(cur-1); }
      else if(e.key==='ArrowRight'){ e.preventDefault(); go(cur+1); }
    });
    window.addEventListener('resize',function(){ go(cur,true); });
    paint(0);
  });
})();

/* skills carousel: endless slow auto-scroll (leftwards) + layered parallax */
(function(){
  var rail=document.querySelector('.cards'); if(!rail) return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var orig=[].slice.call(rail.children), ticking=false, cards=[];
  if(!orig.length) return;
  var sets=1;
  function half(){ return rail.children[orig.length].offsetLeft-orig[0].offsetLeft; }
  function ensureSets(){
    var need=Math.ceil(rail.clientWidth/half())+2;
    while(sets<need){
      orig.forEach(function(c){ var k=c.cloneNode(true); k.setAttribute('aria-hidden','true'); rail.appendChild(k); });
      sets++;
    }
    cards=[].slice.call(rail.querySelectorAll('.skill'));
  }
  // first duplicate set so we can measure one full loop, then top up
  orig.forEach(function(c){ var k=c.cloneNode(true); k.setAttribute('aria-hidden','true'); rail.appendChild(k); });
  sets=2; ensureSets();
  var H=half();
  function setStart(){ H=half(); ensureSets(); rail.scrollLeft=H; }

  /* parallax: icons and text drift at different speeds as cards move across the rail */
  function update(){
    ticking=false;
    var r=rail.getBoundingClientRect(), mid=r.left+r.width/2;
    cards.forEach(function(c){
      var b=c.getBoundingClientRect();
      if(b.right<r.left-60||b.left>r.right+60) return;
      var d=(b.left+b.width/2-mid)/r.width;
      d=Math.max(-1,Math.min(1,d));
      c.style.setProperty('--px',(d*-30).toFixed(2)+'px');
      c.style.setProperty('--tx',(d*12).toFixed(2)+'px');
    });
  }
  function req(){ if(!ticking){ticking=true;requestAnimationFrame(update);} }

  var pos=null, last=0, SPEED=30, hovering=false, touching=false, resumeAt=0, visible=true;
  rail.addEventListener('scroll',function(){
    if(rail.scrollLeft>=2*H){ rail.scrollLeft-=H; if(pos!==null) pos-=H; }
    else if(rail.scrollLeft<H){ rail.scrollLeft+=H; if(pos!==null) pos+=H; }
    req();
  },{passive:true});
  function hold(ms){ resumeAt=performance.now()+ms; pos=null; }
  rail.addEventListener('mouseenter',function(){ hovering=true; });
  rail.addEventListener('mouseleave',function(){ hovering=false; hold(700); });
  rail.addEventListener('touchstart',function(){ touching=true; },{passive:true});
  rail.addEventListener('touchend',function(){ touching=false; hold(2500); },{passive:true});
  rail.addEventListener('touchcancel',function(){ touching=false; hold(2500); },{passive:true});
  rail.addEventListener('wheel',function(){ hold(2000); },{passive:true});
  rail.addEventListener('keydown',function(){ hold(2500); });
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){ visible=es[0].isIntersecting; if(!visible) pos=null; }).observe(rail);
  }
  function tick(t){
    requestAnimationFrame(tick);
    var dt=last?Math.min(64,t-last)/1000:0; last=t;
    if(!visible||document.hidden||hovering||touching||t<resumeAt||rail.classList.contains('dragging')){ pos=null; return; }
    if(pos===null) pos=rail.scrollLeft;
    pos+=SPEED*dt;
    if(pos>=2*H) pos-=H;
    rail.scrollLeft=pos;
  }
  window.addEventListener('resize',function(){ setStart(); req(); });
  window.addEventListener('load',function(){ setStart(); update(); });
  setStart(); update();
  requestAnimationFrame(tick);
})();

/* case study motion: progress bar, scroll reveals, stat count-up */
(function () {
  if (!document.querySelector('.cs')) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // reading progress bar
  var bar = document.querySelector('.cs-progress span');
  if (bar && !reduce) {
    var tick = false;
    var upd = function () {
      tick = false;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')';
    };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  if (reduce || !('IntersectionObserver' in window)) return;

  // fade and rise on scroll
  var targets = document.querySelectorAll('.cs-sec > h2, .cs-sec > p, .cs-fig, .cs-tldr > div, .cs-two > div, .cs-decision, .callout, .cs-stats li, .cs-proto, .cs-deep, .cs-tablewrap, .cs-list');
  var rio = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  targets.forEach(function (el, i) {
    el.classList.add('reveal');
    el.style.setProperty('--d', ((i % 4) * 0.06) + 's');
    rio.observe(el);
  });

  // count-up numbers
  var counters = document.querySelectorAll('.count');
  var cio = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      var el = e.target, to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || '0', 10), suf = el.dataset.suffix || '';
      var t0 = null, dur = 1100;
      function step(t) {
        if (t0 === null) t0 = t;
        var p = Math.min(1, (t - t0) / dur), eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (to * eased).toFixed(dec) + suf;
        if (p < 1) requestAnimationFrame(step);
      }
      el.textContent = (0).toFixed(dec) + suf;
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  counters.forEach(function (c) { cio.observe(c); });
})();

/* case study modals: progress bar + reveal motion (murals and both ad banner packages) */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  document.querySelectorAll('dialog.modal').forEach(function (dlg) {
    var body = dlg.querySelector('.modal-body'), bar = dlg.querySelector('.modal-progress span');
    if (!body) return;
    body.addEventListener('scroll', function () {
      var h = body.scrollHeight - body.clientHeight;
      if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, body.scrollTop / h) : 0) + ')';
    }, { passive: true });
    if (!('IntersectionObserver' in window)) return;
    var done = false;
    new MutationObserver(function () {
      if (!dlg.open || done) return;
      done = true;
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { root: body, rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
      dlg.querySelectorAll('.modal-hero > *, .modal-sec > h3, .modal-sec > p, .modal-sec .cs-fig, .modal-photos .cs-fig, .modal-sec .cs-dl > div, .modal-sec .cs-list, .modal-sec .cs-car, .modal-sec .cs-tablewrap, .modal-next, .modal .callout').forEach(function (el, i) {
        el.classList.add('reveal'); el.style.setProperty('--d', ((i % 3) * 0.06) + 's'); io.observe(el);
      });
    }).observe(dlg, { attributes: true, attributeFilter: ['open'] });
  });
})();
/* mobile hamburger menu (shared nav) */
(function () {
  var header = document.querySelector('header');
  var nav = header && header.querySelector('nav');
  var wrap = header && header.querySelector('.wrap');
  if (!nav || !wrap) return;
  nav.id = nav.id || 'site-nav';
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'nav-toggle';
  btn.setAttribute('aria-controls', nav.id);
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-label', 'Open menu');
  btn.innerHTML = '<span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>';
  wrap.appendChild(btn);
  header.classList.add('has-toggle');
  function set(open) {
    header.classList.toggle('nav-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  btn.addEventListener('click', function () { set(!header.classList.contains('nav-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) set(false); });
  document.addEventListener('click', function (e) { if (!header.contains(e.target)) set(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && header.classList.contains('nav-open')) { set(false); btn.focus(); }
  });
  window.addEventListener('resize', function () { if (window.innerWidth > 760) set(false); });
})();


// About page motion: bag spill-in and headline scribbles
(function () {
  var stage = document.querySelector('.ab-stage');
  if (!stage) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  document.documentElement.classList.add('ab-js');

  // 0. bio scribble underlines draw in as they scroll into view
  var scribs = Array.prototype.slice.call(stage.querySelectorAll('.scrib'));
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.style.setProperty('--sd', (0.3 + scribs.indexOf(e.target) * 0.25).toFixed(2) + 's');
        e.target.classList.add('on');
        so.unobserve(e.target);
      });
    }, { threshold: 0.9 });
    scribs.forEach(function (el) { so.observe(el); });
  } else {
    scribs.forEach(function (el) { el.classList.add('on'); });
  }

  // 1. items spill out of the bag as the flat-lay scrolls into view
  var lay = stage.querySelector('.flatlay');
  if (lay && 'IntersectionObserver' in window) {
    var items = Array.prototype.slice.call(lay.querySelectorAll('.fl, .fl-tip'));
    function num(el, name) { return parseFloat(el.style.getPropertyValue(name)) || 0; }
    function centre(el) { return [num(el, '--l') + num(el, '--ow') / 2, num(el, '--t') + num(el, '--oh') / 2]; }
    var bag = centre(items[0]);
    items.forEach(function (el, i) {
      var c = centre(el);
      el.style.setProperty('--dx', Math.round(bag[0] - c[0]));
      el.style.setProperty('--dy', Math.round(bag[1] - c[1]));
      el.style.setProperty('--d', (i * 0.12).toFixed(2) + 's');
    });
    lay.querySelectorAll('.fn').forEach(function (n, i) { n.style.setProperty('--d', (i * 0.1).toFixed(2) + 's'); });
    lay.classList.add('pre');
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      lay.classList.add('in');
      lay.classList.remove('pre');
      setTimeout(function () { lay.classList.add('done'); }, 5600);
    }, { threshold: 0.2 });
    io.observe(lay);
  }
})();


// Home page motion: section title glints, papers slide out, journal opens
(function () {
  if (!document.querySelector('.home-hero')) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  var desktop = window.matchMedia('(min-width: 821px)').matches;

  function once(el, threshold, fn) {
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect(); fn(el);
    }, { threshold: threshold });
    io.observe(el);
  }

  document.querySelectorAll('.projects-sec .sec-title, .tools-sec .sec-title, .skills-sec .sec-title').forEach(function (t) {
    once(t, 0.9, function () { t.classList.add('glint'); });
  });

  if (!desktop) return;

  var stage = document.querySelector('.id-stage');
  if (stage) {
    stage.classList.add('pre');
    once(stage, 0.3, function () {
      stage.classList.add('in'); stage.classList.remove('pre');
    });
  }

  var jn = document.querySelector('.journal');
  if (jn) {
    jn.querySelectorAll('.jn-list li').forEach(function (li, i) { li.style.setProperty('--i', i % 8); });
    jn.classList.add('jn-pre');
    once(jn, 0.35, function () {
      jn.classList.add('jn-in'); jn.classList.remove('jn-pre');
      setTimeout(function () { jn.classList.add('jn-done'); }, 5400);
    });
  }
})();

/* connect page: notebook opens when it scrolls into view */
(function () {
  var nb = document.querySelector('.notebook');
  if (!nb || !nb.querySelector('.nb-bookw')) return;
  var ok = window.matchMedia('(min-width:821px)').matches && !window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (!ok || !('IntersectionObserver' in window)) return;
  nb.querySelectorAll('.nb-title .w').forEach(function (w, i) { w.style.setProperty('--i', i); });
  nb.querySelectorAll('.cta-a').forEach(function (a, i) { a.style.setProperty('--i', i); });
  nb.classList.add('nb-pre');
  var io = new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting) return;
    io.disconnect();
    nb.classList.add('nb-in'); nb.classList.remove('nb-pre');
    setTimeout(function () { nb.classList.add('nb-done'); }, 5000);
  }, { threshold: 0.35 });
  io.observe(nb);
})();
