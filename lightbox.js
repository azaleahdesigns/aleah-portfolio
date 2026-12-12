/* Image lightbox: click a content image to see it larger, then swap to the full-resolution original */
(function () {
  var FULL = {
"images/Portfolio hero openframe.webp": "images/Portfolio hero openframe.png",
"images/Sequin starz tile.webp": "images/Sequin starz tile.png",
"images/about-me-collage.webp": "images/about-me-collage.png",
"images/assets/ad-banners/BHC_160x600@300x-100.webp": "images/assets/ad-banners/BHC_160x600@300x-100.jpg",
"images/assets/ad-banners/BHC_300x250@300x-100.webp": "images/assets/ad-banners/BHC_300x250@300x-100.jpg",
"images/assets/ad-banners/BHC_320x50@300x-100.webp": "images/assets/ad-banners/BHC_320x50@300x-100.jpg",
"images/assets/ad-banners/BHC_728x90@300x-100.webp": "images/assets/ad-banners/BHC_728x90@300x-100.jpg",
"images/assets/ad-banners/HNC_160x600@300x-100.webp": "images/assets/ad-banners/HNC_160x600@300x-100.jpg",
"images/assets/ad-banners/HNC_300x250@300x-100.webp": "images/assets/ad-banners/HNC_300x250@300x-100.jpg",
"images/assets/ad-banners/HNC_320x50@300x-100.webp": "images/assets/ad-banners/HNC_320x50@300x-100.jpg",
"images/assets/ad-banners/HNC_728x90@300x-100.webp": "images/assets/ad-banners/HNC_728x90@300x-100.jpg",
"images/assets/ad-banners/bhc-sketches.webp": "images/assets/ad-banners/bhc-sketches.jpg",
"images/assets/ad-banners/commercial-ad-banner-mockup-web.webp": "images/assets/ad-banners/commercial-ad-banner-mockup-web.png",
"images/assets/ad-banners/hnc-sketches.webp": "images/assets/ad-banners/hnc-sketches.jpg",
"images/assets/ad-banners/nonprofit-ad-banner-mockup-web.webp": "images/assets/ad-banners/nonprofit-ad-banner-mockup-web.png",
"images/assets/decals/3_polaroid_scattered.webp": "images/assets/decals/3_polaroid_scattered.png",
"images/assets/decals/acoustic-guitar.webp": "images/assets/decals/acoustic-guitar.png",
"images/assets/decals/aleahs_earbuds.webp": "images/assets/decals/aleahs_earbuds.png",
"images/assets/decals/aleahs_journal.webp": "images/assets/decals/aleahs_journal.png",
"images/assets/decals/aleahs_laptop.webp": "images/assets/decals/aleahs_laptop.png",
"images/assets/decals/aleahs_sketchbook.webp": "images/assets/decals/aleahs_sketchbook.png",
"images/assets/decals/goldfish-painting.webp": "images/assets/decals/goldfish-painting.jpg",
"images/assets/decals/heart-painting.webp": "images/assets/decals/heart-painting.jpg",
"images/assets/decals/lastmonth_receiptify.webp": "images/assets/decals/lastmonth_receiptify.png",
"images/assets/decals/lolainthemirror_book.webp": "images/assets/decals/lolainthemirror_book.png",
"images/assets/decals/my-eyes-digital-painting.webp": "images/assets/decals/my-eyes-digital-painting.jpg",
"images/assets/decals/sequin_stars_01.webp": "images/assets/decals/sequin_stars_01.png",
"images/assets/decals/work_bag.webp": "images/assets/decals/work_bag.png",
"images/assets/murals/IMG_5987.webp": "images/assets/murals/IMG_5987.JPG",
"images/assets/murals/IMG_5991.webp": "images/assets/murals/IMG_5991.JPG",
"images/assets/murals/mural01_final sketch .webp": "images/assets/murals/mural01_final sketch .png",
"images/assets/murals/mural01_final.webp": "images/assets/murals/mural01_final.png",
"images/assets/murals/mural02_final.webp": "images/assets/murals/mural02_final.png",
"images/assets/murals/mural02_finalsketch.webp": "images/assets/murals/mural02_finalsketch.png",
"images/assets/wedding/wed-food-menu-web.webp": "images/assets/wedding/wed-food-menu-web.jpg",
"images/assets/wedding/wed-matchbox-iterations-web.webp": "images/assets/wedding/wed-matchbox-iterations-web.jpg",
"images/assets/wedding/wed-scope-board-web.webp": "images/assets/wedding/wed-scope-board-web.jpg",
"images/crinkled_paper.webp": "images/crinkled_paper.png",
"images/grid_paper.webp": "images/grid_paper.png",
"images/hero-me-collage.webp": "images/hero-me-collage.png",
"images/lined_paper_with_star_clip.webp": "images/lined_paper_with_star_clip.png",
"images/portfolio-home-hero-star-banner.webp": "images/portfolio-home-hero-star-banner.png",
"images/sketchbook-bg.webp": "images/sketchbook-bg.jpg",
"pics/designid-uxui.webp": "pics/designid-uxui.png",
"pics/designid-visual.webp": "pics/designid-visual.png"
};
  var SEL = '.cs-fig img, .cs-hero-img img, .cs-car-stage img, .modal-photos img, .modal-hero img, .ab-photo img, .portrait img, span.fl-tip img, .nb-polaroid img, .flatlay img[src*="receiptify"]';
  function eligible(root) {
    return [].slice.call((root || document).querySelectorAll(SEL)).filter(function (i) { return !i.closest('a, button'); });
  }
  function fullSrc(img) {
    var s = img.getAttribute('src') || '';
    var k = decodeURIComponent(s);
    var full = FULL[k] || FULL[s];
    return full ? encodeURI(full) : s;
  }

  var imgs = eligible();
  if (!imgs.length) return;
  imgs.forEach(function (i) {
    i.classList.add('lb-able');
    i.setAttribute('tabindex', '0');
    i.setAttribute('role', 'button');
    i.setAttribute('aria-label', 'Enlarge image' + (i.alt ? ': ' + i.alt : ''));
  });

  var dlg = document.createElement('dialog');
  dlg.className = 'lb';
  dlg.setAttribute('aria-label', 'Image viewer');
  dlg.innerHTML = '<button type="button" class="lb-close" aria-label="Close image">close ✕</button>' +
    '<button type="button" class="lb-nav lb-prev" aria-label="Previous image">‹</button>' +
    '<button type="button" class="lb-nav lb-next" aria-label="Next image">›</button>' +
    '<div class="lb-stage"><img class="lb-img" alt=""></div>' +
    '<p class="lb-cap"><span class="lb-alt"></span> <span class="lb-count"></span></p>';
  document.body.appendChild(dlg);
  var big = dlg.querySelector('.lb-img'), cap = dlg.querySelector('.lb-alt'), cnt = dlg.querySelector('.lb-count');
  var prev = dlg.querySelector('.lb-prev'), next = dlg.querySelector('.lb-next'), stage = dlg.querySelector('.lb-stage');
  var group = [], idx = 0, opener = null, token = 0, prevOverflow = '';

  function show(n) {
    idx = (n + group.length) % group.length;
    var src = group[idx], my = ++token;
    big.classList.remove('lb-loaded');
    dlg.classList.remove('lb-zoom');
    big.src = src.currentSrc || src.src;
    big.alt = src.alt || '';
    cap.textContent = (src.alt && src.alt.length <= 60) ? src.alt : '';
    cnt.textContent = group.length > 1 ? (idx + 1) + ' / ' + group.length : '';
    prev.hidden = next.hidden = group.length < 2;
    var f = fullSrc(src);
    if (f && f !== src.getAttribute('src')) {
      var hi = new Image();
      hi.onload = function () { if (my === token) { big.src = hi.src; big.classList.add('lb-loaded'); } };
      hi.src = f;
    } else if (!/\.webp(\?|$)/i.test(big.src)) {
      big.classList.add('lb-loaded');
    }
  }
  function open(img) {
    var scope = img.closest('dialog.modal') || document.querySelector('main') || document;
    group = eligible(scope);
    idx = group.indexOf(img); if (idx < 0) { group = [img]; idx = 0; }
    opener = img;
    prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    show(idx);
    dlg.showModal();
  }
  function close() { dlg.close(); }

  dlg.addEventListener('close', function () {
    document.documentElement.style.overflow = prevOverflow;
    big.removeAttribute('src');
    if (opener && opener.focus) { try { opener.focus({ preventScroll: true }); } catch (e) {} }
  });
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg || e.target === stage) close();
  });
  big.addEventListener('click', function () { dlg.classList.toggle('lb-zoom'); });
  dlg.querySelector('.lb-close').addEventListener('click', close);
  prev.addEventListener('click', function () { show(idx - 1); });
  next.addEventListener('click', function () { show(idx + 1); });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft' && group.length > 1) { show(idx - 1); }
    else if (e.key === 'ArrowRight' && group.length > 1) { show(idx + 1); }
  });

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('img.lb-able');
    if (t) { e.preventDefault(); open(t); }
  });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('lb-able')) {
      e.preventDefault(); open(e.target);
    }
  });
})();
