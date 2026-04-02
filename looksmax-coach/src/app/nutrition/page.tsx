'use client';

import { useState, useEffect } from 'react';
import { storage } from '@/lib/storage';
import { aiRequest } from '@/lib/api';
import { MealEntry } from '@/types';

const MEAL_TYPES = [
  { value: 'breakfast', label: 'Frukost', icon: '🌅' },
  { value: 'lunch', label: 'Lunch', icon: '☀️' },
  { value: 'dinner', label: 'Middag', icon: '🌙' },
  { value: 'snack', label: 'Mellanmal', icon: '🍎' },
] as const;

export default function NutritionPage() {
  const [meals, setMeals] = useState<MealEntry[]>([]);
  const [mealType, setMealType] = useState<MealEntry['mealType']>('lunch');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setMeals(storage.getMeals());
  }, []);

  async function logMeal() {
    if (!description.trim()) return;

    setLoading(true);
    setError('');

    try {
      const profile = storage.getProfile();
      const data = await aiRequest('analyze_meal', {
        description,
        mealType,
        profile,
      });

      const newMeal: MealEntry = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        mealType,
        description,
        calories: data.calories,
        protein: data.protein,
        carbs: data.carbs,
        fat: data.fat,
        aiRating: data.rating || 5,
        aiFeedback: data.feedback || '',
        improvements: data.improvements || [],
      };

      storage.addMeal(newMeal);
      setMeals([...meals, newMeal]);
      setDescription('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kunde inte analysera maltid');
    } finally {
      setLoading(false);
    }
  }

  const today = new Date().toISOString().split('T')[0];
  const todayMeals = meals.filter((m) => m.date.startsWith(today));
  const totalCalories = todayMeals.reduce((s, m) => s + (m.calories || 0), 0);
  const totalProtein = todayMeals.reduce((s, m) => s + (m.protein || 0), 0);
  const totalCarbs = todayMeals.reduce((s, m) => s + (m.carbs || 0), 0);
  const totalFat = todayMeals.reduce((s, m) => s + (m.fat || 0), 0);
  const avgRating = todayMeals.length
    ? Math.round((todayMeals.reduce((s, m) => s + m.aiRating, 0) / todayMeals.length) * 10) / 10
    : 0;

  const mealsByDate = meals.reduce(
    (acc, meal) => {
      const date = meal.date.split('T')[0];
      if (!acc[date]) acc[date] = [];
      acc[date].push(meal);
      return acc;
    },
    {} as Record<string, MealEntry[]>
  );

  return (
    <div className="animate-fade-in max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-black">
          🥗 <span style={{ color: 'var(--accent)' }}>Naringslogg</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Logga dina maltider och fa AI-analys av din naring
        </p>
      </div>

      {error && (
        <div className="card mb-6" style={{ borderColor: 'var(--danger)' }}>
          <p style={{ color: 'var(--danger)' }}>{error}</p>
        </div>
      )}

      {/* Today's Summary */}
      {todayMeals.length > 0 && (
        <div className="card mb-6">
          <h2 className="font-bold mb-4">Dagens Sammanfattning</h2>
          <div className="grid grid-cols-5 gap-4 text-center">
            <div>
              <div className="text-2xl font-black" style={{ color: 'var(--accent)' }}>
                {totalCalories}
              </div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Kalorier</div>
            </div>
            <div>
              <div className="text-2xl font-black" style={{ color: 'var(--success)' }}>
                {totalProtein}g
              </div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Protein</div>
            </div>
            <div>
              <div className="text-2xl font-black" style={{ color: 'var(--warning)' }}>
                {totalCarbs}g
              </div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Kolhydrater</div>
            </div>
            <div>
              <div className="text-2xl font-black" style={{ color: '#ff9ff3' }}>
                {totalFat}g
              </div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Fett</div>
            </div>
            <div>
              <div
                className="text-2xl font-black"
                style={{
                  color: avgRating >= 7 ? 'var(--success)' : avgRating >= 5 ? 'var(--warning)' : 'var(--danger)',
                }}
              >
                {avgRating}/10
              </div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Betyg</div>
            </div>
          </div>

          {/* Macro bars */}
          <div className="mt-4 space-y-2">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Protein</span>
                <span style={{ color: 'var(--text-muted)' }}>{totalProtein}g / mal ~150g</span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${Math.min((totalProtein / 150) * 100, 100)}%`, background: 'var(--success)' }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Kalorier</span>
                <span style={{ color: 'var(--text-muted)' }}>{totalCalories} / mal ~2500</span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${Math.min((totalCalories / 2500) * 100, 100)}%`, background: 'var(--accent)' }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Log Meal */}
      <div className="card mb-8">
        <h2 className="text-lg font-bold mb-4">Logga Maltid</h2>

        <div className="flex gap-3 mb-4">
          {MEAL_TYPES.map((type) => (
            <button
              key={type.value}
              className="btn-secondary flex items-center gap-2"
              style={{
                borderColor: mealType === type.value ? 'var(--accent)' : 'var(--border)',
                boxShadow: mealType === type.value ? '0 0 15px var(--accent-glow)' : 'none',
              }}
              onClick={() => setMealType(type.value)}
            >
              <span>{type.icon}</span>
              {type.label}
            </button>
          ))}
        </div>

        <textarea
          className="input mb-4"
          placeholder="Beskriv vad du at... t.ex. 'Grillad kyckling 200g med ris 150g och gronsaker, olivolja'"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button
          className="btn-primary flex items-center gap-2"
          onClick={logMeal}
          disabled={loading || !description.trim()}
        >
          {loading ? (
            <>
              <span className="spinner" /> Analyserar...
            </>
          ) : (
            '🤖 Analysera Maltid'
          )}
        </button>
      </div>

      {/* Meal History */}
      {Object.entries(mealsByDate)
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([date, dateMeals]) => (
          <div key={date} className="mb-6">
            <h3 className="font-bold mb-3">
              {date === today ? 'Idag' : new Date(date).toLocaleDateString('sv-SE', { weekday: 'long', day: 'numeric', month: 'long' })}
            </h3>
            <div className="space-y-3">
              {dateMeals.map((meal) => (
                <div key={meal.id} className="card">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">
                        {MEAL_TYPES.find((t) => t.value === meal.mealType)?.icon}
                      </span>
                      <div>
                        <div className="font-bold text-sm">
                          {MEAL_TYPES.find((t) => t.value === meal.mealType)?.label}
                        </div>
                        <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                          {meal.description}
                        </div>
                      </div>
                    </div>
                    <div
                      className="text-xl font-black"
                      style={{
                        color: meal.aiRating >= 7 ? 'var(--success)' : meal.aiRating >= 5 ? 'var(--warning)' : 'var(--danger)',
                      }}
                    >
                      {meal.aiRating}/10
                    </div>
                  </div>

                  {/* Macros */}
                  <div className="flex gap-4 mb-3">
                    {[
                      { label: 'kcal', value: meal.calories, color: 'var(--accent)' },
                      { label: 'protein', value: `${meal.protein}g`, color: 'var(--success)' },
                      { label: 'kolhydrater', value: `${meal.carbs}g`, color: 'var(--warning)' },
                      { label: 'fett', value: `${meal.fat}g`, color: '#ff9ff3' },
                    ].map((macro) => (
                      <div
                        key={macro.label}
                        className="px-3 py-1 rounded-lg text-xs"
                        style={{ background: `${macro.color}15`, color: macro.color }}
                      >
                        <span className="font-bold">{macro.value}</span> {macro.label}
                      </div>
                    ))}
                  </div>

                  {meal.aiFeedback && (
                    <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      {meal.aiFeedback}
                    </p>
                  )}

                  {meal.improvements.length > 0 && (
                    <div className="mt-2">
                      {meal.improvements.map((imp, i) => (
                        <span
                          key={i}
                          className="inline-block mr-2 mb-1 px-2 py-1 rounded-lg text-xs"
                          style={{ background: 'rgba(255,170,0,0.1)', color: 'var(--warning)' }}
                        >
                          💡 {imp}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

      {meals.length === 0 && (
        <div className="card text-center py-12">
          <div className="text-5xl mb-4">🍽️</div>
          <h2 className="text-xl font-bold mb-2">Inga maltider loggade</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Borja logga dina maltider for att fa AI-analys av din naring
          </p>
        </div>
      )}
    </div>
  );
}
