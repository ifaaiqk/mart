const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function tilt(e) {
  if (calm() || e.pointerType === 'touch') return;
  const el = e.currentTarget, r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  el.style.setProperty('--rx', `${(.5 - y) * 10}deg`);
  el.style.setProperty('--ry', `${(x - .5) * 12}deg`);
  el.style.setProperty('--gx', `${x * 100}%`);
  el.style.setProperty('--gy', `${y * 100}%`);
}
export const untilt = e => ['--rx', '--ry'].forEach(p => e.currentTarget.style.removeProperty(p));

export function fly(button) {
  const img = button.closest('article').querySelector('img'), cart = document.querySelector('#bag');
  if (calm() || !cart) return;
  const a = img.getBoundingClientRect(), b = cart.getBoundingClientRect(), c = img.cloneNode();
  Object.assign(c.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', zIndex: 20, pointerEvents: 'none' });
  document.body.append(c);
  const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
  c.animate([
    { transform: 'none' },
    { transform: `translate(${dx * .4}px,${dy * .4 - 120}px) scale(.5) rotate(-8deg)`, offset: .45 },
    { transform: `translate(${dx}px,${dy}px) scale(.05) rotate(12deg)`, opacity: .3 },
  ], { duration: 850, easing: 'cubic-bezier(.45,0,.3,1)' }).onfinish = () => {
    c.remove();
    cart.animate([{ scale: 1 }, { scale: 1.3 }, { scale: .92 }, { scale: 1 }], 450);
  };
}
