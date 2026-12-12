/* About page: drag the flat-lay items around; click the bag to spill everything out again */
(function () {
  var lay = document.querySelector('.ab-stage .flatlay');
  if (!lay) return;
  var items = [].slice.call(lay.querySelectorAll('.fl, .fl-tip'));
  var bag = lay.querySelector('.fl-shake');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var desktop = window.matchMedia('(min-width: 821px)');
  var zTop = 20, drag = null, justDragged = false, spillTimer = 0;

  items.forEach(function (el) {
    el.setAttribute('draggable', 'false');
    el.querySelectorAll('img').forEach(function (i) { i.setAttribute('draggable', 'false'); });
    el.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });

  function get(el, n) { return parseFloat(el.style.getPropertyValue(n)) || 0; }
  function unit() { return lay.getBoundingClientRect().width / 1060; }

  lay.addEventListener('pointerdown', function (e) {
    if (!desktop.matches || e.button !== 0 || e.pointerType === 'touch') { justDragged = false; return; }
    var el = e.target.closest('.fl, .fl-tip');
    if (!el || !lay.contains(el)) return;
    justDragged = false;
    var r = el.getBoundingClientRect(), L = lay.getBoundingClientRect();
    drag = { el: el, id: e.pointerId, x0: e.clientX, y0: e.clientY, px: get(el, '--px'), py: get(el, '--py'),
             cx: r.left + r.width / 2, cy: r.top + r.height / 2, L: L, u: L.width / 1060, moved: false };
  });

  lay.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < 5) return;
      drag.moved = true;
      try { drag.el.setPointerCapture(drag.id); } catch (err) {}
      drag.el.style.zIndex = ++zTop;
      drag.el.classList.add('is-drag');
      lay.classList.add('fl-dragging');
    }
    // keep the item's centre near the flat-lay area
    var pad = 110, L = drag.L;
    var nx = Math.min(Math.max(drag.cx + dx, L.left - pad), L.right + pad) - drag.cx;
    var ny = Math.min(Math.max(drag.cy + dy, L.top - pad), L.bottom + pad) - drag.cy;
    drag.el.style.setProperty('--px', (drag.px + nx / drag.u).toFixed(2));
    drag.el.style.setProperty('--py', (drag.py + ny / drag.u).toFixed(2));
  });

  function end(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    if (drag.moved) { justDragged = true; drag.el.classList.remove('is-drag'); lay.classList.remove('fl-dragging'); }
    drag = null;
  }
  lay.addEventListener('pointerup', end);
  lay.addEventListener('pointercancel', end);

  // a drag is not a click: no link jumps, no image viewer, no bag spill
  lay.addEventListener('click', function (e) {
    if (justDragged) { justDragged = false; e.preventDefault(); e.stopPropagation(); return; }
    if (bag && e.target.closest('.fl-shake') === bag) spill();
  }, true);

  function resetPositions() {
    items.forEach(function (el) { el.style.removeProperty('--px'); el.style.removeProperty('--py'); el.style.removeProperty('z-index'); });
  }

  function spill() {
    clearTimeout(spillTimer);
    resetPositions();
    if (reduce || !lay.classList.contains('done') && !lay.classList.contains('in')) return;
    // put everything back in the bag, then let it spill out again
    lay.classList.remove('in', 'done');
    lay.classList.add('pre');
    void lay.offsetWidth;
    lay.classList.remove('pre');
    lay.classList.add('in');
    spillTimer = setTimeout(function () { lay.classList.add('done'); }, 5600);
  }
})();
