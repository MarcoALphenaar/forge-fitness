/* ============================================================================
   store.jsx — data layer, i18n, units, defaults, progressive-overload logic
   Exposes on window: useStore, StoreProvider, useT, fmtW, fmtDate, lbs/kg helpers,
   nextTarget, estimate1RM, etc.
   ============================================================================ */
(function () {
  const KEY = 'forge_data_v1';
  const uid = () => Math.random().toString(36).slice(2, 10);
  const todayISO = () => new Date().toISOString().slice(0, 10);

  /* ---------------------------------------------------------------- i18n */
  const DICT = {
    nl: {
      appName: 'FORGE',
      dashboard: 'Dashboard', training: 'Training', weight: 'Gewicht', settings: 'Instellingen',
      goodMorning: 'Goedemorgen', goodAfternoon: 'Goedemiddag', goodEvening: 'Goedenavond',
      todayPlan: 'Klaar om te tillen?',
      bodyweight: 'Lichaamsgewicht', currentWeight: 'Huidig gewicht', logToday: 'Vul vandaag in',
      weighInTitle: 'Daag-check', weighInQ: 'Wat weeg je vandaag?', skip: 'Overslaan', save: 'Opslaan',
      saved: 'Opgeslagen', trend: 'Trend', last7: '7-daags gemiddelde',
      streak: 'Streak', days: 'dagen', day: 'dag', personalRecords: 'Persoonlijke records', pr: 'PR',
      thisWeek: 'Deze week', sessions: 'sessies', session: 'sessie', volume: 'Volume', totalVolume: 'Totaal volume',
      muscleGroups: 'Spiergroepen', exercises: 'oefeningen', exercise: 'oefening',
      addGroup: 'Spiergroep toevoegen', addExercise: 'Oefening toevoegen', newExercise: 'Nieuwe oefening',
      name: 'Naam', type: 'Type', compound: 'Compound', isolation: 'Isolatie',
      logSession: 'Sessie loggen', logWorkout: 'Training loggen', weightKg: 'Gewicht', sets: 'Sets', reps: 'Reps',
      addSet: 'Set toevoegen', set: 'Set', history: 'Historie', noHistory: 'Nog geen sessies',
      nextTarget: 'Volgend doel', why: 'Waarom', noData: 'Nog geen data',
      startWith: 'Begin met een gewicht waarbij je net', repsAcross: 'reps haalt over', setsWord: 'sets.',
      increaseMsg: 'Alle sets gehaald — verhoog met', keepMsg: 'Houd dit gewicht aan en bouw reps op naar',
      progressBuild: 'Bouw eerst reps op', readyUp: 'Klaar om te verhogen',
      language: 'Taal', units: 'Eenheden', overload: 'Progressive overload',
      compoundStep: 'Stap grote oefeningen', isolationStep: 'Stap isolatie', targetReps: 'Doel reps', targetSets: 'Doel sets',
      data: 'Data', export: 'Exporteren', import: 'Importeren', exportDesc: 'Back-up als bestand',
      importDesc: 'Herstel uit back-up', dailyPrompt: 'Dagelijkse gewichtsvraag', resetAll: 'Alles wissen',
      resetConfirm: 'Weet je het zeker? Alle data wordt gewist.', cancel: 'Annuleren', delete: 'Verwijderen',
      done: 'Klaar', edit: 'Bewerken', add: 'Toevoegen', close: 'Sluiten',
      noExercises: 'Nog geen oefeningen', tapToAdd: 'Tik op + om er een toe te voegen',
      logFirst: 'Log je eerste sessie om voortgang te zien', progress: 'Voortgang',
      bestSet: 'Beste set', est1rm: 'Geschat 1RM', lastSession: 'Laatste sessie', ago: 'geleden',
      today: 'vandaag', yesterday: 'gisteren', daysAgo: 'd geleden', selectGroup: 'Kies spiergroep',
      custom: 'Eigen', topWeight: 'Topgewicht', avgPerWeek: 'per week', activity: 'Activiteit',
      vsLastWeek: 'vs vorige week', noChange: 'gelijk', overloadInfo: 'Stel zelf de stapgroottes in. De app stelt automatisch je volgende doel voor.',
      welcome: 'Welkom bij', welcomeSub: 'Begin met je eerste training of vul je gewicht in.',
      startTraining: 'Start training', logWeight: 'Gewicht invullen', recent: 'Recent',
      kgUnit: 'kg', lbsUnit: 'lbs', perWeek: '/week', heaviest: 'Zwaarste', allTime: 'aller tijden',
      enterWeight: 'Voer gewicht in', repsShort: 'reps', setsShort: 'sets', deleteEx: 'Oefening verwijderen',
      deleteSession: 'Sessie verwijderen?', confirmDel: 'Verwijderen', emptyChart: 'Te weinig data voor grafiek',
      bw7: '7-daags gem.', logged: 'gelogd', weighIns: 'metingen', estimate: 'schatting',
      newGroup: 'Nieuwe spiergroep', groupName: 'Naam spiergroep', appearance: 'Weergave',
      importErr: 'Ongeldig back-up bestand', importOk: 'Data geïmporteerd', noWeightYet: 'Nog geen gewicht ingevuld',
      trendDown: 'dalend', trendUp: 'stijgend', stable: 'stabiel', goalReps: 'doel', of: 'van',
      sinceStart: 'sinds start', records: 'records', viewAll: 'Bekijk alles', muscle: 'Spiergroep',
    },
    en: {
      appName: 'FORGE',
      dashboard: 'Dashboard', training: 'Training', weight: 'Weight', settings: 'Settings',
      goodMorning: 'Good morning', goodAfternoon: 'Good afternoon', goodEvening: 'Good evening',
      todayPlan: 'Ready to lift?',
      bodyweight: 'Bodyweight', currentWeight: 'Current weight', logToday: 'Log today',
      weighInTitle: 'Daily check', weighInQ: 'What do you weigh today?', skip: 'Skip', save: 'Save',
      saved: 'Saved', trend: 'Trend', last7: '7-day average',
      streak: 'Streak', days: 'days', day: 'day', personalRecords: 'Personal records', pr: 'PR',
      thisWeek: 'This week', sessions: 'sessions', session: 'session', volume: 'Volume', totalVolume: 'Total volume',
      muscleGroups: 'Muscle groups', exercises: 'exercises', exercise: 'exercise',
      addGroup: 'Add muscle group', addExercise: 'Add exercise', newExercise: 'New exercise',
      name: 'Name', type: 'Type', compound: 'Compound', isolation: 'Isolation',
      logSession: 'Log session', logWorkout: 'Log workout', weightKg: 'Weight', sets: 'Sets', reps: 'Reps',
      addSet: 'Add set', set: 'Set', history: 'History', noHistory: 'No sessions yet',
      nextTarget: 'Next target', why: 'Why', noData: 'No data yet',
      startWith: 'Start with a weight where you just', repsAcross: 'reps across', setsWord: 'sets.',
      increaseMsg: 'All sets hit — increase by', keepMsg: 'Keep this weight and build reps to',
      progressBuild: 'Build reps first', readyUp: 'Ready to increase',
      language: 'Language', units: 'Units', overload: 'Progressive overload',
      compoundStep: 'Compound step', isolationStep: 'Isolation step', targetReps: 'Target reps', targetSets: 'Target sets',
      data: 'Data', export: 'Export', import: 'Import', exportDesc: 'Back up as file',
      importDesc: 'Restore from backup', dailyPrompt: 'Daily weigh-in prompt', resetAll: 'Erase all',
      resetConfirm: 'Are you sure? All data will be erased.', cancel: 'Cancel', delete: 'Delete',
      done: 'Done', edit: 'Edit', add: 'Add', close: 'Close',
      noExercises: 'No exercises yet', tapToAdd: 'Tap + to add one',
      logFirst: 'Log your first session to see progress', progress: 'Progress',
      bestSet: 'Best set', est1rm: 'Est. 1RM', lastSession: 'Last session', ago: 'ago',
      today: 'today', yesterday: 'yesterday', daysAgo: 'd ago', selectGroup: 'Choose muscle group',
      custom: 'Custom', topWeight: 'Top weight', avgPerWeek: 'per week', activity: 'Activity',
      vsLastWeek: 'vs last week', noChange: 'no change', overloadInfo: 'Set your own step sizes. The app proposes your next target automatically.',
      welcome: 'Welcome to', welcomeSub: 'Start your first workout or log your weight.',
      startTraining: 'Start training', logWeight: 'Log weight', recent: 'Recent',
      kgUnit: 'kg', lbsUnit: 'lbs', perWeek: '/wk', heaviest: 'Heaviest', allTime: 'all time',
      enterWeight: 'Enter weight', repsShort: 'reps', setsShort: 'sets', deleteEx: 'Delete exercise',
      deleteSession: 'Delete session?', confirmDel: 'Delete', emptyChart: 'Not enough data for a chart',
      bw7: '7-day avg', logged: 'logged', weighIns: 'weigh-ins', estimate: 'estimate',
      newGroup: 'New muscle group', groupName: 'Group name', appearance: 'Appearance',
      importErr: 'Invalid backup file', importOk: 'Data imported', noWeightYet: 'No weight logged yet',
      trendDown: 'down', trendUp: 'up', stable: 'stable', goalReps: 'goal', of: 'of',
      sinceStart: 'since start', records: 'records', viewAll: 'View all', muscle: 'Muscle group',
    }
  };

  /* ----------------------------------------------- default muscle groups */
  const DEFAULT_GROUPS = [
    { id: 'chest', nl: 'Borst', en: 'Chest', icon: 'CH' },
    { id: 'back', nl: 'Rug', en: 'Back', icon: 'RG' },
    { id: 'legs', nl: 'Benen', en: 'Legs', icon: 'BE' },
    { id: 'shoulders', nl: 'Schouders', en: 'Shoulders', icon: 'SC' },
    { id: 'biceps', nl: 'Biceps', en: 'Biceps', icon: 'BI' },
    { id: 'triceps', nl: 'Triceps', en: 'Triceps', icon: 'TR' },
    { id: 'abs', nl: 'Buik', en: 'Abs', icon: 'AB' },
  ];

  const DEFAULT_EXERCISES = [
    // chest
    ['chest', 'Bankdrukken', 'Bench Press', 'compound'],
    ['chest', 'Schuine Dumbbell Press', 'Incline Dumbbell Press', 'compound'],
    ['chest', 'Borst Fly', 'Chest Fly', 'isolation'],
    ['chest', 'Opdrukken', 'Push-up', 'compound'],
    // back
    ['back', 'Deadlift', 'Deadlift', 'compound'],
    ['back', 'Optrekken', 'Pull-up', 'compound'],
    ['back', 'Barbell Roeien', 'Barbell Row', 'compound'],
    ['back', 'Lat Pulldown', 'Lat Pulldown', 'compound'],
    // legs
    ['legs', 'Squat', 'Squat', 'compound'],
    ['legs', 'Beenpers', 'Leg Press', 'compound'],
    ['legs', 'Romaanse Deadlift', 'Romanian Deadlift', 'compound'],
    ['legs', 'Leg Extension', 'Leg Extension', 'isolation'],
    ['legs', 'Leg Curl', 'Leg Curl', 'isolation'],
    ['legs', 'Kuiten', 'Calf Raise', 'isolation'],
    // shoulders
    ['shoulders', 'Schouderdrukken', 'Overhead Press', 'compound'],
    ['shoulders', 'Zijwaarts Heffen', 'Lateral Raise', 'isolation'],
    ['shoulders', 'Achterste Schouder Fly', 'Rear Delt Fly', 'isolation'],
    // biceps
    ['biceps', 'Barbell Curl', 'Barbell Curl', 'isolation'],
    ['biceps', 'Dumbbell Curl', 'Dumbbell Curl', 'isolation'],
    ['biceps', 'Hamer Curl', 'Hammer Curl', 'isolation'],
    // triceps
    ['triceps', 'Triceps Pushdown', 'Tricep Pushdown', 'isolation'],
    ['triceps', 'Triceps Overhead', 'Overhead Extension', 'isolation'],
    ['triceps', 'Dips', 'Dips', 'compound'],
    // abs
    ['abs', 'Plank', 'Plank', 'isolation'],
    ['abs', 'Kabel Crunch', 'Cable Crunch', 'isolation'],
    ['abs', 'Hangende Beenheffen', 'Hanging Leg Raise', 'isolation'],
  ];

  function makeDefaultData() {
    return {
      version: 1,
      settings: {
        lang: 'nl',
        unit: 'kg',
        dailyPrompt: true,
        compoundStep: 2.5,
        isolationStep: 1,
        targetReps: 8,
        targetSets: 3,
        lastPromptDismissed: null,
      },
      groups: DEFAULT_GROUPS.map(g => ({ ...g, custom: false })),
      exercises: DEFAULT_EXERCISES.map(([groupId, nl, en, type]) => ({
        id: uid(), groupId, nl, en, type, custom: false,
      })),
      sessions: [],     // { id, exerciseId, date, weight, reps: [n,n,..] }
      bodyweight: [],   // { date, weight }   weight stored in kg
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return makeDefaultData();
      const d = JSON.parse(raw);
      // shallow heal
      const def = makeDefaultData();
      d.settings = { ...def.settings, ...(d.settings || {}) };
      d.groups = d.groups || def.groups;
      d.exercises = d.exercises || def.exercises;
      d.sessions = d.sessions || [];
      d.bodyweight = d.bodyweight || [];
      return d;
    } catch (e) { return makeDefaultData(); }
  }

  /* ---------------------------------------------------------- unit helpers */
  const KG_TO_LB = 2.2046226218;
  function toDisplayW(kg, unit) {
    if (kg == null) return null;
    const v = unit === 'lbs' ? kg * KG_TO_LB : kg;
    return Math.round(v * 10) / 10;
  }
  function fromDisplayW(val, unit) {
    const v = parseFloat(val);
    if (isNaN(v)) return null;
    return unit === 'lbs' ? v / KG_TO_LB : v;
  }
  function stepInUnit(step, unit) {
    // store steps in kg, show in unit
    return unit === 'lbs' ? Math.round(step * KG_TO_LB * 10) / 10 : step;
  }

  /* ------------------------------------------------- progressive overload */
  function estimate1RM(weightKg, reps) {
    if (!weightKg || !reps) return 0;
    return weightKg * (1 + reps / 30); // Epley
  }

  function sessionsForExercise(data, exId) {
    return data.sessions
      .filter(s => s.exerciseId === exId)
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  // returns { weightKg, reps, sets, status, success } proposal for next session
  function nextTarget(data, ex) {
    const s = data.settings;
    const tReps = ex.targetReps ?? s.targetReps;
    const tSets = ex.targetSets ?? s.targetSets;
    const step = ex.stepOverride ?? (ex.type === 'compound' ? s.compoundStep : s.isolationStep);
    const list = sessionsForExercise(data, ex.id);
    if (!list.length) {
      return { weightKg: null, reps: tReps, sets: tSets, step, status: 'start' };
    }
    const last = list[list.length - 1];
    const reps = last.reps.filter(r => r > 0);
    const hitAllSets = reps.length >= tSets && reps.every(r => r >= tReps);
    if (hitAllSets) {
      return {
        weightKg: last.weight + step, reps: tReps, sets: tSets, step,
        status: 'increase', from: last.weight,
      };
    }
    return {
      weightKg: last.weight, reps: tReps, sets: tSets, step,
      status: 'hold', from: last.weight,
    };
  }

  function prFor(data, exId) {
    const list = sessionsForExercise(data, exId);
    let best = 0, bestW = 0;
    list.forEach(s => {
      s.reps.forEach(r => {
        const e = estimate1RM(s.weight, r);
        if (e > best) best = e;
        if (s.weight > bestW) bestW = s.weight;
      });
    });
    return { est1rm: best, topWeight: bestW };
  }

  /* ----------------------------------------------------------- date utils */
  function relDay(iso, lang) {
    const d = new Date(iso + 'T00:00:00');
    const now = new Date(); now.setHours(0, 0, 0, 0);
    const diff = Math.round((now - d) / 86400000);
    const T = DICT[lang];
    if (diff <= 0) return T.today;
    if (diff === 1) return T.yesterday;
    return diff + (lang === 'nl' ? 'd geleden' : 'd ago');
  }

  function streakCount(data) {
    // consecutive days (ending today or yesterday) with any session OR weigh-in
    const set = new Set();
    data.sessions.forEach(s => set.add(s.date));
    data.bodyweight.forEach(b => set.add(b.date));
    if (!set.size) return 0;
    let count = 0;
    const d = new Date(); d.setHours(0, 0, 0, 0);
    // allow streak to count even if today not logged yet, start from today
    let cursor = new Date(d);
    // if today not logged, start from yesterday
    const iso = x => x.toISOString().slice(0, 10);
    if (!set.has(iso(cursor))) cursor.setDate(cursor.getDate() - 1);
    while (set.has(iso(cursor))) {
      count++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }

  /* ------------------------------------------------------- React provider */
  const StoreContext = React.createContext(null);

  function StoreProvider({ children }) {
    const [data, setData] = React.useState(load);
    const [toast, setToast] = React.useState(null);

    React.useEffect(() => {
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
    }, [data]);

    const showToast = React.useCallback((msg) => {
      setToast(msg);
      clearTimeout(showToast._t);
      showToast._t = setTimeout(() => setToast(null), 2000);
    }, []);

    const actions = React.useMemo(() => ({
      setSettings: (patch) => setData(d => ({ ...d, settings: { ...d.settings, ...patch } })),
      addGroup: (nameNl, nameEn) => setData(d => ({
        ...d, groups: [...d.groups, {
          id: uid(), nl: nameNl, en: nameEn || nameNl,
          icon: (nameNl || '?').slice(0, 2).toUpperCase(), custom: true
        }]
      })),
      deleteGroup: (id) => setData(d => ({
        ...d,
        groups: d.groups.filter(g => g.id !== id),
        exercises: d.exercises.filter(e => e.groupId !== id),
      })),
      addExercise: (groupId, nameNl, nameEn, type) => setData(d => ({
        ...d, exercises: [...d.exercises, {
          id: uid(), groupId, nl: nameNl, en: nameEn || nameNl, type, custom: true
        }]
      })),
      updateExercise: (id, patch) => setData(d => ({
        ...d, exercises: d.exercises.map(e => e.id === id ? { ...e, ...patch } : e)
      })),
      deleteExercise: (id) => setData(d => ({
        ...d,
        exercises: d.exercises.filter(e => e.id !== id),
        sessions: d.sessions.filter(s => s.exerciseId !== id),
      })),
      logSession: (exerciseId, weightKg, reps, date) => setData(d => ({
        ...d, sessions: [...d.sessions, {
          id: uid(), exerciseId, weight: weightKg,
          reps: reps.filter(r => r > 0), date: date || todayISO()
        }]
      })),
      deleteSession: (id) => setData(d => ({ ...d, sessions: d.sessions.filter(s => s.id !== id) })),
      logWeight: (kg, date) => setData(d => {
        const dt = date || todayISO();
        const others = d.bodyweight.filter(b => b.date !== dt);
        return { ...d, bodyweight: [...others, { date: dt, weight: kg }].sort((a, b) => a.date.localeCompare(b.date)) };
      }),
      dismissPrompt: () => setData(d => ({ ...d, settings: { ...d.settings, lastPromptDismissed: todayISO() } })),
      importData: (obj) => setData(() => {
        const def = makeDefaultData();
        return {
          ...def, ...obj,
          settings: { ...def.settings, ...(obj.settings || {}) },
        };
      }),
      resetAll: () => setData(makeDefaultData()),
    }), []);

    const lang = data.settings.lang;
    const T = DICT[lang];
    const ctx = {
      data, setData, actions, showToast, toast,
      lang, T, unit: data.settings.unit,
      uid, todayISO,
    };
    return React.createElement(StoreContext.Provider, { value: ctx }, children);
  }

  function useStore() { return React.useContext(StoreContext); }

  /* ----------------------------------------------------------- exports */
  Object.assign(window, {
    StoreProvider, useStore,
    FORGE_DICT: DICT,
    toDisplayW, fromDisplayW, stepInUnit, KG_TO_LB,
    estimate1RM, nextTarget, prFor, sessionsForExercise,
    relDay, streakCount, makeDefaultData,
    fUid: uid, todayISO,
  });
})();
