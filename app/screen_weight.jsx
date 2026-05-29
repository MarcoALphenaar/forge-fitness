/* ============================================================================
   screen_weight.jsx — daily bodyweight logging + trend chart + history
   ============================================================================ */
(function () {
  const { useState, useMemo } = React;

  function Weight() {
    const store = window.useStore();
    const { data, T, lang, unit } = store;
    const { toDisplayW, CountUp, AreaChart, Ico, relDay, WeightSheet } = window;
    const [sheet, setSheet] = useState(false);

    const bw = data.bodyweight;
    const cur = bw.length ? bw[bw.length - 1] : null;
    const start = bw.length ? bw[0] : null;
    const totalDelta = cur && start && bw.length > 1 ? cur.weight - start.weight : null;

    const last7 = bw.slice(-7);
    const avg7 = last7.length ? last7.reduce((a, b) => a + b.weight, 0) / last7.length : null;

    const loggedToday = bw.some(b => b.date === window.todayISO());

    const chart = bw.map(b => ({
      label: new Date(b.date + 'T00:00:00').toLocaleDateString(lang, { day: 'numeric', month: 'short' }),
      value: toDisplayW(b.weight, unit),
    }));

    // history with per-day delta
    const history = useMemo(() => {
      return bw.slice().reverse().map((b, idx, arr) => {
        const prev = arr[idx + 1];
        return { ...b, delta: prev ? b.weight - prev.weight : null };
      });
    }, [bw]);

    return (
      <div className="screen page scroll">
        <div className="app-header rise">
          <div>
            <div className="eyebrow">{T.weight}</div>
            <h1 className="h-title">{T.bodyweight}</h1>
          </div>
        </div>

        {/* hero current weight */}
        <div className="card rise fade-up-1" style={{ textAlign: 'center', padding: '26px 18px', marginBottom: 12, background: 'linear-gradient(160deg, var(--accent-soft), transparent 70%)', borderColor: 'var(--accent-line)' }}>
          <div className="eyebrow" style={{ marginBottom: 10 }}>{T.currentWeight}</div>
          {cur ? (
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 6 }}>
              <span className="num" style={{ fontSize: 56, fontWeight: 700, lineHeight: 1, letterSpacing: '-0.03em' }}>
                <CountUp value={toDisplayW(cur.weight, unit)} decimals={1} />
              </span>
              <span style={{ fontSize: 22, color: 'var(--text-2)', fontWeight: 500 }}>{unit}</span>
            </div>
          ) : (
            <div style={{ color: 'var(--text-3)', fontSize: 16, padding: '12px 0' }}>{T.noWeightYet}</div>
          )}
          {totalDelta != null && (
            <div style={{ marginTop: 10, fontFamily: 'var(--mono)', fontSize: 12.5 }} className={totalDelta < 0 ? 'delta-up' : totalDelta > 0 ? 'delta-down' : 'delta-flat'}>
              {totalDelta > 0 ? '+' : ''}{(toDisplayW(cur.weight, unit) - toDisplayW(start.weight, unit)).toFixed(1)} {unit} {T.sinceStart}
            </div>
          )}
          <button className="btn btn-primary btn-block" style={{ marginTop: 18 }} onClick={() => setSheet(true)}>
            <Ico.scale width="20" height="20" /> {loggedToday ? T.edit : T.logToday}
          </button>
        </div>

        {/* stats */}
        {bw.length > 0 && (
          <div className="stat-grid rise fade-up-2" style={{ marginBottom: 12 }}>
            <div className="stat">
              <div className="stat-label">{T.bw7}</div>
              <div className="stat-value num">{avg7 != null ? toDisplayW(avg7, unit).toFixed(1) : '—'}<span className="stat-unit">{unit}</span></div>
            </div>
            <div className="stat">
              <div className="stat-label">{T.weighIns}</div>
              <div className="stat-value num">{bw.length}</div>
              <div className="stat-foot">{T.logged}</div>
            </div>
          </div>
        )}

        {/* trend chart */}
        {bw.length >= 2 && (
          <div className="card rise fade-up-3" style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <div className="section-label" style={{ margin: 0 }}>{T.trend}</div>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 10.5, color: 'var(--text-3)' }}>{T.last7}</span>
            </div>
            <div style={{ marginTop: 12 }}>
              <AreaChart data={chart} smooth height={180} />
            </div>
          </div>
        )}

        {/* history */}
        {history.length > 0 && (
          <div className="rise fade-up-4">
            <div className="section-label">{T.history}</div>
            <div className="list">
              {history.map(b => (
                <div className="row" key={b.date}>
                  <div className="row-icon" style={{ color: 'var(--text-2)' }}><Ico.cal width="18" height="18" /></div>
                  <div className="row-main">
                    <div className="row-title num">{toDisplayW(b.weight, unit).toFixed(1)} {unit}</div>
                    <div className="row-sub">{new Date(b.date + 'T00:00:00').toLocaleDateString(lang, { weekday: 'short', day: 'numeric', month: 'short' })} · {relDay(b.date, lang)}</div>
                  </div>
                  {b.delta != null && b.delta !== 0 && (
                    <div className="row-end num" style={{ fontFamily: 'var(--mono)', fontSize: 12.5 }}>
                      <span className={b.delta < 0 ? 'delta-up' : 'delta-down'}>
                        {b.delta > 0 ? '+' : ''}{(toDisplayW(b.weight, unit) - toDisplayW(b.weight - b.delta, unit)).toFixed(1)}
                      </span>
                    </div>
                  )}
                  <button className="btn-icon" style={{ width: 34, height: 34, color: 'var(--text-3)', flex: 'none' }}
                    onClick={() => { if (confirm(T.confirmDel + '?')) store.actions.logWeight && deleteW(store, b.date); }}>
                    <Ico.trash width="16" height="16" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {sheet && <WeightSheet onClose={() => setSheet(false)} />}
      </div>
    );
  }

  function deleteW(store, date) {
    store.setData(d => ({ ...d, bodyweight: d.bodyweight.filter(b => b.date !== date) }));
  }

  /* Shared weight-entry sheet (also used by daily prompt) */
  function WeightSheet({ onClose, prompt }) {
    const store = window.useStore();
    const { T, unit, data } = store;
    const { Sheet, Stepper, Ico, toDisplayW, fromDisplayW } = window;
    const bw = data.bodyweight;
    const lastW = bw.length ? toDisplayW(bw[bw.length - 1].weight, unit) : (unit === 'lbs' ? 165 : 75);
    const [w, setW] = useState(lastW);
    const step = unit === 'lbs' ? 0.2 : 0.1;
    const save = () => {
      store.actions.logWeight(fromDisplayW(w, unit));
      store.actions.dismissPrompt();
      store.showToast(T.saved);
      onClose();
    };
    return (
      <Sheet title={prompt ? T.weighInTitle : T.bodyweight} onClose={onClose}>
        {prompt && <p style={{ color: 'var(--text-2)', fontSize: 14, margin: '0 0 18px' }}>{T.weighInQ}</p>}
        <div className="field" style={{ marginBottom: 18 }}>
          <label>{T.bodyweight} ({unit})</label>
          <Stepper value={w} onChange={setW} step={step} unit={unit} min={20} max={400} />
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {prompt && <button className="btn" style={{ flex: 1 }} onClick={() => { store.actions.dismissPrompt(); onClose(); }}>{T.skip}</button>}
          <button className="btn btn-primary" style={{ flex: 2 }} onClick={save}><Ico.check width="20" height="20" /> {T.save}</button>
        </div>
      </Sheet>
    );
  }

  Object.assign(window, { Weight, WeightSheet });
})();
