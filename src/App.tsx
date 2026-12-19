import React, { useState } from 'react';
export default function App() {
  const [tab, setTab] = useState('Practice Hub');
  const [track, setTrack] = useState('JEE Physics');
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);

  const tracks = ['JEE Physics', 'JEE Chemistry', 'GATE CS'];
  const tabs = ['Practice Hub', 'My Quizzes', 'Leaderboard', 'Settings'];

  return (
    <div
      className="min-h-screen flex flex-col font-sans layout-shell"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
    >
      {/* Header */}
      <header
        className="h-16 px-6 flex items-center justify-between"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderBottom: `1px solid var(--border-subtle)`,
        }}
      >
        <h1 className="font-black text-base tracking-tight">Vickystudy</h1>
        <div className="flex items-center gap-3">
          <div
            className="px-3 py-1 rounded-token text-xs font-mono font-bold"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent-foreground)',
            }}
          >
            Score: {score}
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div
        className="flex gap-2 px-6 py-3"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderBottom: `1px solid var(--border-subtle)`,
        }}
      >
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className="px-4 py-2 rounded-token text-xs font-bold cursor-pointer"
            style={
              tab === t
                ? { backgroundColor: 'var(--accent-primary)', color: 'var(--accent-foreground)' }
                : { backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)', opacity: 0.8 }
            }
          >
            {t}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-8 flex flex-col justify-center space-y-6">
        {tab === 'Practice Hub' && (
          <div className="space-y-6">
            {/* Track Selector */}
            <div className="flex gap-2">
              {tracks.map((tr) => (
                <button
                  key={tr}
                  type="button"
                  onClick={() => setTrack(tr)}
                  className="px-3 py-1.5 rounded-token text-xs font-bold cursor-pointer"
                  style={
                    track === tr
                      ? { backgroundColor: 'var(--accent-primary)', color: 'var(--accent-foreground)' }
                      : { backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }
                  }
                >
                  {tr}
                </button>
              ))}
            </div>

            {/* Question Card */}
            <div
              className="border rounded-token p-8 space-y-6"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <span
                className="text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-token"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-foreground)',
                }}
              >
                Active Track: {track}
              </span>
              <h2 className="text-xl font-black">
                What is the primary design principle of modular React components?
              </h2>
              <div className="space-y-3">
                {[
                  'Single responsibility and pure props',
                  'Global mutable state mutation',
                  'Tight coupling across pages',
                  'Hardcoded API secrets',
                ].map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setAnswered(true);
                      if (idx === 0) setScore((s) => s + 10);
                    }}
                    className="w-full text-left p-4 rounded-token font-bold text-xs cursor-pointer transition-all"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      border: `1px solid var(--border-subtle)`,
                      color: 'var(--text-primary)',
                    }}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {answered && (
                <div
                  className="p-4 rounded-token text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    border: `1px solid var(--status-success)`,
                    color: 'var(--status-success)',
                  }}
                >
                  Correct! Modular components isolate state and improve reusability.
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'My Quizzes' && (
          <div
            className="border rounded-token p-8"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <h2 className="font-bold text-base">My Saved Quizzes</h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
              No custom quizzes created yet.
            </p>
          </div>
        )}

        {tab === 'Leaderboard' && (
          <div
            className="border rounded-token p-8"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <h2 className="font-bold text-base">Global Leaderboard</h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
              1. Ginne Vikas - 1,420 pts
            </p>
          </div>
        )}

        {tab === 'Settings' && (
          <div
            className="border rounded-token p-8"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <h2 className="font-bold text-base">Quiz Settings</h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
              Dark mode & notifications enabled.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}