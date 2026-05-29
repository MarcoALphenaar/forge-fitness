/* ============================================================================
   screen_dashboard.jsx
   ============================================================================ */
(function () {
  const { useMemo } = React;

  function weekKey(iso) {
    const d = new Date(iso + 'T00:00:00');
    const day = (d.getDay() + 6) % 7; // monday=0
    d.setDate(d.getDate() - day);
    return d.toISOString().slice(0, 10);
  }
  function isoNDaysAgo(n) {
    const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
  }

  function Dashboard({ onNav }) {
    const { data, T, lang, unit, actions } = window.useStore();
    const { toDisplayW, CountUp, AreaChart, MiniBars, Ico, relDay, streakCount, prFor } = window;

    const hasAny = data.sessions.length > 0 || data.bodyweight.length > 0;

    const bw = data.bodyweight;
    const curW = bw.length ? bw[bw.length - 1].weight : null;
    const prevW = bw.length > 1 ? bw[bw.length - 2].weight : null;
    const wDelta = curW != null && prevW != null ? curW - prevW : null;

    // 7-day avg
    const last7 = bw.slice(-7);
    const avg7 = last7.length ? last7.reduce((a, b) => a + b.weight, 0) / last7.length : null;

    const streak = streakCount(data);

    // volume this week vs last week
    const { thisVol, lastVol, weekBars } = useMemo(() => {
      const thisWk = weekKey(window.todayISO());
      const lastWkDate = (() => { const d = new Date(thisWk + 'T00:00:00'); d.setDate(d.getDate() - 7); return d.toISOString().slice(0,10); })();
      let tv = 0, lv = 0;
      data.sessions.forEach(s => {
        const vol = s.weight * s.reps.reduce((a, b) => a + b, 0);
        const wk = weekKey(s.date);
        if (wk === thisWk) tv += vol;
        else if (wk === lastWkDate) lv += vol;
      });
      // last 7 days activity bars (sessions count per day)
      const labels = lang === 'nl' ? ['M','D','W','D','V','Z','Z'] : ['M','T','W','T','F','S','S'];
      const bars = [];
      for (let i = 6; i >= 0; i--) {
        const iso = isoNDaysAgo(i);
        const cnt = data.sessions.filter(s => s.date === iso).length;
        const d = new Date(iso + 'T00:00:00');
        bars.push({ label: labels[(d.getDay() + 6) % 7], value: cnt });
      }
      return { thisVol: tv, lastVol: lv, weekBars: bars };
    }, [data.sessions, lang]);

    const volDelta = lastVol > 0 ? Math.round(((thisVol - lastVol) / lastVol) * 100) : null;
    const sessionsThisWeek = data.sessions.filter(s => weekKey(s.date) === weekKey(window.todayISO())).length;

    // PRs: top exercises by est 1RM
    const prs = useMemo(() => {
      return data.exercises.map(ex => {
        const { est1rm, topWeight } = prFor(data, ex.id);
        return { ex, est1rm, topWeight };
      }).filter(p => p.topWeight > 0)
        .sort((a, b) => b.est1rm - a.est1rm)
        .slice(0, 3);
    }, [data]);

    // bodyweight chart data
    const bwChart = bw.map(b => ({
      label: new Date(b.date + 'T00:00:00').toLocaleDateString(lang, { day: 'numeric', month: 'short' }),
      value: toDisplayW(b.weight, unit),
    }));

    // recent activity feed
    const recent = useMemo(() => {
      const items = [];
      data.sessions.forEach(s => {
        const ex = data.exercises.find(e => e.id === s.exerciseId);
        if (ex) items.push({ type: 'session', date: s.date, ex, s });
      });
      return items.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
    }, [data]);

    const hour = new Date().getHours();
    const greet = hour < 12 ? T.goodMorning : hour < 18 ? T.goodAfternoon : T.goodEvening;
    const dateStr = new Date().toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' });

    return (
      <div className="screen page scroll">
        <div className="app-header rise">
          <div>
            <div className="eyebrow greet-day">{dateStr}</div>
            <h1 className="h-title">{greet}</h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 999, background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <span className="flame"><Ico.flame width="16" height="16" style={{ color: 'var(--accent)' }} /></span>
            <span className="num" style={{ fontWeight: 700, fontSize: 16 }}>{streak}</span>
          </div>
        </div>

        {!hasAny && <Welcome onNav={onNav} />}

        {hasAny && (
          <>
            {/* hero stats */}
            <div className="stat-grid rise fade-up-1" style={{ marginBottom: 12 }}>
              <div className="stat accent">
                <div className="stat-label">{T.currentWeight}</div>
                <div className="stat-value num">
                  {curW != null ? <CountUp value={toDisplayW(curW, unit)} decimals={1} /> : '—'}
                  <span className="stat-unit">{unit}</span>
                </div>
                <div className="stat-foot">
                  {wDelta != null ? (
                    <span className={wDelta < 0 ? 'delta-up' : wDelta > 0 ? 'delta-down' : 'delta-flat'}>
                      {wDelta > 0 ? '+' : ''}{(toDisplayW(Math.abs(curW), unit) - toDisplayW(Math.abs(prevW), unit)).toFixed(1)} {unit}
                    </span>
                  ) : <span className="delta-flat">{T.logToday}</span>}
                </div>
              </div>
              <div className="stat">
                <div className="stat-label">{T.thisWeek}</div>
                <div className="stat-value num"><CountUp value={sessionsThisWeek} /></div>
                <div className="stat-foot">{sessionsThisWeek === 1 ? T.session : T.sessions}</div>
              </div>
            </div>

            {/* bodyweight chart */}
            <div className="card rise fade-up-2" style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                <div>
                  <div className="section-label" style={{ margin: 0 }}>{T.bodyweight}</div>
                  {avg7 != null && (
                    <div style={{ fontSize: 12.5, color: 'var(--text-2)', marginTop: 6, fontFamily: 'var(--mono)' }}>
                      {T.bw7}: {toDisplayW(avg7, unit).toFixed(1)} {unit}
                    </div>
                  )}
                </div>
                <button className="chip" onClick={() => onNav('weight')} style={{ height: 32, padding: '0 12px', fontSize: 12 }}>{T.viewAll}</button>
              </div>
              <div style={{ marginTop: 10 }}>
                <AreaChart data={bwChart} smooth height={160} format={(v) => v + ' ' + unit} />
              </div>
            </div>

            {/* weekly activity + volume */}
            <div className="card rise fade-up-3" style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
                <div className="section-label" style={{ margin: 0 }}>{T.activity}</div>
                <div style={{ textAlign: 'right' }}>
                  <span className="num" style={{ fontWeight: 700, fontSize: 17 }}>{Math.round(thisVol).toLocaleString()}</span>
                  <span style={{ color: 'var(--text-2)', fontSize: 12, marginLeft: 4 }}>{unit} {T.volume.toLowerCase()}</span>
                  {volDelta != null && (
                    <span className={'num ' + (volDelta >= 0 ? 'delta-up' : 'delta-down')} style={{ fontSize: 11.5, marginLeft: 8, fontFamily: 'var(--mono)' }}>
                      {volDelta >= 0 ? '+' : ''}{volDelta}%
                    </span>
                  )}
                </div>
              </div>
              <MiniBars data={weekBars} />
            </div>

            {/* PRs */}
            {prs.length > 0 && (
              <div className="rise fade-up-4" style={{ marginBottom: 12 }}>
                <div className="section-label" style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Ico.trophy width="14" height="14" style={{ color: 'var(--accent)' }} /> {T.personalRecords}
                </div>
                <div className="list">
                  {prs.map(({ ex, est1rm, topWeight }, i) => (
                    <div className="row" key={ex.id} style={{ animationDelay: `${0.2 + i * 0.05}s` }}>
                      <div className="row-icon">{(data.groups.find(g => g.id === ex.groupId) || {}).icon || '••'}</div>
                      <div className="row-main">
                        <div className="row-title">{ex[lang]}</div>
                        <div className="row-sub">{T.est1rm}: {toDisplayW(est1rm, unit).toFixed(1)} {unit}</div>
                      </div>
                      <div className="row-end">
                        <div className="num" style={{ fontWeight: 700, fontSize: 18 }}>{toDisplayW(topWeight, unit)}</div>
                        <div style={{ fontSize: 10.5, color: 'var(--text-3)', fontFamily: 'var(--mono)' }}>{unit} {T.heaviest.toLowerCase()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* recent activity */}
            {recent.length > 0 && (
              <div className="rise fade-up-5">
                <div className="section-label">{T.recent}</div>
                <div className="list">
                  {recent.map(({ ex, s }) => (
                    <div className="row" key={s.id} onClick={() => onNav('training', ex.groupId, ex.id)}>
                      <div className="row-icon" style={{ color: 'var(--text-2)' }}><Ico.dumbbell width="20" height="20" /></div>
                      <div className="row-main">
                        <div className="row-title">{ex[lang]}</div>
                        <div className="row-sub">{s.reps.length}×{s.reps.join('·')} {T.repsShort} @ {toDisplayW(s.weight, unit)}{unit}</div>
                      </div>
                      <div className="row-end" style={{ fontFamily: 'var(--mono)', fontSize: 11.5, color: 'var(--text-3)' }}>
                        {relDay(s.date, lang)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  function Welcome({ onNav }) {
    const { T } = window.useStore();
    const { Ico } = window;
    return (
      <div className="card rise" style={{ padding: 28, textAlign: 'center', marginTop: 8 }}>
        <div style={{ width: 72, height: 72, borderRadius: 24, margin: '0 auto 18px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(180deg, var(--accent-2), var(--accent))', boxShadow: '0 12px 36px -8px var(--accent-glow)' }}>
          <Ico.bolt width="36" height="36" style={{ color: 'var(--accent-ink)' }} />
        </div>
        <div className="eyebrow" style={{ marginBottom: 6 }}>{T.welcome} FORGE</div>
        <h2 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 8px', letterSpacing: '-0.02em' }}>{T.todayPlan}</h2>
        <p style={{ color: 'var(--text-2)', fontSize: 14, lineHeight: 1.55, margin: '0 0 22px', maxWidth: 280, marginInline: 'auto' }}>{T.welcomeSub}</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button className="btn btn-primary btn-block" onClick={() => onNav('training')}><Ico.dumbbell width="20" height="20" /> {T.startTraining}</button>
          <button className="btn btn-block" onClick={() => onNav('weight')}><Ico.scale width="20" height="20" /> {T.logWeight}</button>
        </div>
      </div>
    );
  }

  window.Dashboard = Dashboard;
})();
