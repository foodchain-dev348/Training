'use client';

import { useState, useEffect } from 'react';
import { storage } from '@/lib/storage';
import { UserProfile } from '@/types';
import { useRouter } from 'next/navigation';

const GOALS = [
  'Bygga muskler',
  'Minska kroppsfett',
  'Battre kaklinje',
  'Battre hud',
  'Battre hallning',
  'Bredare axlar',
  'V-taper',
  'Storre armar',
  'Six-pack',
  'Battre har',
  'Okad styrka',
  'Battre sjalvfortroende',
];

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    age: 20,
    height: 180,
    weight: 75,
    goals: [],
    experienceLevel: 'beginner',
    createdAt: new Date().toISOString(),
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const existing = storage.getProfile();
    if (existing) setProfile(existing);
  }, []);

  function toggleGoal(goal: string) {
    setProfile((p) => ({
      ...p,
      goals: p.goals.includes(goal)
        ? p.goals.filter((g) => g !== goal)
        : [...p.goals, goal],
    }));
  }

  function saveProfile() {
    storage.setProfile(profile);
    setSaved(true);
    setTimeout(() => {
      router.push('/');
    }, 1000);
  }

  return (
    <div className="animate-fade-in max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-black">
          👤 <span style={{ color: 'var(--accent)' }}>Din Profil</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Fyll i din information for personanpassade rekommendationer
        </p>
      </div>

      <div className="space-y-6">
        {/* Name */}
        <div className="card">
          <label className="block font-bold text-sm mb-2">Namn</label>
          <input
            className="input"
            type="text"
            placeholder="Ditt namn"
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
          />
        </div>

        {/* Basic Stats */}
        <div className="card">
          <h3 className="font-bold mb-4">Grundinfo</h3>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                Alder
              </label>
              <input
                className="input text-center"
                type="number"
                value={profile.age}
                onChange={(e) => setProfile({ ...profile, age: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div>
              <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                Langd (cm)
              </label>
              <input
                className="input text-center"
                type="number"
                value={profile.height}
                onChange={(e) => setProfile({ ...profile, height: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div>
              <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                Vikt (kg)
              </label>
              <input
                className="input text-center"
                type="number"
                value={profile.weight}
                onChange={(e) => setProfile({ ...profile, weight: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>
        </div>

        {/* Experience Level */}
        <div className="card">
          <h3 className="font-bold mb-4">Erfarenhetsniva</h3>
          <div className="grid grid-cols-3 gap-4">
            {[
              { value: 'beginner', label: 'Nyborjare', desc: '0-1 ar', icon: '🌱' },
              { value: 'intermediate', label: 'Mellanliggande', desc: '1-3 ar', icon: '💪' },
              { value: 'advanced', label: 'Avancerad', desc: '3+ ar', icon: '🏆' },
            ].map((level) => (
              <button
                key={level.value}
                className="card text-center"
                style={{
                  borderColor:
                    profile.experienceLevel === level.value ? 'var(--accent)' : 'var(--border)',
                  boxShadow:
                    profile.experienceLevel === level.value
                      ? '0 0 15px var(--accent-glow)'
                      : 'none',
                }}
                onClick={() =>
                  setProfile({
                    ...profile,
                    experienceLevel: level.value as UserProfile['experienceLevel'],
                  })
                }
              >
                <div className="text-2xl mb-1">{level.icon}</div>
                <div className="font-bold text-sm">{level.label}</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {level.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Goals */}
        <div className="card">
          <h3 className="font-bold mb-4">Dina Mal (valj flera)</h3>
          <div className="flex flex-wrap gap-2">
            {GOALS.map((goal) => (
              <button
                key={goal}
                className="badge cursor-pointer transition-all"
                style={{
                  background: profile.goals.includes(goal)
                    ? 'var(--accent)'
                    : 'var(--bg-secondary)',
                  color: profile.goals.includes(goal)
                    ? 'white'
                    : 'var(--text-secondary)',
                  padding: '8px 16px',
                  fontSize: '13px',
                  border: profile.goals.includes(goal)
                    ? '1px solid var(--accent)'
                    : '1px solid var(--border)',
                }}
                onClick={() => toggleGoal(goal)}
              >
                {goal}
              </button>
            ))}
          </div>
        </div>

        {/* Save */}
        <button
          className="btn-primary w-full text-lg py-4"
          onClick={saveProfile}
          disabled={!profile.name.trim()}
        >
          {saved ? '✓ Sparat! Omdirigerar...' : 'Spara Profil'}
        </button>
      </div>
    </div>
  );
}
