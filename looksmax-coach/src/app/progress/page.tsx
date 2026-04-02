'use client';

import { useState, useEffect } from 'react';
import { storage } from '@/lib/storage';
import { aiRequest } from '@/lib/api';
import { MealEntry, PhotoEntry, WeeklyCheckIn } from '@/types';

export default function ProgressPage() {
  const [checkins, setCheckins] = useState<WeeklyCheckIn[]>([]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    totalWorkoutWeeks: 0,
    totalMeals: 0,
    totalPhotos: 0,
    avgNutritionScore: 0,
    latestPhotoScore: 0,
  });

  useEffect(() => {
    setCheckins(storage.getCheckIns());

    const workouts = storage.getWorkouts();
    const meals = storage.getMeals();
    const photos = storage.getPhotos();

    const avgNutrition = meals.length
      ? Math.round((meals.reduce((s: number, m: MealEntry) => s + m.aiRating, 0) / meals.length) * 10) / 10
      : 0;

    const latestPhoto = photos.sort(
      (a: PhotoEntry, b: PhotoEntry) => new Date(b.date).getTime() - new Date(a.date).getTime()
    )[0];

    setStats({
      totalWorkoutWeeks: workouts.length,
      totalMeals: meals.length,
      totalPhotos: photos.length,
      avgNutritionScore: avgNutrition,
      latestPhotoScore: latestPhoto?.score || 0,
    });
  }, []);

  async function doWeeklyCheckin() {
    setLoading(true);
    setError('');

    try {
      const profile = storage.getProfile();
      const workouts = storage.getWorkouts();
      const meals = storage.getMeals();
      const latestWorkout = workouts[workouts.length - 1];

      const completedDays = latestWorkout
        ? latestWorkout.days.filter((d) => d.completed).length
        : 0;
      const plannedDays = latestWorkout
        ? latestWorkout.days.filter((d) => d.type !== 'rest').length
        : 0;

      const recentMeals = meals.slice(-20);
      const avgNutrition = recentMeals.length
        ? Math.round(recentMeals.reduce((s, m) => s + m.aiRating, 0) / recentMeals.length)
        : 5;

      const data = await aiRequest('weekly_checkin', {
        weekData: {
          workoutsCompleted: completedDays,
          workoutsPlanned: plannedDays,
          nutritionScore: avgNutrition,
          notes,
        },
        profile,
      });

      const newCheckin: WeeklyCheckIn = {
        id: Date.now().toString(),
        weekNumber: checkins.length + 1,
        date: new Date().toISOString(),
        workoutsCompleted: completedDays,
        workoutsPlanned: plannedDays,
        nutritionScore: avgNutrition,
        progressNotes: notes,
        aiWeeklySummary: data.summary,
        nextWeekFocus: data.nextWeekFocus,
      };

      storage.addCheckIn(newCheckin);
      setCheckins([...checkins, newCheckin]);
      setNotes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Check-in misslyckades');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="animate-fade-in max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-black">
          📈 <span style={{ color: 'var(--accent)' }}>Progress</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Folj din utveckling och fa veckosammanfattningar
        </p>
      </div>

      {error && (
        <div className="card mb-6" style={{ borderColor: 'var(--danger)' }}>
          <p style={{ color: 'var(--danger)' }}>{error}</p>
        </div>
      )}

      {/* Overall Stats */}
      <div className="grid grid-cols-5 gap-4 mb-8">
        {[
          { label: 'Veckor', value: stats.totalWorkoutWeeks, icon: '📅', color: 'var(--accent)' },
          { label: 'Maltider', value: stats.totalMeals, icon: '🍽️', color: 'var(--success)' },
          { label: 'Foton', value: stats.totalPhotos, icon: '📸', color: '#5b8def' },
          { label: 'Naring Snitt', value: `${stats.avgNutritionScore}/10`, icon: '🥗', color: 'var(--warning)' },
          { label: 'Senaste Foto', value: stats.latestPhotoScore ? `${stats.latestPhotoScore}/10` : '-', icon: '🧔', color: 'var(--gold)' },
        ].map((stat) => (
          <div key={stat.label} className="card text-center">
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className="text-2xl font-black" style={{ color: stat.color }}>
              {stat.value}
            </div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Weekly Check-in */}
      <div className="card mb-8">
        <h2 className="text-lg font-bold mb-4">Vecko Check-in</h2>
        <textarea
          className="input mb-4"
          placeholder="Hur har veckan gatt? Nagra problem, framgang, eller forandringar du markt?"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          style={{ minHeight: 80 }}
        />
        <button
          className="btn-primary flex items-center gap-2"
          onClick={doWeeklyCheckin}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner" /> Analyserar veckan...
            </>
          ) : (
            '🤖 Gor Vecko Check-in'
          )}
        </button>
      </div>

      {/* Check-in History */}
      {checkins.length > 0 && (
        <div>
          <h2 className="text-xl font-bold mb-4">Check-in Historik</h2>
          <div className="space-y-4">
            {[...checkins].reverse().map((checkin) => (
              <div key={checkin.id} className="card">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-bold">Vecka {checkin.weekNumber}</h3>
                    <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                      {new Date(checkin.date).toLocaleDateString('sv-SE', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                      })}
                    </span>
                  </div>
                  <div className="flex gap-4">
                    <div className="text-center">
                      <div className="text-lg font-black" style={{ color: 'var(--accent)' }}>
                        {checkin.workoutsCompleted}/{checkin.workoutsPlanned}
                      </div>
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Traning</div>
                    </div>
                    <div className="text-center">
                      <div
                        className="text-lg font-black"
                        style={{
                          color:
                            checkin.nutritionScore >= 7
                              ? 'var(--success)'
                              : checkin.nutritionScore >= 5
                                ? 'var(--warning)'
                                : 'var(--danger)',
                        }}
                      >
                        {checkin.nutritionScore}/10
                      </div>
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Naring</div>
                    </div>
                  </div>
                </div>

                {checkin.progressNotes && (
                  <div className="p-3 rounded-xl mb-3" style={{ background: 'var(--bg-secondary)' }}>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      📝 {checkin.progressNotes}
                    </p>
                  </div>
                )}

                <div className="space-y-3">
                  <div>
                    <h4 className="font-bold text-sm mb-1" style={{ color: 'var(--accent)' }}>
                      🤖 AI Sammanfattning
                    </h4>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                      {checkin.aiWeeklySummary}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm mb-1" style={{ color: 'var(--success)' }}>
                      🎯 Nasta Veckas Fokus
                    </h4>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                      {checkin.nextWeekFocus}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {checkins.length === 0 && (
        <div className="card text-center py-12">
          <div className="text-5xl mb-4">📈</div>
          <h2 className="text-xl font-bold mb-2">Ingen check-in annu</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Gor din forsta vecko check-in for att borja spara din progress
          </p>
        </div>
      )}
    </div>
  );
}
