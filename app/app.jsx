/* ============================================================================
   app.jsx — root: tab navigation, daily weigh-in prompt, mounting
   ============================================================================ */
(function () {
  const { useState, useEffect } = React;

  function TabBar({ active, onChange }) {
    const { T } = window.useStore();
    const { Ico } = window;
    const tabs = [
      { id: 'dashboard', label: T.dashboard, icon: Ico.dash },
      { id: 'training', label: T.training, icon: Ico.dumbbell },
      { id: 'weight', label: T.weight, icon: Ico.scale },
      { id: 'settings', label: T.settings, icon: Ico.gear },
    ];
    return (
      <nav className="tabbar">
        {tabs.map(t => {
          const I = t.icon;
          return (
            <button key={t.id} className="tab" data-on={active === t.id} onClick={() => onChange(t.id)}>
              <span className="tab-dot" />
              <I />
              <span className="tab-label">{t.label}</span>
            </button>
          );
        })}
      </nav>
    );
  }

  function App() {
    const store = window.useStore();
    const { data, T } = store;
    const [tab, setTab] = useState('dashboard');
    const [trainTarget, setTrainTarget] = useState(null);
    const [showPrompt, setShowPrompt] = useState(false);

    // daily weigh-in prompt: once per day, if enabled and not logged & not dismissed today
    useEffect(() => {
      const today = window.todayISO();
      const loggedToday = data.bodyweight.some(b => b.date === today);
      const dismissed = data.settings.lastPromptDismissed === today;
      if (data.settings.dailyPrompt && !loggedToday && !dismissed) {
        const t = setTimeout(() => setShowPrompt(true), 900);
        return () => clearTimeout(t);
      }
    }, []); // on mount only

    const nav = (toTab, groupId, exerciseId) => {
      if (toTab === 'training') setTrainTarget({ groupId, exerciseId });
      setTab(toTab);
      // scroll to top of shell
      requestAnimationFrame(() => {
        const sc = document.querySelector('.page');
        if (sc) sc.scrollTop = 0;
      });
    };

    const { Dashboard, Training, Weight, Settings, ToastHost, WeightSheet } = window;

    return (
      <div className="shell">
        {tab === 'dashboard' && <Dashboard key="d" onNav={nav} />}
        {tab === 'training' && <Training key="t" initial={trainTarget} clearInitial={() => setTrainTarget(null)} />}
        {tab === 'weight' && <Weight key="w" />}
        {tab === 'settings' && <Settings key="s" />}

        <TabBar active={tab} onChange={(t) => nav(t)} />
        <ToastHost />
        {showPrompt && <WeightSheet prompt onClose={() => setShowPrompt(false)} />}
      </div>
    );
  }

  function Root() {
    return React.createElement(window.StoreProvider, null, React.createElement(App));
  }

  const root = ReactDOM.createRoot(document.getElementById('root'));
  root.render(React.createElement(Root));

  // register service worker (best-effort; app works without it)
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }
})();
