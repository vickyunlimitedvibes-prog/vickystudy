import React, { useState, useEffect, useMemo } from 'react';
import { Search, Plus, Trash2, CheckCircle2, Clock, RotateCcw, Sun, Moon, Sparkles, Play, Pause, BarChart3, Layers, HelpCircle, X } from 'lucide-react';
import {
  SHOWCASE_CONFIG,
  INITIAL_RECORDS,
  QUIZ_CARDS,
  ShowcaseRecord,
} from './data/showcaseData';
const __memStorage: Record<string, string> = {};
function readSafeStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(key);
      if (raw) return JSON.parse(raw) as T;
    }
  } catch {}
  try {
    return __memStorage[key] ? (JSON.parse(__memStorage[key]) as T) : fallback;
  } catch {
    return fallback;
  }
}
function writeSafeStorage(key: string, value: unknown): void {
  const serialized = JSON.stringify(value);
  __memStorage[key] = serialized;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, serialized);
    }
  } catch {}
}

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [records, setRecords] = useState<ShowcaseRecord[]>(() =>
    readSafeStorage<ShowcaseRecord[]>(SHOWCASE_CONFIG.storageKey, INITIAL_RECORDS)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(
    INITIAL_RECORDS[0]?.id || null
  );
  const [toast, setToast] = useState<string | null>(null);
  const [workspaceNotes, setWorkspaceNotes] = useState<string>(() =>
    readSafeStorage<string>(
      SHOWCASE_CONFIG.notesStorageKey,
      'Live demo notes: tap any status badge to cycle progress, filter items by status, or add your own record.'
    )
  );

  // New record form state
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newTag, setNewTag] = useState('General');
  const [newMeta, setNewMeta] = useState('Today');
  const [newNotes, setNewNotes] = useState('');

  // Interactive timer state (for timer apps)
  const [timerSeconds, setTimerSeconds] = useState(SHOWCASE_CONFIG.timerMinutes * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Interactive quiz state (for quiz/flashcard apps)
  const [cardIndex, setCardIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [quizAttempts, setQuizAttempts] = useState(0);

  useEffect(() => {
    writeSafeStorage(SHOWCASE_CONFIG.storageKey, records);
  }, [records]);

  useEffect(() => {
    writeSafeStorage(SHOWCASE_CONFIG.notesStorageKey, workspaceNotes);
  }, [workspaceNotes]);

  useEffect(() => {
    if (!timerRunning) return;
    const handle = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setToast('Timer complete! Take a quick stretch or log this milestone.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(handle);
  }, [timerRunning]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const finalStatus = SHOWCASE_CONFIG.statuses[SHOWCASE_CONFIG.statuses.length - 1];

  const stats = useMemo(() => {
    const total = records.length;
    const completed = records.filter((r) => r.status === finalStatus).length;
    const avg =
      total > 0
        ? Math.round(records.reduce((sum, r) => sum + (Number(r.value) || 0), 0) / total)
        : 0;
    return { total, completed, avg };
  }, [records, finalStatus]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((item) => {
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q)
      );
    });
  }, [records, searchQuery, statusFilter]);

  const selectedRecord = useMemo(
    () => records.find((r) => r.id === selectedId) || filteredRecords[0] || null,
    [records, selectedId, filteredRecords]
  );

  const cycleStatus = (id: string) => {
    const list = SHOWCASE_CONFIG.statuses;
    setRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== id) return rec;
        const idx = list.indexOf(rec.status);
        const nextStatus = list[(idx + 1) % list.length];
        const nextVal =
          nextStatus === finalStatus
            ? 100
            : nextStatus === list[0]
            ? Math.min(rec.value, 45)
            : Math.max(rec.value, 72);
        return { ...rec, status: nextStatus, value: nextVal };
      })
    );
    setToast('Status updated');
  };

  const updateProgress = (id: string, nextVal: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(nextVal)));
    setRecords((prev) =>
      prev.map((rec) =>
        rec.id === id
          ? {
              ...rec,
              value: clamped,
              status:
                clamped >= 100
                  ? finalStatus
                  : clamped >= 55 && SHOWCASE_CONFIG.statuses[1]
                  ? SHOWCASE_CONFIG.statuses[1]
                  : rec.status,
            }
          : rec
      )
    );
  };

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newTitle.trim();
    if (!clean) return;
    const item: ShowcaseRecord = {
      id: 'rec-' + Date.now(),
      title: clean,
      subtitle: newSubtitle.trim() || 'Added live during showcase',
      meta: newMeta.trim() || 'Just now',
      status: SHOWCASE_CONFIG.statuses[0],
      value: 50,
      tag: newTag.trim() || 'Custom',
      notes: newNotes.trim() || 'Created interactively inside the live workspace.',
    };
    setRecords((prev) => [item, ...prev]);
    setSelectedId(item.id);
    setNewTitle('');
    setNewSubtitle('');
    setNewMeta('Today');
    setNewNotes('');
    setShowAddForm(false);
    setToast(SHOWCASE_CONFIG.itemNoun + ' added');
  };

  const handleDeleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
    if (selectedId === id) setSelectedId(null);
    setToast('Removed entry');
  };

  const handleResetDemo = () => {
    setRecords(INITIAL_RECORDS);
    setStatusFilter('All');
    setSearchQuery('');
    setTimerRunning(false);
    setTimerSeconds(SHOWCASE_CONFIG.timerMinutes * 60);
    setCardIndex(0);
    setShowAnswer(false);
    setShowHint(false);
    setQuizCorrect(0);
    setQuizAttempts(0);
    setToast('Demo data restored');
  };

  const formatClock = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
  };

  const activeCard = QUIZ_CARDS[cardIndex % QUIZ_CARDS.length];
  const timerTotal = SHOWCASE_CONFIG.timerMinutes * 60;
  const timerPct = timerTotal > 0 ? Math.round(((timerTotal - timerSeconds) / timerTotal) * 100) : 0;

  const surfaceCls = darkMode
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200/90 text-slate-900';
  const mutedCls = darkMode ? 'text-slate-400' : 'text-slate-500';
  const pageBgCls = darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900';

  const getStatusBadgeStyle = (status: string) => {
    const idx = SHOWCASE_CONFIG.statuses.indexOf(status);
    if (idx === SHOWCASE_CONFIG.statuses.length - 1) {
      return darkMode
        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
        : 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    if (idx === 1) {
      return darkMode
        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
        : 'bg-amber-50 text-amber-700 border-amber-200';
    }
    return darkMode
      ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
      : 'bg-indigo-50 text-indigo-700 border-indigo-200';
  };

  return (
    <div className={'min-h-screen flex flex-col transition-colors duration-200 ' + pageBgCls}>
      {/* Sticky Header */}
      <header
        className={
          'sticky top-0 z-20 border-b backdrop-blur-md px-4 sm:px-6 py-3 ' +
          (darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-slate-200')
        }
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0"
              style={{ backgroundColor: SHOWCASE_CONFIG.accent }}
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-sm sm:text-base truncate">
                  {SHOWCASE_CONFIG.title}
                </h1>
                <span
                  className="hidden sm:inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold text-white shrink-0"
                  style={{ backgroundColor: SHOWCASE_CONFIG.secondary }}
                >
                  {SHOWCASE_CONFIG.badge}
                </span>
              </div>
              <p className={'text-xs truncate ' + mutedCls}>{SHOWCASE_CONFIG.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetDemo}
              title="Reset sample data"
              className={
                'px-2.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ' +
                (darkMode
                  ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200'
                  : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700')
              }
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Toggle theme"
              className={
                'p-2 rounded-xl border cursor-pointer transition-colors ' +
                (darkMode
                  ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-amber-300'
                  : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700')
              }
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 space-y-5">
        {/* Live KPI Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className={'rounded-2xl border p-4 shadow-xs ' + surfaceCls}>
            <div className={'text-xs font-semibold mb-1 ' + mutedCls}>
              {SHOWCASE_CONFIG.kpiLabels[0]}
            </div>
            <div className="text-2xl font-black tabular-nums">{stats.total}</div>
            <div className={'text-[11px] mt-1 ' + mutedCls}>Active interactive records</div>
          </div>
          <div className={'rounded-2xl border p-4 shadow-xs ' + surfaceCls}>
            <div className={'text-xs font-semibold mb-1 ' + mutedCls}>
              {SHOWCASE_CONFIG.kpiLabels[1]}
            </div>
            <div className="text-2xl font-black tabular-nums" style={{ color: SHOWCASE_CONFIG.accent }}>
              {stats.completed}
            </div>
            <div className={'text-[11px] mt-1 ' + mutedCls}>Status: {finalStatus}</div>
          </div>
          <div className={'rounded-2xl border p-4 shadow-xs ' + surfaceCls}>
            <div className="flex items-center justify-between text-xs font-semibold mb-1">
              <span className={mutedCls}>{SHOWCASE_CONFIG.kpiLabels[2]}</span>
              <span className="tabular-nums font-bold">{stats.avg}%</span>
            </div>
            <div className={'h-2.5 w-full rounded-full overflow-hidden mt-3 ' + (darkMode ? 'bg-slate-800' : 'bg-slate-100')}>
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: stats.avg + '%', backgroundColor: SHOWCASE_CONFIG.accent }}
              />
            </div>
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className={'inline-flex p-1 rounded-xl border gap-1 ' + surfaceCls}>
            {SHOWCASE_CONFIG.tabs.map((tabLabel, idx) => (
              <button
                key={tabLabel}
                type="button"
                onClick={() => setActiveTab(idx)}
                className={
                  'px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ' +
                  (activeTab === idx
                    ? 'text-white shadow-xs'
                    : darkMode
                    ? 'text-slate-300 hover:bg-slate-800'
                    : 'text-slate-600 hover:bg-slate-100')
                }
                style={activeTab === idx ? { backgroundColor: SHOWCASE_CONFIG.accent } : undefined}
              >
                {idx === 0 && <Layers className="w-3.5 h-3.5" />}
                {idx === 1 && (SHOWCASE_CONFIG.widgetKind === 'timer' ? <Clock className="w-3.5 h-3.5" /> : <BarChart3 className="w-3.5 h-3.5" />)}
                {idx === 2 && <HelpCircle className="w-3.5 h-3.5" />}
                <span>{tabLabel}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveTab(0);
              setShowAddForm((open) => !open);
            }}
            className="px-4 py-2 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer active:scale-95 transition-transform"
            style={{ backgroundColor: SHOWCASE_CONFIG.accent }}
          >
            {showAddForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{showAddForm ? 'Close Form' : SHOWCASE_CONFIG.addButtonLabel}</span>
          </button>
        </div>

        {toast && (
          <div
            className={
              'px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ' +
              (darkMode
                ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800')
            }
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* TAB 0: Main Interactive Records Workspace */}
        {activeTab === 0 && (
          <div className="space-y-4">
            {showAddForm && (
              <form
                onSubmit={handleAddRecord}
                className={'rounded-2xl border p-4 sm:p-5 space-y-3 shadow-sm ' + surfaceCls}
              >
                <div className="font-bold text-sm">
                  Add New {SHOWCASE_CONFIG.itemNoun}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder={SHOWCASE_CONFIG.itemNoun + ' title...'}
                    className={
                      'px-3 py-2 rounded-xl border text-xs outline-none ' +
                      (darkMode
                        ? 'bg-slate-950 border-slate-700 text-slate-100 placeholder-slate-500'
                        : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400')
                    }
                  />
                  <input
                    type="text"
                    value={newSubtitle}
                    onChange={(e) => setNewSubtitle(e.target.value)}
                    placeholder="Details, person, or location..."
                    className={
                      'px-3 py-2 rounded-xl border text-xs outline-none ' +
                      (darkMode
                        ? 'bg-slate-950 border-slate-700 text-slate-100 placeholder-slate-500'
                        : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400')
                    }
                  />
                  <input
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="Category tag..."
                    className={
                      'px-3 py-2 rounded-xl border text-xs outline-none ' +
                      (darkMode
                        ? 'bg-slate-950 border-slate-700 text-slate-100 placeholder-slate-500'
                        : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400')
                    }
                  />
                  <input
                    type="text"
                    value={newMeta}
                    onChange={(e) => setNewMeta(e.target.value)}
                    placeholder="Time, date, or code..."
                    className={
                      'px-3 py-2 rounded-xl border text-xs outline-none ' +
                      (darkMode
                        ? 'bg-slate-950 border-slate-700 text-slate-100 placeholder-slate-500'
                        : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400')
                    }
                  />
                </div>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Optional notes or checklist details..."
                  className={
                    'w-full px-3 py-2 rounded-xl border text-xs outline-none resize-none ' +
                    (darkMode
                      ? 'bg-slate-950 border-slate-700 text-slate-100 placeholder-slate-500'
                      : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400')
                  }
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className={
                      'px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer ' +
                      (darkMode ? 'border-slate-700 text-slate-300' : 'border-slate-200 text-slate-600')
                    }
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-white text-xs font-bold cursor-pointer"
                    style={{ backgroundColor: SHOWCASE_CONFIG.accent }}
                  >
                    Save {SHOWCASE_CONFIG.itemNoun}
                  </button>
                </div>
              </form>
            )}

            {/* Search & Status Filters */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className={'w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ' + mutedCls} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={SHOWCASE_CONFIG.searchPlaceholder}
                  className={
                    'w-full pl-9 pr-3 py-2 rounded-xl border text-xs outline-none ' +
                    (darkMode
                      ? 'bg-slate-900 border-slate-800 text-slate-100 placeholder-slate-500'
                      : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400')
                  }
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {['All', ...SHOWCASE_CONFIG.statuses].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={
                      'px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ' +
                      (statusFilter === st
                        ? 'text-white border-transparent'
                        : darkMode
                        ? 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100')
                    }
                    style={statusFilter === st ? { backgroundColor: SHOWCASE_CONFIG.accent } : undefined}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Cards Grid + Detail Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredRecords.length === 0 ? (
                  <div className={'sm:col-span-2 rounded-2xl border p-8 text-center ' + surfaceCls}>
                    <p className="font-bold text-sm mb-1">No matching items found</p>
                    <p className={'text-xs ' + mutedCls}>
                      Clear your search filter or add a new {SHOWCASE_CONFIG.itemNoun.toLowerCase()}.
                    </p>
                  </div>
                ) : (
                  filteredRecords.map((item) => {
                    const isSelected = selectedRecord?.id === item.id;
                    return (
                      <div
                        key={item.id}
                        onClick={() => setSelectedId(item.id)}
                        className={
                          'rounded-2xl border p-4 cursor-pointer transition-all flex flex-col gap-3 ' +
                          surfaceCls +
                          (isSelected ? ' ring-2 ring-offset-1' : ' hover:shadow-md')
                        }
                        style={isSelected ? { borderColor: SHOWCASE_CONFIG.accent } : undefined}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-bold text-sm leading-snug">{item.title}</h3>
                            <p className={'text-xs mt-0.5 ' + mutedCls}>{item.subtitle}</p>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteRecord(item.id);
                            }}
                            aria-label="Delete item"
                            className={'p-1 rounded-lg hover:bg-rose-50 hover:text-rose-600 cursor-pointer shrink-0 ' + mutedCls}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              cycleStatus(item.id);
                            }}
                            title="Click to cycle status"
                            className={
                              'px-2.5 py-0.5 rounded-md border font-bold cursor-pointer transition-transform active:scale-95 ' +
                              getStatusBadgeStyle(item.status)
                            }
                          >
                            {item.status}
                          </button>
                          <span
                            className={
                              'px-2 py-0.5 rounded-md font-semibold ' +
                              (darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600')
                            }
                          >
                            {item.tag}
                          </span>
                          <span className={'ml-auto font-medium ' + mutedCls}>{item.meta}</span>
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className={mutedCls}>Progress</span>
                            <span className="font-bold tabular-nums">{item.value}%</span>
                          </div>
                          <div className={'h-1.5 w-full rounded-full overflow-hidden ' + (darkMode ? 'bg-slate-800' : 'bg-slate-100')}>
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{ width: item.value + '%', backgroundColor: SHOWCASE_CONFIG.accent }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Detail Inspector Card */}
              <aside className={'rounded-2xl border p-4 sm:p-5 space-y-4 h-fit ' + surfaceCls}>
                {selectedRecord ? (
                  <>
                    <div>
                      <div className={'text-[11px] font-bold uppercase tracking-wider mb-1 ' + mutedCls}>
                        Selected {SHOWCASE_CONFIG.itemNoun}
                      </div>
                      <h3 className="font-extrabold text-base">{selectedRecord.title}</h3>
                      <p className={'text-xs mt-1 ' + mutedCls}>{selectedRecord.subtitle}</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span className={'px-2.5 py-1 rounded-lg border text-xs font-bold ' + getStatusBadgeStyle(selectedRecord.status)}>
                        {selectedRecord.status}
                      </span>
                      <span
                        className={
                          'px-2.5 py-1 rounded-lg text-xs font-semibold ' +
                          (darkMode ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-700')
                        }
                      >
                        {selectedRecord.meta}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span>Adjust Progress</span>
                        <span className="tabular-nums">{selectedRecord.value}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={selectedRecord.value}
                        onChange={(e) => updateProgress(selectedRecord.id, Number(e.target.value))}
                        className="w-full cursor-pointer"
                        style={{ accentColor: SHOWCASE_CONFIG.accent }}
                      />
                    </div>

                    <div
                      className={
                        'p-3 rounded-xl border text-xs leading-relaxed ' +
                        (darkMode ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200/80 text-slate-700')
                      }
                    >
                      {selectedRecord.notes}
                    </div>

                    <button
                      type="button"
                      onClick={() => cycleStatus(selectedRecord.id)}
                      className="w-full py-2.5 rounded-xl text-white text-xs font-bold cursor-pointer active:scale-95 transition-transform"
                      style={{ backgroundColor: SHOWCASE_CONFIG.secondary }}
                    >
                      Advance Status
                    </button>
                  </>
                ) : (
                  <p className={'text-xs ' + mutedCls}>Select any card to inspect details and update progress.</p>
                )}
              </aside>
            </div>
          </div>
        )}

        {/* TAB 1: Interactive Widget (Timer / Quiz / Progress Analytics) */}
        {activeTab === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {SHOWCASE_CONFIG.widgetKind === 'timer' && (
              <section className={'rounded-2xl border p-6 text-center space-y-4 ' + surfaceCls}>
                <div className={'text-xs font-bold uppercase tracking-wider ' + mutedCls}>
                  Interactive Countdown Timer
                </div>
                <div className="text-5xl font-black tabular-nums tracking-tight" style={{ color: SHOWCASE_CONFIG.accent }}>
                  {formatClock(timerSeconds)}
                </div>
                <div className={'h-2.5 w-full rounded-full overflow-hidden ' + (darkMode ? 'bg-slate-800' : 'bg-slate-100')}>
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: timerPct + '%', backgroundColor: SHOWCASE_CONFIG.accent }}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    className="px-5 py-2.5 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    style={{ backgroundColor: SHOWCASE_CONFIG.accent }}
                  >
                    {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>{timerRunning ? 'Pause' : 'Start Timer'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setTimerSeconds(SHOWCASE_CONFIG.timerMinutes * 60);
                    }}
                    className={
                      'px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer ' +
                      (darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50')
                    }
                  >
                    Reset ({SHOWCASE_CONFIG.timerMinutes}m)
                  </button>
                </div>
                <div className="flex items-center justify-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setTimerSeconds((s) => Math.max(60, s - 300))}
                    className={'px-3 py-1 rounded-lg border cursor-pointer ' + (darkMode ? 'border-slate-700' : 'border-slate-200')}
                  >
                    -5 min
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimerSeconds((s) => Math.min(7200, s + 300))}
                    className={'px-3 py-1 rounded-lg border cursor-pointer ' + (darkMode ? 'border-slate-700' : 'border-slate-200')}
                  >
                    +5 min
                  </button>
                </div>
              </section>
            )}

            {SHOWCASE_CONFIG.widgetKind === 'quiz' && activeCard && (
              <section className={'rounded-2xl border p-6 space-y-4 ' + surfaceCls}>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className={mutedCls}>
                    Flashcard {(cardIndex % QUIZ_CARDS.length) + 1} of {QUIZ_CARDS.length}
                  </span>
                  <span style={{ color: SHOWCASE_CONFIG.accent }}>
                    Score: {quizCorrect}/{quizAttempts}
                  </span>
                </div>
                <div
                  className={
                    'rounded-2xl border p-5 min-h-[150px] flex flex-col justify-center gap-3 ' +
                    (darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200')
                  }
                >
                  <p className="text-base font-extrabold leading-snug">{activeCard.prompt}</p>
                  {showHint && !showAnswer && (
                    <p className="text-xs text-amber-600 font-semibold">Hint: {activeCard.hint}</p>
                  )}
                  {showAnswer && (
                    <div
                      className="p-3 rounded-xl text-white text-sm font-bold"
                      style={{ backgroundColor: SHOWCASE_CONFIG.secondary }}
                    >
                      Answer: {activeCard.answer}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    className={
                      'px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer ' +
                      (darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50')
                    }
                  >
                    {showHint ? 'Hide Hint' : 'Show Hint'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAnswer((a) => !a)}
                    className="px-4 py-2 rounded-xl text-white text-xs font-bold cursor-pointer"
                    style={{ backgroundColor: SHOWCASE_CONFIG.accent }}
                  >
                    {showAnswer ? 'Hide Answer' : 'Reveal Answer'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuizCorrect((c) => c + 1);
                      setQuizAttempts((a) => a + 1);
                      setShowAnswer(false);
                      setShowHint(false);
                      setCardIndex((i) => i + 1);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer ml-auto"
                  >
                    Got It →
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuizAttempts((a) => a + 1);
                      setShowAnswer(false);
                      setShowHint(false);
                      setCardIndex((i) => i + 1);
                    }}
                    className={
                      'px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer ' +
                      (darkMode ? 'border-slate-700' : 'border-slate-200')
                    }
                  >
                    Review Later
                  </button>
                </div>
              </section>
            )}

            <section className={'rounded-2xl border p-5 space-y-4 ' + surfaceCls + (SHOWCASE_CONFIG.widgetKind !== 'timer' && SHOWCASE_CONFIG.widgetKind !== 'quiz' ? ' lg:col-span-2' : '')}>
              <h3 className="font-extrabold text-sm">Live Breakdown by {SHOWCASE_CONFIG.itemNoun}</h3>
              <div className="space-y-3">
                {records.map((rec) => (
                  <div key={rec.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-semibold truncate">{rec.title}</span>
                      <span className="tabular-nums font-bold shrink-0">{rec.value}%</span>
                    </div>
                    <div className={'h-2.5 w-full rounded-full overflow-hidden ' + (darkMode ? 'bg-slate-800' : 'bg-slate-100')}>
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: rec.value + '%', backgroundColor: SHOWCASE_CONFIG.accent }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: Highlights & Editable Notes */}
        {activeTab === 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className={'rounded-2xl border p-5 space-y-3 ' + surfaceCls}>
              <h3 className="font-extrabold text-sm">Showcase Highlights</h3>
              <ul className="space-y-2">
                {SHOWCASE_CONFIG.highlights.map((hl) => (
                  <li key={hl} className="flex items-start gap-2 text-xs">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: SHOWCASE_CONFIG.accent }} />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-3 border-t border-slate-200/60 space-y-2">
                <div className={'text-[11px] font-bold uppercase tracking-wider ' + mutedCls}>
                  Try These Live Quick Actions
                </div>
                <div className="flex flex-wrap gap-2">
                  {SHOWCASE_CONFIG.quickActions.map((qa) => (
                    <button
                      key={qa}
                      type="button"
                      onClick={() => {
                        setActiveTab(0);
                        setToast('Action ready: ' + qa);
                      }}
                      className={
                        'px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ' +
                        (darkMode ? 'border-slate-700 bg-slate-800 hover:bg-slate-700' : 'border-slate-200 bg-slate-50 hover:bg-slate-100')
                      }
                    >
                      {qa}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <section className={'rounded-2xl border p-5 space-y-3 ' + surfaceCls}>
              <h3 className="font-extrabold text-sm">Live Workspace Notes</h3>
              <textarea
                rows={8}
                value={workspaceNotes}
                onChange={(e) => setWorkspaceNotes(e.target.value)}
                className={
                  'w-full rounded-xl border p-3 text-xs leading-relaxed outline-none resize-y ' +
                  (darkMode
                    ? 'bg-slate-950 border-slate-800 text-slate-100'
                    : 'bg-slate-50 border-slate-200 text-slate-800')
                }
              />
              <p className={'text-[11px] ' + mutedCls}>
                Saved automatically in your browser session for exhibition demos.
              </p>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}