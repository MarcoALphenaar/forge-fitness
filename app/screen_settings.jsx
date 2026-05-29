/* ============================================================================
   screen_settings.jsx — language, units, overload tuning, data export/import
   ============================================================================ */
(function () {
  const { useState, useRef } = React;

  function Toggle({ on, onChange }) {
    return (
      <button onClick={() => onChange(!on)} style={{
        width: 50, height: 30, borderRadius: 999, flex: 'none',
        background: on ? 'linear-gradient(180deg, var(--accent-2), var(--accent))' : 'var(--surface-2)',
        border: '1px solid ' + (on ? 'transparent' : 'var(--border)'),
        position: 'relative', transition: 'background .25s',
      }}>
        <span style={{
          position: 'absolute', top: 3, left: on ? 23 : 3, width: 22, height: 22, borderRadius: '50%',
          background: on ? 'var(--accent-ink)' : 'var(--text-2)', transition: 'left .26s var(--spring)',
        }} />
      </button>
    );
  }

  function SettingRow({ label, desc, children }) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 600 }}>{label}</div>
          {desc && <div style={{ fontSize: 12.5, color: 'var(--text-2)', marginTop: 2 }}>{desc}</div>}
        </div>
        {children}
      </div>
    );
  }

  function Group({ label, children }) {
    return (
      <div style={{ marginBottom: 22 }}>
        <div className="section-label">{label}</div>
        <div className="card" style={{ padding: 4 }}>
          {React.Children.toArray(children).map((c, i, arr) => (
            <div key={i}>
              {c}
              {i < arr.length - 1 && <div style={{ height: 1, background: 'var(--border)', margin: '0 16px' }} />}
            </div>
          ))}
        </div>
      </div>
    );
  }

  function Settings() {
    const store = window.useStore();
    const { data, T, unit } = store;
    const s = data.settings;
    const { Segmented, Stepper, Ico, stepInUnit } = window;
    const fileRef = useRef(null);

    const setS = (patch) => store.actions.setSettings(patch);

    const doExport = () => {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `forge-backup-${window.todayISO()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      store.showToast(T.saved);
    };

    const doImport = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const obj = JSON.parse(reader.result);
          if (!obj || !Array.isArray(obj.exercises)) throw new Error('bad');
          store.actions.importData(obj);
          store.showToast(T.importOk);
        } catch (err) {
          store.showToast(T.importErr);
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    };

    // steps shown in kg always (overload steps are weight increments) — display in chosen unit
    const compStepDisp = stepInUnit(s.compoundStep, unit);
    const isoStepDisp = stepInUnit(s.isolationStep, unit);
    const wStep = unit === 'lbs' ? 1 : 0.5;

    return (
      <div className="screen page scroll">
        <div className="app-header rise">
          <div>
            <div className="eyebrow">FORGE</div>
            <h1 className="h-title">{T.settings}</h1>
          </div>
        </div>

        <div className="rise fade-up-1">
          <Group label={T.appearance}>
            <SettingRow label={T.language}>
              <Segmented value={s.lang} onChange={(v) => setS({ lang: v })}
                options={[{ value: 'nl', label: 'NL' }, { value: 'en', label: 'EN' }]} />
            </SettingRow>
            <SettingRow label={T.units}>
              <Segmented value={s.unit} onChange={(v) => setS({ unit: v })}
                options={[{ value: 'kg', label: 'kg' }, { value: 'lbs', label: 'lbs' }]} />
            </SettingRow>
            <SettingRow label={T.dailyPrompt} desc={T.weighInQ}>
              <Toggle on={s.dailyPrompt} onChange={(v) => setS({ dailyPrompt: v })} />
            </SettingRow>
          </Group>
        </div>

        <div className="rise fade-up-2">
          <div className="section-label">{T.overload}</div>
          <div className="card" style={{ marginBottom: 22 }}>
            <p style={{ fontSize: 12.5, color: 'var(--text-2)', margin: '0 0 18px', lineHeight: 1.5 }}>{T.overloadInfo}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="field">
                <label>{T.compoundStep} ({unit})</label>
                <Stepper value={compStepDisp} onChange={(v) => setS({ compoundStep: unit === 'lbs' ? v / window.KG_TO_LB : v })} step={wStep} min={0.5} />
              </div>
              <div className="field">
                <label>{T.isolationStep} ({unit})</label>
                <Stepper value={isoStepDisp} onChange={(v) => setS({ isolationStep: unit === 'lbs' ? v / window.KG_TO_LB : v })} step={wStep} min={0.5} />
              </div>
              <div className="field">
                <label>{T.targetReps}</label>
                <Stepper value={s.targetReps} onChange={(v) => setS({ targetReps: Math.round(v) })} step={1} min={1} max={30} />
              </div>
              <div className="field">
                <label>{T.targetSets}</label>
                <Stepper value={s.targetSets} onChange={(v) => setS({ targetSets: Math.round(v) })} step={1} min={1} max={10} />
              </div>
            </div>
          </div>
        </div>

        <div className="rise fade-up-3">
          <Group label={T.data}>
            <button style={{ display: 'block', width: '100%', textAlign: 'left' }} onClick={doExport}>
              <SettingRow label={T.export} desc={T.exportDesc}>
                <span className="btn-icon" style={{ background: 'var(--surface-2)' }}><Ico.download width="20" height="20" style={{ color: 'var(--accent)' }} /></span>
              </SettingRow>
            </button>
            <button style={{ display: 'block', width: '100%', textAlign: 'left' }} onClick={() => fileRef.current.click()}>
              <SettingRow label={T.import} desc={T.importDesc}>
                <span className="btn-icon" style={{ background: 'var(--surface-2)' }}><Ico.upload width="20" height="20" style={{ color: 'var(--accent)' }} /></span>
              </SettingRow>
            </button>
            <input ref={fileRef} type="file" accept="application/json,.json" style={{ display: 'none' }} onChange={doImport} />
          </Group>
        </div>

        <button className="btn btn-ghost btn-block btn-sm rise fade-up-4" style={{ color: 'var(--bad)', marginTop: 4 }}
          onClick={() => { if (confirm(T.resetConfirm)) { store.actions.resetAll(); store.showToast(T.done); } }}>
          <Ico.trash width="16" height="16" /> {T.resetAll}
        </button>

        <div style={{ textAlign: 'center', marginTop: 28, fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-3)', letterSpacing: '.1em' }}>
          FORGE · v1.0 · LOCAL-FIRST
        </div>
      </div>
    );
  }

  window.Settings = Settings;
})();
