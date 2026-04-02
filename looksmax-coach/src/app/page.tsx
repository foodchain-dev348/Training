'use client';

import { useEffect, useState } from 'react';
import { storage } from '@/lib/storage';
import { UserProfile, WorkoutPlan, MealEntry } from '@/types';
import Link from 'next/link';

export default function Dashboard() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState({
    totalWorkouts: 0,
    completedToday: 0,
    mealsToday: 0,
    avgNutrition: 0,
    photosCount: 0,
    currentWeek: 1,
  });

  useEffect(() => {
    const p = storage.getProfile();
    setProfile(p);

    const workouts = storage.getWorkouts();
    const meals = storage.getMeals();
    const photos = storage.getPhotos();
    const today = new Date().toISOString().split('T')[0];

    const todayMeals = meals.filter((m: MealEntry) => m.date.startsWith(today));
    const avgNutrition = todayMeals.length
      ? Math.round(todayMeals.reduce((sum: number, m: MealEntry) => sum + m.aiRating, 0) / todayMeals.length)
      : 0;

    const latestWorkout = workouts[workouts.length - 1] as WorkoutPlan | undefined;
    const completedToday = latestWorkout
      ? latestWorkout.days.filter((d) => d.completed).length
      : 0;

    setStats({
      totalWorkouts: workouts.length,
      completedToday,
      mealsToday: todayMeals.length,
      avgNutrition,
      photosCount: photos.length,
      currentWeek: workouts.length || 1,
    });
  }, []);

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center animate-fade-in" style={{ maxWidth: 500 }}>
          <h1 className="text-5xl font-black mb-4">
            <span style={{ color: 'var(--accent)' }}>LOOKS</span>MAX
          </h1>
          <p className="text-lg mb-8" style={{ color: 'var(--text-secondary)' }}>
            Din AI-drivna personliga coach for att bli den basta versionen av dig sjalv
          </p>
          <Link href="/profile" className="btn-primary inline-block text-lg px-8 py-4">
            Kom igang - Skapa din profil
          </Link>
          <div className="grid grid-cols-3 gap-4 mt-12">
            {[
              { icon: '💪', title: 'Training', desc: 'AI-genererade program' },
              { icon: '📸', title: 'Analys', desc: 'Ansikts- & kroppsanalys' },
              { icon: '🥗', title: 'Naring', desc: 'Maltidsuppfoljning' },
            ].map((item) => (
              <div key={item.title} className="card text-center">
                <div className="text-3xl mb-2">{item.icon}</div>
                <div className="font-bold text-sm">{item.title}</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const quickActions = [
    { href: '/training', label: 'Generera Veckoprogram', icon: '💪', color: 'var(--accent)' },
    { href: '/photos', label: 'Ta Foto for Analys', icon: '📸', color: '#0f3460' },
    { href: '/nutrition', label: 'Logga Maltid', icon: '🥗', color: 'var(--success)' },
    { href: '/supplements', label: 'Supplement Plan', icon: '💊', color: 'var(--warning)' },
  ];

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-black">
          Valkommen tillbaka, <span style={{ color: 'var(--accent)' }}>{profile.name}</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Vecka {stats.currentWeek} av din transformation
        </p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Veckoprogram', value: stats.totalWorkouts, icon: '🏋️' },
          { label: 'Pass Klara', value: stats.completedToday, icon: '✅' },
          { label: 'Maltider Idag', value: stats.mealsToday, icon: '🍽️' },
          { label: 'Foton', value: stats.photosCount, icon: '📸' },
        ].map((stat) => (
          <div key={stat.label} className="card text-center">
            <div className="text-2xl mb-2">{stat.icon}</div>
            <div className="text-3xl font-black" style={{ color: 'var(--accent)' }}>
              {stat.value}
            </div>
            <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {stats.avgNutrition > 0 && (
        <div className="card mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold">Dagens Naringspoang</h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Baserat pa {stats.mealsToday} loggade maltider
              </p>
            </div>
            <div
              className="text-4xl font-black"
              style={{
                color: stats.avgNutrition >= 7 ? 'var(--success)' : stats.avgNutrition >= 5 ? 'var(--warning)' : 'var(--danger)',
              }}
            >
              {stats.avgNutrition}/10
            </div>
          </div>
        </div>
      )}

      <h2 className="text-xl font-bold mb-4">Snabbatgarder</h2>
      <div className="grid grid-cols-2 gap-4 mb-8">
        {quickActions.map((action) => (
          <Link key={action.href} href={action.href} className="card flex items-center gap-4 no-underline">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
              style={{ background: `${action.color}20` }}
            >
              {action.icon}
            </div>
            <div>
              <div className="font-bold">{action.label}</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Klicka for att borja
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="card">
        <h3 className="font-bold mb-4">Din Profil</h3>
        <div className="grid grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-black">{profile.age}</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Alder</div>
          </div>
          <div>
            <div className="text-2xl font-black">{profile.height}cm</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Langd</div>
          </div>
          <div>
            <div className="text-2xl font-black">{profile.weight}kg</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Vikt</div>
          </div>
          <div>
            <div className="text-2xl font-black capitalize">{profile.experienceLevel}</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Niva</div>
          </div>
        </div>
      </div>
    </div>
  );
}
