/* Header nav behavior: hover + click dropdowns on desktop, hamburger accordion on mobile, full keyboard support.
   No framework. Without JS the menu still works (see the <noscript> rules and the plain links). */
(function () {
  var nav = document.getElementById('site-nav'), toggle = document.querySelector('.nav-toggle');
  if (!nav || !toggle) return;
  var items = [].slice.call(nav.querySelectorAll('.nav-item.has-dd'));
  var desk = window.matchMedia('(min-width:1141px)'), hoverOK = window.matchMedia('(hover:hover)');
  var timers = new WeakMap();

  function setOpen(li, on) {
    var b = li.querySelector('.nav-btn');
    li.classList.toggle('open', on); b.setAttribute('aria-expanded', on ? 'true' : 'false');
  }
  function closeAll(except) { items.forEach(function (li) { if (li !== except) setOpen(li, false); }); }
  function setMenu(on) {
    nav.classList.toggle('open', on); toggle.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (!on) closeAll();
  }

  toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });

  items.forEach(function (li) {
    var btn = li.querySelector('.nav-btn');
    btn.addEventListener('click', function () {
      // On desktop the pointer has usually just opened this menu by hovering: a click then keeps it open (pins it) instead of closing it.
      var on = li._byHover ? true : !li.classList.contains('open'); li._byHover = false; closeAll(li); setOpen(li, on);
    });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault(); closeAll(li); setOpen(li, true);
        var a = li.querySelector('.dd a'); if (a) a.focus();
      }
    });
    li.addEventListener('mouseenter', function () {
      if (!(desk.matches && hoverOK.matches)) return;
      clearTimeout(timers.get(li)); closeAll(li); if (!li.classList.contains('open')) li._byHover = true; setOpen(li, true);
    });
    li.addEventListener('mouseleave', function () {
      if (!(desk.matches && hoverOK.matches)) return;
      li._byHover = false; timers.set(li, setTimeout(function () { setOpen(li, false); }, 180));
    });
    li.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      if (e.target === btn) return;
      var links = [].slice.call(li.querySelectorAll('.dd a')), i = links.indexOf(document.activeElement);
      if (i < 0) return; e.preventDefault();
      links[(i + (e.key === 'ArrowDown' ? 1 : links.length - 1)) % links.length].focus();
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = items.filter(function (li) { return li.classList.contains('open'); });
    if (open.length) {
      var li = open[0], hadFocus = li.contains(document.activeElement);
      closeAll(); if (hadFocus) li.querySelector('.nav-btn').focus();
    } else if (nav.classList.contains('open')) { setMenu(false); toggle.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (!nav.contains(e.target) && !toggle.contains(e.target)) { closeAll(); if (!desk.matches) setMenu(false); }
  });
  nav.addEventListener('focusout', function (e) {
    var to = e.relatedTarget; if (!to || !desk.matches) return;   // desktop only: on mobile a closing panel would shift the layout between mousedown and mouseup
    items.forEach(function (li) { if (li.classList.contains('open') && !li.contains(to)) setOpen(li, false); });
  });
  (desk.addEventListener ? desk.addEventListener.bind(desk, 'change') : desk.addListener.bind(desk))(function () { setMenu(false); });
})();
