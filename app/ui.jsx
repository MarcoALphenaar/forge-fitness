/* ============================================================================
   ui.jsx — shared components & icons
   ============================================================================ */
(function () {
  const { useState, useEffect, useRef, useCallback } = React;

  /* --------------------------------------------------------------- icons */
  const Ico = {
    dash: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><rect x="3" y="3" width="7.5" height="9" rx="2" stroke="currentColor" strokeWidth="1.7"/><rect x="3" y="15" width="7.5" height="6" rx="2" stroke="currentColor" strokeWidth="1.7"/><rect x="13.5" y="3" width="7.5" height="6" rx="2" stroke="currentColor" strokeWidth="1.7"/><rect x="13.5" y="12" width="7.5" height="9" rx="2" stroke="currentColor" strokeWidth="1.7"/></svg>,
    dumbbell: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M6.5 9v6M4 10.5v3M17.5 9v6M20 10.5v3M6.5 12h11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>,
    scale: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><rect x="3.5" y="4.5" width="17" height="15" rx="3" stroke="currentColor" strokeWidth="1.7"/><path d="M9 8.5h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/><path d="M12 8.5v3.5M12 12l2.5-1.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    gear: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7"/><path d="M12 2.5v2.5M12 19v2.5M21.5 12H19M5 12H2.5M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8M18.7 18.7l-1.8-1.8M7.1 7.1L5.3 5.3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>,
    plus: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg>,
    minus: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg>,
    chev: (p) => <svg viewBox="0 0 24 24" fill="none" width="18" height="18" {...p}><path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    back: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    close: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
    trash: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M4 7h16M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M6 7l1 13a1 1 0 001 1h8a1 1 0 001-1l1-13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    flame: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M12 3s5 4 5 9a5 5 0 01-10 0c0-1.5.6-2.8 1.3-3.7C8.7 9.6 9 11 10 11c0-2 .8-5 2-8z" fill="currentColor"/></svg>,
    trophy: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M7 4h10v4a5 5 0 01-10 0V4z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="M7 6H4.5a2.5 2.5 0 002.5 2.5M17 6h2.5a2.5 2.5 0 01-2.5 2.5M9.5 14h5l.5 3h-6l.5-3zM8 20h8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    up: (p) => <svg viewBox="0 0 24 24" fill="none" width="14" height="14" {...p}><path d="M12 19V6M6 11l6-6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    down: (p) => <svg viewBox="0 0 24 24" fill="none" width="14" height="14" {...p}><path d="M12 5v13M6 13l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    check: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M5 12.5l4.5 4.5L19 6.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    bolt: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" fill="currentColor"/></svg>,
    download: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M12 4v11M8 11l4 4 4-4M5 19h14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    upload: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M12 16V5M8 9l4-4 4 4M5 19h14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    cal: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><rect x="3.5" y="5" width="17" height="15" rx="3" stroke="currentColor" strokeWidth="1.7"/><path d="M3.5 9.5h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>,
    pencil: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M5 19l1-4L16 5l3 3L9 18l-4 1z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/></svg>,
  };

  /* ----------------------------------------------------------- count-up */
  function CountUp({ value, decimals = 0, duration = 800, className }) {
    const [disp, setDisp] = useState(0);
    const prev = useRef(0);
    useEffect(() => {
      const from = prev.current, to = Number(value) || 0;
      const start = performance.now();
      let raf;
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const e = 1 - Math.pow(1 - t, 3);
        setDisp(from + (to - from) * e);
        if (t < 1) raf = requestAnimationFrame(tick);
        else prev.current = to;
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    }, [value, duration]);
    const txt = decimals > 0
      ? disp.toFixed(decimals)
      : Math.round(disp).toString();
    return <span className={className}>{txt}</span>;
  }

  /* ----------------------------------------------------------- segmented */
  function Segmented({ options, value, onChange }) {
    const ref = useRef(null);
    const [thumb, setThumb] = useState({ left: 0, width: 0 });
    const idx = options.findIndex(o => o.value === value);
    useEffect(() => {
      const el = ref.current;
      if (!el) return;
      const btn = el.querySelectorAll('button')[idx];
      if (btn) setThumb({ left: btn.offsetLeft, width: btn.offsetWidth });
    }, [idx, options.length]);
    return (
      <div className="segmented" ref={ref}>
        <span className="seg-thumb" style={{ transform: `translateX(${thumb.left - 4}px)`, width: thumb.width }} />
        {options.map(o => (
          <button key={o.value} data-on={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>
        ))}
      </div>
    );
  }

  /* ----------------------------------------------------------- stepper */
  function Stepper({ value, onChange, step = 1, min = 0, max = 9999, unit }) {
    const fmt = (v) => (Math.round(v * 100) / 100).toString();
    return (
      <div className="stepper">
        <button onClick={() => onChange(Math.max(min, Math.round((value - step) * 100) / 100))} aria-label="minus"><Ico.minus width="22" height="22"/></button>
        <div className="stepper-val num">{fmt(value)}{unit && <small>{unit}</small>}</div>
        <button onClick={() => onChange(Math.min(max, Math.round((value + step) * 100) / 100))} aria-label="plus"><Ico.plus width="22" height="22"/></button>
      </div>
    );
  }

  /* ----------------------------------------------------------- sheet */
  function Sheet({ title, onClose, children, headRight }) {
    useEffect(() => {
      const onKey = (e) => { if (e.key === 'Escape') onClose(); };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);
    return (
      <>
        <div className="scrim" onClick={onClose} />
        <div className="sheet" role="dialog">
          <div className="sheet-grip" />
          {title && (
            <div className="sheet-head">
              <div className="sheet-title">{title}</div>
              {headRight || <button className="btn-icon" onClick={onClose} style={{ background: 'var(--surface-2)' }}><Ico.close width="20" height="20"/></button>}
            </div>
          )}
          <div className="sheet-body">{children}</div>
        </div>
      </>
    );
  }

  /* ----------------------------------------------------------- toast */
  function ToastHost() {
    const { toast } = window.useStore();
    if (!toast) return null;
    return <div className="toast"><Ico.check width="16" height="16" style={{ color: 'var(--accent)' }}/> {toast}</div>;
  }

  /* ------------------------------------------------------- press wrapper */
  function Pressable({ as = 'button', className = '', children, ...rest }) {
    return React.createElement(as, { className, ...rest }, children);
  }

  Object.assign(window, { Ico, CountUp, Segmented, Stepper, Sheet, ToastHost, Pressable });
})();
