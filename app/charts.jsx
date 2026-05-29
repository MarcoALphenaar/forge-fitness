/* ============================================================================
   charts.jsx — animated SVG charts (area + trend line, sparkline, bars)
   ============================================================================ */
(function () {
  const { useRef, useEffect, useState } = React;

  // exponential moving average for smoothing fluctuations
  function ema(values, alpha = 0.35) {
    if (!values.length) return [];
    const out = [values[0]];
    for (let i = 1; i < values.length; i++) {
      out.push(alpha * values[i] + (1 - alpha) * out[i - 1]);
    }
    return out;
  }

  function buildPath(pts) {
    if (!pts.length) return '';
    // smooth cubic through points
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1], p1 = pts[i];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx} ${p0.y} ${cx} ${p1.y} ${p1.x} ${p1.y}`;
    }
    return d;
  }

  /* AreaChart: data = [{label, value}], optional trend smoothing */
  function AreaChart({ data, height = 170, smooth = false, color = 'var(--accent)', showDots = true, format = (v) => v }) {
    const wrapRef = useRef(null);
    const [w, setW] = useState(320);
    const [pathLen, setPathLen] = useState(0);
    const lineRef = useRef(null);

    useEffect(() => {
      const measure = () => { if (wrapRef.current) setW(wrapRef.current.clientWidth); };
      measure();
      const ro = new ResizeObserver(measure);
      if (wrapRef.current) ro.observe(wrapRef.current);
      return () => ro.disconnect();
    }, []);

    useEffect(() => {
      if (lineRef.current) {
        try { setPathLen(lineRef.current.getTotalLength()); } catch (e) {}
      }
    }, [w, data]);

    if (!data || data.length < 2) {
      return (
        <div className="chart-empty" ref={wrapRef}>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{window.useStore().T.emptyChart}</div>
        </div>
      );
    }

    const padX = 6, padTop = 16, padBot = 22;
    const H = height;
    const raw = data.map(d => d.value);
    const series = smooth ? ema(raw) : raw;
    const allVals = smooth ? raw.concat(series) : raw;
    let min = Math.min(...allVals), max = Math.max(...allVals);
    if (min === max) { min -= 1; max += 1; }
    const range = max - min;
    const pad = range * 0.18;
    min -= pad; max += pad;

    const xFor = (i) => padX + (i / (data.length - 1)) * (w - padX * 2);
    const yFor = (v) => padTop + (1 - (v - min) / (max - min)) * (H - padTop - padBot);

    const trendPts = series.map((v, i) => ({ x: xFor(i), y: yFor(v) }));
    const rawPts = raw.map((v, i) => ({ x: xFor(i), y: yFor(v) }));
    const linePath = buildPath(trendPts);
    const areaPath = `${linePath} L ${trendPts[trendPts.length - 1].x} ${H - padBot} L ${trendPts[0].x} ${H - padBot} Z`;
    const gid = 'g' + Math.abs(w);

    return (
      <div className="chart-wrap" ref={wrapRef}>
        <svg className="chart-svg" viewBox={`0 0 ${w} ${H}`} style={{ height: H }} preserveAspectRatio="none">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.32" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* baseline grid */}
          {[0.25, 0.5, 0.75].map(f => (
            <line key={f} x1={padX} x2={w - padX} y1={padTop + f * (H - padTop - padBot)} y2={padTop + f * (H - padTop - padBot)}
              stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
          ))}
          <path className="area-fill" d={areaPath} fill={`url(#${gid})`} />
          {/* faint raw line when smoothing */}
          {smooth && (
            <path d={buildPath(rawPts)} fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="1.4" />
          )}
          <path ref={lineRef} className="draw-path" d={linePath} fill="none"
            stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
            style={{ '--len': pathLen }} />
          {showDots && trendPts.map((p, i) => (
            (i === trendPts.length - 1) && (
              <g key={i}>
                <circle className="chart-dot" cx={p.x} cy={p.y} r="9" fill={color} opacity="0.18" style={{ animationDelay: '1s' }} />
                <circle className="chart-dot" cx={p.x} cy={p.y} r="4" fill={color} style={{ animationDelay: '1.1s' }} />
              </g>
            )
          ))}
        </svg>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, padding: '0 2px' }}>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 10.5, color: 'var(--text-3)' }}>{data[0].label}</span>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 10.5, color: 'var(--text-3)' }}>{data[data.length - 1].label}</span>
        </div>
      </div>
    );
  }

  /* Sparkline: tiny inline line */
  function Sparkline({ values, width = 80, height = 30, color = 'var(--accent)' }) {
    if (!values || values.length < 2) {
      return <svg width={width} height={height} />;
    }
    let min = Math.min(...values), max = Math.max(...values);
    if (min === max) { min -= 1; max += 1; }
    const pts = values.map((v, i) => ({
      x: (i / (values.length - 1)) * width,
      y: 4 + (1 - (v - min) / (max - min)) * (height - 8),
    }));
    return (
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <path d={buildPath(pts)} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r="3" fill={color} />
      </svg>
    );
  }

  /* MiniBars: weekly activity */
  function MiniBars({ data, height = 56, color = 'var(--accent)' }) {
    const max = Math.max(1, ...data.map(d => d.value));
    return (
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height }}>
        {data.map((d, i) => (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%' }}>
            <div style={{ flex: 1, width: '100%', display: 'flex', alignItems: 'flex-end' }}>
              <div style={{
                width: '100%',
                height: `${Math.max(6, (d.value / max) * 100)}%`,
                background: d.value > 0 ? `linear-gradient(180deg, var(--accent-2), var(--accent))` : 'var(--surface-2)',
                borderRadius: 5,
                opacity: d.value > 0 ? 1 : 0.5,
                transition: 'height .6s var(--ease-out)',
                animation: `rise .5s var(--ease-out) ${i * 0.04}s both`,
              }} />
            </div>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 9.5, color: 'var(--text-3)' }}>{d.label}</span>
          </div>
        ))}
      </div>
    );
  }

  Object.assign(window, { AreaChart, Sparkline, MiniBars, emaSmooth: ema });
})();
