import { useEffect, useRef, useState } from 'react';
export const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

/** Width of an element, kept up to date. */
export function useWidth<T extends Element>() {
  const ref = useRef<T>(null); const [w, setW] = useState(0);
  useEffect(() => { const el = ref.current!; const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); setW(el.clientWidth); return () => ro.disconnect(); }, []);
  return [ref, w] as const;
}
/** Adds .in to every [data-reveal] element as it enters the screen. */
export function useReveal(dep: unknown) {
  useEffect(() => {
    const els = document.querySelectorAll('[data-reveal]:not(.in)');
    if (calm()) { els.forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
    els.forEach((e) => io.observe(e)); return () => io.disconnect();
  }, [dep]);
}
/** Writes scroll progress of an element (0 to 1 through the viewport) to the --p variable. */
export function useProgress<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current!; if (calm()) { el.style.setProperty('--p', '1'); return; }
    let q = 0; const f = () => { q = 0; const b = el.getBoundingClientRect(); el.style.setProperty('--p', Math.max(0, Math.min(1, (innerHeight * 0.92 - b.top) / (innerHeight * 0.62))).toFixed(3)); };
    const s = () => { if (!q) q = requestAnimationFrame(f); }; f(); addEventListener('scroll', s, { passive: true }); addEventListener('resize', s);
    return () => { removeEventListener('scroll', s); removeEventListener('resize', s); cancelAnimationFrame(q); };
  }, []);
  return ref;
}
