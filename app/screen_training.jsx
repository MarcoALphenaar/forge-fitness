/* ============================================================================
   screen_training.jsx — muscle groups, exercises, session logging, overload
   ============================================================================ */
(function () {
  const { useState, useMemo, useEffect } = React;

  function Training({ initial, clearInitial }) {
    const store = window.useStore();
    const { data, T, lang } = store;
    const { Ico } = window;

    const [groupId, setGroupId] = useState(initial?.groupId || null);
    const [exId, setExId] = useState(initial?.exerciseId || null);
    const [sheet, setSheet] = useState(null); // 'group' | 'exercise' | 'log'

    useEffect(() => {
      if (initial) {
        setGroupId(initial.groupId || null);
        setExId(initial.exerciseId || null);
        clearInitial && clearInitial();
      }
    }, [initial]);

    const group = data.groups.find(g => g.id === groupId);
    const exercise = data.exercises.find(e => e.id === exId);

    // ---- EXERCISE DETAIL ----
    if (exercise) {
      return <ExerciseDetail
        exercise={exercise}
        onBack={() => setExId(null)}
        onLog={() => setSheet('log')}
        sheet={sheet} setSheet={setSheet}
      />;
    }

    // ---- EXERCISES IN GROUP ----
    if (group) {
      const exs = data.exercises.filter(e => e.groupId === groupId);
      return (
        <div className="screen page scroll">
          <Header onBack={() => setGroupId(null)} title={group[lang]} sub={`${exs.length} ${T.exercises}`} />
          {exs.length === 0 ? (
            <EmptyEx onAdd={() => setSheet('exercise')} />
          ) : (
            <div className="list">
              {exs.map((ex, i) => <ExerciseRow key={ex.id} ex={ex} i={i} onOpen={() => setExId(ex.id)} />)}
            </div>
          )}
          <button className="btn btn-block" style={{ marginTop: 14, borderStyle: 'dashed' }} onClick={() => setSheet('exercise')}>
            <Ico.plus width="18" height="18" /> {T.addExercise}
          </button>
          {group.custom && (
            <button className="btn btn-ghost btn-block btn-sm" style={{ marginTop: 12, color: 'var(--text-3)' }}
              onClick={() => { if (confirm(T.resetConfirm)) { store.actions.deleteGroup(group.id); setGroupId(null); } }}>
              <Ico.trash width="16" height="16" /> {T.delete} "{group[lang]}"
            </button>
          )}
          {sheet === 'exercise' && <AddExerciseSheet groupId={groupId} onClose={() => setSheet(null)} />}
        </div>
      );
    }

    // ---- GROUPS ----
    return (
      <div className="screen page scroll">
        <div className="app-header rise">
          <div>
            <div className="eyebrow">{T.training}</div>
            <h1 className="h-title">{T.muscleGroups}</h1>
          </div>
        </div>
        <div className="list">
          {data.groups.map((g, i) => {
            const cnt = data.exercises.filter(e => e.groupId === g.id).length;
            const sess = data.sessions.filter(s => data.exercises.find(e => e.id === s.exerciseId && e.groupId === g.id)).length;
            return (
              <div className="row rise" key={g.id} style={{ animationDelay: `${i * 0.04}s` }} onClick={() => setGroupId(g.id)}>
                <div className="row-icon">{g.icon}</div>
                <div className="row-main">
                  <div className="row-title">{g[lang]}</div>
                  <div className="row-sub">{cnt} {T.exercises} · {sess} {sess === 1 ? T.session : T.sessions}</div>
                </div>
                <Ico.chev className="chev" />
              </div>
            );
          })}
        </div>
        <button className="btn btn-block" style={{ marginTop: 14, borderStyle: 'dashed' }} onClick={() => setSheet('group')}>
          <Ico.plus width="18" height="18" /> {T.addGroup}
        </button>
        {sheet === 'group' && <AddGroupSheet onClose={() => setSheet(null)} onDone={(id) => { setSheet(null); setGroupId(id); }} />}
      </div>
    );
  }

  /* --------------------------------------------------------- exercise row */
  function ExerciseRow({ ex, i, onOpen }) {
    const store = window.useStore();
    const { data, T, lang, unit } = store;
    const { toDisplayW, Sparkline, nextTarget, sessionsForExercise, Ico } = window;
    const sess = sessionsForExercise(data, ex.id);
    const nt = nextTarget(data, ex);
    const spark = sess.map(s => s.weight);
    const last = sess[sess.length - 1];
    return (
      <div className="row rise" style={{ animationDelay: `${i * 0.04}s` }} onClick={onOpen}>
        <div className="row-icon" style={{ color: 'var(--text-2)' }}><Ico.dumbbell width="20" height="20" /></div>
        <div className="row-main">
          <div className="row-title">{ex[lang]}</div>
          <div className="row-sub">
            {last ? `${toDisplayW(last.weight, unit)}${unit} · ${last.reps.join('·')}` : T.noHistory}
          </div>
        </div>
        {spark.length > 1 ? (
          <Sparkline values={spark.slice(-8)} width={56} height={28} />
        ) : (
          <div style={{ width: 56 }} />
        )}
        <Ico.chev className="chev" />
      </div>
    );
  }

  /* --------------------------------------------------------- detail view */
  function ExerciseDetail({ exercise, onBack, onLog, sheet, setSheet }) {
    const store = window.useStore();
    const { data, T, lang, unit } = store;
    const { toDisplayW, AreaChart, nextTarget, sessionsForExercise, prFor, estimate1RM, Ico, relDay, stepInUnit } = window;
    const sess = sessionsForExercise(data, exercise.id).slice().reverse();
    const all = sessionsForExercise(data, exercise.id);
    const nt = nextTarget(data, exercise);
    const { est1rm, topWeight } = prFor(data, exercise.id);

    const chart = all.map(s => ({
      label: new Date(s.date + 'T00:00:00').toLocaleDateString(lang, { day: 'numeric', month: 'short' }),
      value: toDisplayW(s.weight, unit),
    }));

    const stepDisp = stepInUnit(nt.step, unit);

    return (
      <div className="screen page scroll">
        <Header onBack={onBack} title={exercise[lang]}
          sub={(exercise.type === 'compound' ? T.compound : T.isolation) + (exercise[lang === 'nl' ? 'en' : 'nl'] !== exercise[lang] ? ' · ' + exercise[lang === 'nl' ? 'en' : 'nl'] : '')} />

        {/* NEXT TARGET suggestion */}
        <div className="suggestion rise fade-up-1" style={{ marginBottom: 14 }}>
          <div className="sg-head">
            <Ico.bolt width="16" height="16" style={{ color: 'var(--accent)' }} />
            <span className="eyebrow" style={{ color: 'var(--accent-2)' }}>{T.nextTarget}</span>
          </div>
          {nt.status === 'start' ? (
            <>
              <div className="sg-target num">{nt.sets} × {nt.reps} {T.repsShort}</div>
              <div className="sg-why">{T.startWith} {nt.reps} {T.repsAcross} {nt.sets} {T.setsWord}</div>
            </>
          ) : (
            <>
              <div className="sg-target num" style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'nowrap', whiteSpace: 'nowrap' }}>
                {toDisplayW(nt.weightKg, unit)} <span style={{ fontSize: 15, color: 'var(--text-2)', fontWeight: 500 }}>{unit}</span>
                <span style={{ fontSize: 15, color: 'var(--text-2)', fontWeight: 500, flex: 'none' }}>· {nt.sets} × {nt.reps}</span>
                {nt.status === 'increase' && (
                  <span className="num delta-up" style={{ fontSize: 13, fontFamily: 'var(--mono)', display: 'inline-flex', alignItems: 'center', gap: 2, flex: 'none' }}>
                    <Ico.up /> +{stepDisp}
                  </span>
                )}
              </div>
              <div className="sg-why">
                {nt.status === 'increase'
                  ? `${T.increaseMsg} ${stepDisp} ${unit} (${toDisplayW(nt.from, unit)} → ${toDisplayW(nt.weightKg, unit)} ${unit}).`
                  : `${T.keepMsg} ${nt.sets} × ${nt.reps} ${T.repsShort}.`}
              </div>
            </>
          )}
          <button className="btn btn-primary btn-block" style={{ marginTop: 14 }} onClick={onLog}>
            <Ico.plus width="18" height="18" /> {T.logSession}
          </button>
        </div>

        {/* PR mini stats */}
        {topWeight > 0 && (
          <div className="stat-grid rise fade-up-2" style={{ marginBottom: 14 }}>
            <div className="stat">
              <div className="stat-label">{T.heaviest}</div>
              <div className="stat-value num">{toDisplayW(topWeight, unit)}<span className="stat-unit">{unit}</span></div>
            </div>
            <div className="stat">
              <div className="stat-label">{T.est1rm}</div>
              <div className="stat-value num">{toDisplayW(est1rm, unit).toFixed(0)}<span className="stat-unit">{unit}</span></div>
            </div>
          </div>
        )}

        {/* progress chart */}
        {all.length >= 2 && (
          <div className="card rise fade-up-3" style={{ marginBottom: 14 }}>
            <div className="section-label" style={{ margin: 0 }}>{T.progress}</div>
            <div style={{ marginTop: 12 }}>
              <AreaChart data={chart} height={150} />
            </div>
          </div>
        )}

        {/* history */}
        <div className="rise fade-up-4">
          <div className="section-label">{T.history}</div>
          {sess.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', color: 'var(--text-3)', fontSize: 13, padding: 24 }}>{T.logFirst}</div>
          ) : (
            <div className="list">
              {sess.map(s => {
                const vol = s.weight * s.reps.reduce((a, b) => a + b, 0);
                return (
                  <div className="row" key={s.id}>
                    <div className="row-icon" style={{ fontSize: 12 }}><Ico.cal width="18" height="18" style={{ color: 'var(--text-2)' }} /></div>
                    <div className="row-main">
                      <div className="row-title num">{toDisplayW(s.weight, unit)} {unit} · {s.reps.join(' · ')}</div>
                      <div className="row-sub">{Math.round(toDisplayW(vol, unit)).toLocaleString()} {unit} · {relDay(s.date, lang)}</div>
                    </div>
                    <button className="btn-icon" style={{ width: 36, height: 36, color: 'var(--text-3)' }}
                      onClick={() => { if (confirm(T.deleteSession)) store.actions.deleteSession(s.id); }}>
                      <Ico.trash width="17" height="17" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* delete exercise */}
        {exercise.custom && (
          <button className="btn btn-ghost btn-block btn-sm" style={{ marginTop: 18, color: 'var(--text-3)' }}
            onClick={() => { if (confirm(T.resetConfirm)) { store.actions.deleteExercise(exercise.id); onBack(); } }}>
            <Ico.trash width="16" height="16" /> {T.deleteEx}
          </button>
        )}

        {sheet === 'log' && <LogSheet exercise={exercise} nt={nt} onClose={() => setSheet(null)} />}
      </div>
    );
  }

  /* --------------------------------------------------------- log sheet */
  function LogSheet({ exercise, nt, onClose }) {
    const store = window.useStore();
    const { T, unit } = store;
    const { Sheet, Stepper, Ico, toDisplayW, fromDisplayW } = window;

    const startWeight = nt.weightKg != null ? toDisplayW(nt.weightKg, unit) : (unit === 'lbs' ? 45 : 20);
    const [weight, setWeight] = useState(startWeight);
    const targetSets = nt.sets || 3;
    const [reps, setReps] = useState(Array.from({ length: targetSets }, () => nt.reps || 8));
    const wStep = unit === 'lbs' ? 2.5 : 1.25;

    const setRep = (i, v) => setReps(rs => rs.map((r, j) => j === i ? Math.max(0, v) : r));
    const addSet = () => setReps(rs => [...rs, rs[rs.length - 1] || 8]);
    const delSet = (i) => setReps(rs => rs.length > 1 ? rs.filter((_, j) => j !== i) : rs);

    const save = () => {
      const kg = fromDisplayW(weight, unit);
      store.actions.logSession(exercise.id, kg, reps.filter(r => r > 0));
      store.showToast(T.saved);
      onClose();
    };

    const totalReps = reps.reduce((a, b) => a + b, 0);

    return (
      <Sheet title={exercise[store.lang]} onClose={onClose}>
        <div className="field" style={{ marginBottom: 18 }}>
          <label>{T.weightKg} ({unit})</label>
          <Stepper value={weight} onChange={setWeight} step={wStep} unit={unit} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <label style={{ fontFamily: 'var(--mono)', fontSize: 10.5, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--text-3)' }}>{T.sets} · {T.reps}</label>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 11.5, color: 'var(--text-2)' }}>{reps.length} {T.setsShort} · {totalReps} {T.repsShort}</span>
        </div>
        <div className="list" style={{ gap: 8 }}>
          {reps.map((r, i) => (
            <div className="setline" key={i}>
              <div className="set-idx">{i + 1}</div>
              <div className="stepper" style={{ height: 46, gridTemplateColumns: '40px 1fr 40px' }}>
                <button onClick={() => setRep(i, r - 1)}><Ico.minus width="18" height="18" /></button>
                <div className="stepper-val num" style={{ fontSize: 19 }}>{r}<small>{T.repsShort}</small></div>
                <button onClick={() => setRep(i, r + 1)}><Ico.plus width="18" height="18" /></button>
              </div>
              <div />
              <button className="btn-icon" style={{ width: 36, height: 36, color: 'var(--text-3)' }} onClick={() => delSet(i)}>
                <Ico.close width="18" height="18" />
              </button>
            </div>
          ))}
        </div>
        <button className="btn btn-block btn-sm" style={{ marginTop: 12, borderStyle: 'dashed' }} onClick={addSet}>
          <Ico.plus width="16" height="16" /> {T.addSet}
        </button>
        <button className="btn btn-primary btn-block" style={{ marginTop: 18 }} onClick={save}>
          <Ico.check width="20" height="20" /> {T.save}
        </button>
      </Sheet>
    );
  }

  /* --------------------------------------------------------- add sheets */
  function AddExerciseSheet({ groupId, onClose }) {
    const store = window.useStore();
    const { T, lang } = store;
    const { Sheet, Segmented, Ico } = window;
    const [nameNl, setNameNl] = useState('');
    const [nameEn, setNameEn] = useState('');
    const [type, setType] = useState('compound');
    const save = () => {
      if (!nameNl.trim()) return;
      store.actions.addExercise(groupId, nameNl.trim(), nameEn.trim() || nameNl.trim(), type);
      store.showToast(T.saved);
      onClose();
    };
    return (
      <Sheet title={T.newExercise} onClose={onClose}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="field">
            <label>{T.name} {lang === 'en' ? '' : '(NL)'}</label>
            <input className="input" value={nameNl} autoFocus onChange={e => setNameNl(e.target.value)} placeholder={lang === 'nl' ? 'Bijv. Bankdrukken' : 'e.g. Bench Press'} />
          </div>
          <div className="field">
            <label>{T.name} (EN)</label>
            <input className="input" value={nameEn} onChange={e => setNameEn(e.target.value)} placeholder="e.g. Bench Press" />
          </div>
          <div className="field">
            <label>{T.type}</label>
            <Segmented value={type} onChange={setType}
              options={[{ value: 'compound', label: T.compound }, { value: 'isolation', label: T.isolation }]} />
            <span style={{ fontSize: 11.5, color: 'var(--text-3)', marginTop: 2 }}>
              {type === 'compound' ? `${T.compoundStep}: ${window.stepInUnit(store.data.settings.compoundStep, store.unit)} ${store.unit}` : `${T.isolationStep}: ${window.stepInUnit(store.data.settings.isolationStep, store.unit)} ${store.unit}`}
            </span>
          </div>
          <button className="btn btn-primary btn-block" onClick={save}><Ico.plus width="18" height="18" /> {T.add}</button>
        </div>
      </Sheet>
    );
  }

  function AddGroupSheet({ onClose, onDone }) {
    const store = window.useStore();
    const { T, lang } = store;
    const { Sheet, Ico } = window;
    const [nameNl, setNameNl] = useState('');
    const [nameEn, setNameEn] = useState('');
    const save = () => {
      if (!nameNl.trim()) return;
      const before = store.data.groups.length;
      store.actions.addGroup(nameNl.trim(), nameEn.trim() || nameNl.trim());
      store.showToast(T.saved);
      // we can't easily get new id synchronously; close
      onClose();
    };
    return (
      <Sheet title={T.newGroup} onClose={onClose}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="field">
            <label>{T.groupName} {lang === 'en' ? '' : '(NL)'}</label>
            <input className="input" value={nameNl} autoFocus onChange={e => setNameNl(e.target.value)} placeholder={lang === 'nl' ? 'Bijv. Onderrug' : 'e.g. Forearms'} />
          </div>
          <div className="field">
            <label>{T.groupName} (EN)</label>
            <input className="input" value={nameEn} onChange={e => setNameEn(e.target.value)} placeholder="e.g. Forearms" />
          </div>
          <button className="btn btn-primary btn-block" onClick={save}><Ico.plus width="18" height="18" /> {T.add}</button>
        </div>
      </Sheet>
    );
  }

  /* --------------------------------------------------------- shared bits */
  function Header({ onBack, title, sub }) {
    const { Ico } = window;
    return (
      <div className="rise" style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 22 }}>
        <button className="btn-icon" style={{ background: 'var(--surface)', border: '1px solid var(--border)', flex: 'none' }} onClick={onBack}>
          <Ico.back width="22" height="22" />
        </button>
        <div style={{ minWidth: 0 }}>
          <h1 className="h-title" style={{ fontSize: 24, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</h1>
          {sub && <div className="h-sub" style={{ fontFamily: 'var(--mono)', fontSize: 11.5 }}>{sub}</div>}
        </div>
      </div>
    );
  }

  function EmptyEx({ onAdd }) {
    const { T } = window.useStore();
    const { Ico } = window;
    return (
      <div className="empty-state">
        <div className="empty-icon"><Ico.dumbbell width="30" height="30" /></div>
        <div style={{ fontWeight: 600, color: 'var(--text)' }}>{T.noExercises}</div>
        <div style={{ fontSize: 13 }}>{T.tapToAdd}</div>
      </div>
    );
  }

  window.Training = Training;
})();
