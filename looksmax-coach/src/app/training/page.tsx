'use client';

import { useState, useEffect } from 'react';
import { storage } from '@/lib/storage';
import { aiRequest } from '@/lib/api';
import { WorkoutPlan, WorkoutDay, Exercise } from '@/types';

export default function TrainingPage() {
  const [workouts, setWorkouts] = useState<WorkoutPlan[]>([]);
  const [currentPlan, setCurrentPlan] = useState<WorkoutPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const w = storage.getWorkouts();
    setWorkouts(w);
    if (w.length > 0) setCurrentPlan(w[w.length - 1]);
  }, []);

  async function generateWorkout() {
    const profile = storage.getProfile();
    if (!profile) {
      setError('Skapa din profil forst!');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await aiRequest('generate_workout', {
        profile,
        weekNumber: workouts.length + 1,
        previousWorkouts: workouts.slice(-2).map((w) => ({
          week: w.weekNumber,
          focus: w.focus,
        })),
      });

      const newPlan: WorkoutPlan = {
        id: Date.now().toString(),
        weekNumber: workouts.length + 1,
        days: data.days.map((d: WorkoutDay) => ({ ...d, completed: false })),
        focus: data.focus,
        createdAt: new Date().toISOString(),
        aiNotes: data.aiNotes,
      };

      storage.addWorkout(newPlan);
      setWorkouts([...workouts, newPlan]);
      setCurrentPlan(newPlan);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kunde inte generera program');
    } finally {
      setLoading(false);
    }
  }

  function toggleDayCompleted(dayIndex: number) {
    if (!currentPlan) return;
    const updated = { ...currentPlan };
    updated.days = updated.days.map((d, i) =>
      i === dayIndex ? { ...d, completed: !d.completed } : d
    );
    storage.updateWorkout(updated);
    setCurrentPlan(updated);
  }

  const completedCount = currentPlan?.days.filter((d) => d.completed).length || 0;
  const totalDays = currentPlan?.days.filter((d) => d.type !== 'rest').length || 0;

  return (
    <div className="animate-fade-in max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black">
            💪 <span style={{ color: 'var(--accent)' }}>Traningsprogram</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            AI-genererade veckoprogram for maximal gains
          </p>
        </div>
        <button
          className="btn-primary flex items-center gap-2"
          onClick={generateWorkout}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner" /> Genererar...
            </>
          ) : (
            `Generera Vecka ${workouts.length + 1}`
          )}
        </button>
      </div>

      {error && (
        <div className="card mb-6" style={{ borderColor: 'var(--danger)' }}>
          <p style={{ color: 'var(--danger)' }}>{error}</p>
        </div>
      )}

      {currentPlan && (
        <>
          {/* Week Overview */}
          <div className="card mb-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold">Vecka {currentPlan.weekNumber}</h2>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {currentPlan.focus}
                </p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-black" style={{ color: 'var(--accent)' }}>
                  {completedCount}/{totalDays}
                </div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Pass klara</div>
              </div>
            </div>

            <div className="progress-bar">
              <div
                className="progress-bar-fill"
                style={{
                  width: `${totalDays > 0 ? (completedCount / totalDays) * 100 : 0}%`,
                  background: 'var(--accent)',
                }}
              />
            </div>
          </div>

          {/* AI Notes */}
          {currentPlan.aiNotes && (
            <div className="card mb-6" style={{ borderColor: 'var(--accent)', borderLeftWidth: 3 }}>
              <h3 className="font-bold mb-2" style={{ color: 'var(--accent)' }}>
                🤖 AI Coach Sager
              </h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                {currentPlan.aiNotes}
              </p>
            </div>
          )}

          {/* Daily Plans */}
          <div className="space-y-4">
            {currentPlan.days.map((day: WorkoutDay, dayIndex: number) => (
              <div
                key={dayIndex}
                className="card"
                style={{
                  opacity: day.completed ? 0.6 : 1,
                  borderColor: day.completed ? 'var(--success)' : 'var(--border)',
                }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <button
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-all"
                      style={{
                        background: day.completed ? 'var(--success)' : 'var(--bg-secondary)',
                        border: `1px solid ${day.completed ? 'var(--success)' : 'var(--border)'}`,
                      }}
                      onClick={() => toggleDayCompleted(dayIndex)}
                    >
                      {day.completed ? '✓' : ''}
                    </button>
                    <div>
                      <h3 className="font-bold">{day.day}</h3>
                      <span
                        className="badge"
                        style={{
                          background: day.type === 'rest' ? 'rgba(100,100,120,0.15)' : 'rgba(233,69,96,0.15)',
                          color: day.type === 'rest' ? 'var(--text-muted)' : 'var(--accent)',
                        }}
                      >
                        {day.type.toUpperCase()}
                      </span>
                    </div>
                  </div>
                  {day.exercises?.length > 0 && (
                    <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                      {day.exercises.length} ovningar
                    </span>
                  )}
                </div>

                {day.exercises?.length > 0 && (
                  <div className="space-y-2">
                    {day.exercises.map((ex: Exercise, exIndex: number) => (
                      <div
                        key={exIndex}
                        className="flex items-center justify-between p-3 rounded-xl"
                        style={{ background: 'var(--bg-secondary)' }}
                      >
                        <div className="flex-1">
                          <div className="font-medium text-sm">{ex.name}</div>
                          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                            {ex.muscleGroup}
                            {ex.notes && ` • ${ex.notes}`}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold" style={{ color: 'var(--accent)' }}>
                            {ex.sets} x {ex.reps}
                          </div>
                          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                            Vila: {ex.restSeconds}s
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Previous Weeks */}
          {workouts.length > 1 && (
            <div className="mt-8">
              <h2 className="text-xl font-bold mb-4">Tidigare Veckor</h2>
              <div className="grid grid-cols-3 gap-4">
                {workouts
                  .slice(0, -1)
                  .reverse()
                  .map((w) => (
                    <button
                      key={w.id}
                      className="card text-left"
                      onClick={() => setCurrentPlan(w)}
                    >
                      <div className="font-bold">Vecka {w.weekNumber}</div>
                      <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                        {w.focus}
                      </div>
                      <div className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
                        {w.days.filter((d) => d.completed).length}/{w.days.filter((d) => d.type !== 'rest').length} klara
                      </div>
                    </button>
                  ))}
              </div>
            </div>
          )}
        </>
      )}

      {!currentPlan && !loading && (
        <div className="card text-center py-16">
          <div className="text-5xl mb-4">🏋️</div>
          <h2 className="text-xl font-bold mb-2">Inget program annu</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Klicka &quot;Generera Vecka 1&quot; for att fa ditt forsta AI-genererade traningsprogram
          </p>
        </div>
      )}
    </div>
  );
}
