(function () {
  'use strict';

  var MIN_COORD = -456;
  var MAX_COORD = 455;
  var CELL = 3;
  var NATIVE = 2736;
  var BASE_MAX_SCALE = 4;
  var EMPTY_COORD = 'x: —, z: —';

  function clamp(value, min, max) {
    return value < min ? min : value > max ? max : value;
  }

  function finiteOr(value, fallback) {
    var n = Number(value);
    return isFinite(n) ? n : fallback;
  }

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function boot() {
    var viewer = document.getElementById('viewer');
    var mapEl = document.getElementById('map');
    if (!viewer || !mapEl) return;

    var listEl = document.getElementById('list');
    var searchEl = document.getElementById('search');
    var coordEl = document.getElementById('coord');
    var plusEl = document.getElementById('plus');
    var minusEl = document.getElementById('minus');
    var resetEl = document.getElementById('reset');

    if (window.getComputedStyle(viewer).position === 'static') {
      viewer.style.position = 'relative';
    }
    viewer.style.touchAction = 'none';

    mapEl.style.position = 'absolute';
    mapEl.style.left = '0';
    mapEl.style.top = '0';
    mapEl.style.width = NATIVE + 'px';
    mapEl.style.height = NATIVE + 'px';
    mapEl.style.maxWidth = 'none';
    mapEl.style.maxHeight = 'none';
    mapEl.style.transformOrigin = '0 0';
    mapEl.style.willChange = 'transform';

    var mapImg = mapEl.tagName === 'IMG' ? mapEl : mapEl.querySelector('img');
    if (mapImg) {
      mapImg.draggable = false;
      mapImg.style.display = 'block';
      mapImg.style.userSelect = 'none';
      if (mapImg !== mapEl) {
        mapImg.style.width = '100%';
        mapImg.style.height = '100%';
        mapImg.style.maxWidth = 'none';
        mapImg.style.maxHeight = 'none';
      }
    }

    var rawBuildings = Array.isArray(window.buildings) ? window.buildings : [];
    var items = rawBuildings.map(function (b, index) {
      var n = index + 1;
      var x = clamp(finiteOr(b && b.x, 0), MIN_COORD, MAX_COORD);
      var z = clamp(finiteOr(b && b.z, 0), MIN_COORD, MAX_COORD);
      return {
        id: b && b.id !== undefined && b.id !== null ? b.id : '',
        name: b && b.name !== undefined && b.name !== null ? String(b.name) : '',
        number: n < 10 ? '0' + n : String(n),
        x: x,
        z: z,
        px: (x - MIN_COORD + 0.5) * CELL,
        py: (z - MIN_COORD + 0.5) * CELL
      };
    });

    var pins = [];
    var rows = [];
    var activeIndex = -1;

    var pinFragment = document.createDocumentFragment();
    items.forEach(function (item, index) {
      var pin = document.createElement('button');
      pin.type = 'button';
      pin.className = 'pin';
      pin.textContent = item.number;
      pin.dataset.id = String(item.id);
      pin.title = item.number + ' ' + item.name;
      pin.setAttribute('aria-label', item.number + ' ' + item.name);
      pin.style.position = 'absolute';
      pin.addEventListener('click', function (event) {
        event.stopPropagation();
        selectBuilding(index, true);
      });
      pins.push(pin);
      pinFragment.appendChild(pin);
    });
    if (mapEl.parentNode === viewer) {
      viewer.insertBefore(pinFragment, mapEl.nextSibling);
    } else {
      viewer.appendChild(pinFragment);
    }

    if (listEl) {
      listEl.textContent = '';
      var listFragment = document.createDocumentFragment();
      items.forEach(function (item, index) {
        var row = document.createElement('button');
        row.type = 'button';
        row.className = 'row';
        row.dataset.id = String(item.id);
        var num = document.createElement('span');
        num.className = 'num';
        num.textContent = item.number;
        var name = document.createElement('span');
        name.className = 'name';
        name.textContent = item.name;
        row.appendChild(num);
        row.appendChild(name);
        var coords=document.createElement('span');
        coords.style.fontSize='13px';
        coords.textContent=item.x+' / '+item.z;
        row.appendChild(coords);
        row.addEventListener('click', function () {
          selectBuilding(index, true);
        });
        rows.push(row);
        listFragment.appendChild(row);
      });
      listEl.appendChild(listFragment);
    }

    var scale = 1;
    var tx = 0;
    var ty = 0;
    var fitScale = 1;
    var minScale = 0.1;
    var maxScale = BASE_MAX_SCALE;
    var sizeW = 0;
    var sizeH = 0;
    var ready = false;
    var rafId = 0;

    function viewerPoint(clientX, clientY) {
      var rect = viewer.getBoundingClientRect();
      return {
        x: clientX - rect.left - (viewer.clientLeft || 0),
        y: clientY - rect.top - (viewer.clientTop || 0)
      };
    }

    function applyTransform() {
      mapEl.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0) scale(' + scale + ')';
      document.getElementById('zonesLayer').style.transform=mapEl.style.transform;
      for (var i = 0; i < pins.length; i++) {
        pins[i].style.transform='translate(-50%,-50%) scale('+clamp(scale*3,.57,1)+')';
        pins[i].style.left = (tx + items[i].px * scale) + 'px';
        pins[i].style.top = (ty + items[i].py * scale) + 'px';
      }
    }

    function refreshMetrics() {
      var w = viewer.clientWidth;
      var h = viewer.clientHeight;
      if (!w || !h) return;

      var oldW = sizeW;
      var oldH = sizeH;
      var worldCx = 0;
      var worldCy = 0;
      if (ready && oldW > 0 && oldH > 0) {
        worldCx = (oldW / 2 - tx) / scale;
        worldCy = (oldH / 2 - ty) / scale;
      }

      sizeW = w;
      sizeH = h;
      fitScale = Math.min(w / NATIVE, h / NATIVE);
      if (!isFinite(fitScale) || fitScale <= 0) fitScale = 1;
      minScale = fitScale;
      maxScale = Math.max(BASE_MAX_SCALE, fitScale * 8);

      if (!ready || oldW <= 0 || oldH <= 0) {
        scale = fitScale;
        tx = (w - NATIVE * scale) / 2;
        ty = (h - NATIVE * scale) / 2;
        ready = true;
      } else {
        scale = clamp(scale, minScale, maxScale);
        tx = w / 2 - worldCx * scale;
        ty = h / 2 - worldCy * scale;
      }
      applyTransform();
    }

    function cancelAnim() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function animateTo(targetTx, targetTy, targetScale, duration) {
      cancelAnim();
      if (!ready) return;
      if (duration <= 0 || prefersReducedMotion()) {
        tx = targetTx;
        ty = targetTy;
        scale = targetScale;
        applyTransform();
        return;
      }

      var startTime = null;
      var fromTx = tx;
      var fromTy = ty;
      var fromScale = scale;

      function frame(now) {
        if (startTime === null) startTime = now;
        var t = Math.min(1, (now - startTime) / duration);
        var e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        tx = fromTx + (targetTx - fromTx) * e;
        ty = fromTy + (targetTy - fromTy) * e;
        scale = fromScale + (targetScale - fromScale) * e;
        applyTransform();
        if (t < 1) {
          rafId = requestAnimationFrame(frame);
        } else {
          rafId = 0;
          tx = targetTx;
          ty = targetTy;
          scale = targetScale;
          applyTransform();
        }
      }

      rafId = requestAnimationFrame(frame);
    }

    function flyTo(item) {
      if (!ready) return;
      var targetScale = clamp(Math.max(scale, fitScale * 2.2, 0.9), minScale, maxScale);
      animateTo(
        sizeW / 2 - item.px * targetScale,
        sizeH / 2 - item.py * targetScale,
        targetScale,
        560
      );
    }

    function selectBuilding(index, scrollRow) {
      if (index < 0 || index >= items.length) return;
      activeIndex = index;
      var i;
      for (i = 0; i < pins.length; i++) {
        pins[i].classList.toggle('active', i === index);
      }
      for (i = 0; i < rows.length; i++) {
        rows[i].classList.toggle('active', i === index);
      }
      flyTo(items[index]);
      if (scrollRow && rows[index] && !rows[index].hidden) {
        try {
          rows[index].scrollIntoView({
            block: 'nearest',
            behavior: prefersReducedMotion() ? 'auto' : 'smooth'
          });
        } catch (err) {
          rows[index].scrollIntoView(false);
        }
      }
    }

    function resetView(animated) {
      if (!ready) return;
      var s = fitScale;
      var targetTx = (sizeW - NATIVE * s) / 2;
      var targetTy = (sizeH - NATIVE * s) / 2;
      if (animated) {
        animateTo(targetTx, targetTy, s, 420);
      } else {
        cancelAnim();
        scale = s;
        tx = targetTx;
        ty = targetTy;
        applyTransform();
      }
    }

    function zoomBy(factor, anchorX, anchorY) {
      if (!ready) return;
      var nextScale = clamp(scale * factor, minScale, maxScale);
      if (nextScale === scale) return;
      var ax = anchorX === undefined ? sizeW / 2 : anchorX;
      var ay = anchorY === undefined ? sizeH / 2 : anchorY;
      var worldX = (ax - tx) / scale;
      var worldY = (ay - ty) / scale;
      tx = ax - worldX * nextScale;
      ty = ay - worldY * nextScale;
      scale = nextScale;
      applyTransform();
    }

    function coordAt(clientX, clientY) {
      if (!ready) return null;
      var point = viewerPoint(clientX, clientY);
      var mapX = (point.x - tx) / scale;
      var mapY = (point.y - ty) / scale;
      if (mapX < 0 || mapX > NATIVE || mapY < 0 || mapY > NATIVE) return null;
      var x = Math.floor(mapX / CELL) + MIN_COORD;
      var z = Math.floor(mapY / CELL) + MIN_COORD;
      if (x < MIN_COORD) x = MIN_COORD;
      if (x > MAX_COORD) x = MAX_COORD;
      if (z < MIN_COORD) z = MIN_COORD;
      if (z > MAX_COORD) z = MAX_COORD;
      return { x: x, z: z };
    }

    function updateCoord(clientX, clientY) {
      if (!coordEl) return;
      var c = coordAt(clientX, clientY);
      coordEl.textContent = c ? 'x: ' + c.x + ', z: ' + c.z : EMPTY_COORD;
    }

    var pointers = new Map();
    var dragId = null;
    var lastX = 0;
    var lastY = 0;
    var pinch = null;

    function isControl(target) {
      return !!(target && target.closest && target.closest('button, a, input, textarea, select, [data-no-pan]'));
    }

    function twoPointers() {
      var arr = [];
      pointers.forEach(function (p, id) {
        arr.push({ id: id, x: p.x, y: p.y });
      });
      return arr;
    }

    function beginPinch() {
      var arr = twoPointers();
      if (arr.length < 2) {
        pinch = null;
        return;
      }
      var a = viewerPoint(arr[0].x, arr[0].y);
      var b = viewerPoint(arr[1].x, arr[1].y);
      var dx = b.x - a.x;
      var dy = b.y - a.y;
      pinch = {
        dist: Math.sqrt(dx * dx + dy * dy) || 1,
        mx: (a.x + b.x) / 2,
        my: (a.y + b.y) / 2
      };
    }

    viewer.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      if (isControl(event.target)) return;
      cancelAnim();
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      try {
        viewer.setPointerCapture(event.pointerId);
      } catch (err) {}
      if (pointers.size === 1) {
        dragId = event.pointerId;
        lastX = event.clientX;
        lastY = event.clientY;
        viewer.classList.add('dragging');
      } else if (pointers.size === 2) {
        dragId = null;
        beginPinch();
      }
      updateCoord(event.clientX, event.clientY);
      event.preventDefault();
    });

    viewer.addEventListener('pointermove', function (event) {
      updateCoord(event.clientX, event.clientY);
      var tracked = pointers.get(event.pointerId);
      if (!tracked) return;
      tracked.x = event.clientX;
      tracked.y = event.clientY;

      if (pointers.size >= 2) {
        if (!pinch) beginPinch();
        var arr = twoPointers();
        if (arr.length >= 2) {
          var a = viewerPoint(arr[0].x, arr[0].y);
          var b = viewerPoint(arr[1].x, arr[1].y);
          var dx = b.x - a.x;
          var dy = b.y - a.y;
          var dist = Math.sqrt(dx * dx + dy * dy) || 1;
          var mx = (a.x + b.x) / 2;
          var my = (a.y + b.y) / 2;
          if (pinch) {
            var nextScale = clamp(scale * (dist / pinch.dist), minScale, maxScale);
            var worldX = (pinch.mx - tx) / scale;
            var worldY = (pinch.my - ty) / scale;
            tx = mx - worldX * nextScale;
            ty = my - worldY * nextScale;
            scale = nextScale;
            applyTransform();
          }
          pinch = { dist: dist, mx: mx, my: my };
        }
      } else if (dragId === event.pointerId) {
        var moveX = event.clientX - lastX;
        var moveY = event.clientY - lastY;
        lastX = event.clientX;
        lastY = event.clientY;
        tx += moveX;
        ty += moveY;
        applyTransform();
      }
      event.preventDefault();
    });

    function endPointer(event) {
      if (!pointers.has(event.pointerId)) return;
      pointers.delete(event.pointerId);
      try {
        if (viewer.hasPointerCapture && viewer.hasPointerCapture(event.pointerId)) {
          viewer.releasePointerCapture(event.pointerId);
        }
      } catch (err) {}

      if (pointers.size === 1) {
        var remainingId = null;
        var remaining = null;
        pointers.forEach(function (p, id) {
          remainingId = id;
          remaining = p;
        });
        dragId = remainingId;
        if (remaining) {
          lastX = remaining.x;
          lastY = remaining.y;
        }
        pinch = null;
      } else if (pointers.size === 0) {
        dragId = null;
        pinch = null;
        viewer.classList.remove('dragging');
      } else {
        beginPinch();
      }
    }

    viewer.addEventListener('pointerup', endPointer);
    viewer.addEventListener('pointercancel', endPointer);
    viewer.addEventListener('lostpointercapture', endPointer);

    viewer.addEventListener('pointerleave', function (event) {
      if (!pointers.has(event.pointerId) && coordEl) {
        coordEl.textContent = EMPTY_COORD;
      }
    });

    viewer.addEventListener('wheel', function (event) {
      event.preventDefault();
      cancelAnim();
      var dy = event.deltaY;
      if (event.deltaMode === 1) dy *= 16;
      else if (event.deltaMode === 2) dy *= sizeH || 400;
      var factor = clamp(Math.exp(-dy * 0.0015), 0.5, 2);
      var p = viewerPoint(event.clientX, event.clientY);
      zoomBy(factor, p.x, p.y);
    }, { passive: false });

    function itemMatches(item, q) {
      if (!q) return true;
      if (item.name.toLowerCase().indexOf(q) !== -1) return true;
      if (String(item.id).toLowerCase().indexOf(q) !== -1) return true;
      if (item.number.indexOf(q) !== -1) return true;
      return false;
    }

    function applyFilter() {
      if (!searchEl) return;
      var q = searchEl.value.trim().toLowerCase();
      for (var i = 0; i < rows.length; i++) {
        rows[i].hidden = !itemMatches(items[i], q);
      }
    }

    if (searchEl) {
      searchEl.addEventListener('input', applyFilter);
      searchEl.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
          event.preventDefault();
          applyFilter();
          for (var i = 0; i < items.length; i++) {
            if (rows.length && rows[i] && !rows[i].hidden) {
              selectBuilding(i, true);
              break;
            }
          }
        } else if (event.key === 'Escape') {
          searchEl.value = '';
          applyFilter();
        }
      });
    }

    if (plusEl) {
      plusEl.addEventListener('click', function () {
        cancelAnim();
        zoomBy(1.35);
      });
    }
    if (minusEl) {
      minusEl.addEventListener('click', function () {
        cancelAnim();
        zoomBy(1 / 1.35);
      });
    }
    if (resetEl) {
      resetEl.addEventListener('click', function () {
        resetView(true);
      });
    }

    if (coordEl) coordEl.textContent = EMPTY_COORD;

    function handleResize() {
      cancelAnim();
      refreshMetrics();
    }

    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(handleResize).observe(viewer);
    } else {
      window.addEventListener('resize', handleResize);
    }

    refreshMetrics();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
