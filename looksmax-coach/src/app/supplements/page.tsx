'use client';

import { useState, useEffect } from 'react';
import { storage } from '@/lib/storage';
import { aiRequest } from '@/lib/api';
import { SupplementPlan, Supplement } from '@/types';

const CATEGORY_INFO: Record<string, { icon: string; color: string; label: string }> = {
  vitamin: { icon: '💛', color: 'var(--warning)', label: 'Vitamin' },
  mineral: { icon: '🔵', color: '#5b8def', label: 'Mineral' },
  electrolyte: { icon: '⚡', color: 'var(--gold)', label: 'Elektrolyt' },
  amino_acid: { icon: '💪', color: 'var(--accent)', label: 'Aminosyra' },
  other: { icon: '💊', color: 'var(--text-secondary)', label: 'Ovrigt' },
};

export default function SupplementsPage() {
  const [plans, setPlans] = useState<SupplementPlan[]>([]);
  const [currentPlan, setCurrentPlan] = useState<SupplementPlan | null>(null);
  const [issues, setIssues] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const s = storage.getSupplements();
    setPlans(s);
    if (s.length > 0) setCurrentPlan(s[s.length - 1]);
  }, []);

  async function generatePlan() {
    setLoading(true);
    setError('');

    try {
      const profile = storage.getProfile();
      const data = await aiRequest('generate_supplements', {
        profile,
        currentIssues: issues || undefined,
      });

      const newPlan: SupplementPlan = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        supplements: data.supplements || [],
        aiReasoning: data.reasoning || '',
      };

      storage.setSupplements(newPlan);
      setPlans([...plans, newPlan]);
      setCurrentPlan(newPlan);
      setIssues('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kunde inte generera plan');
    } finally {
      setLoading(false);
    }
  }

  const groupedSupplements = currentPlan?.supplements.reduce(
    (acc, supp) => {
      const cat = supp.category || 'other';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(supp);
      return acc;
    },
    {} as Record<string, Supplement[]>
  );

  return (
    <div className="animate-fade-in max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-black">
          💊 <span style={{ color: 'var(--accent)' }}>Supplements</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Personliga rekommendationer for vitaminer, mineraler och elektrolyter
        </p>
      </div>

      {error && (
        <div className="card mb-6" style={{ borderColor: 'var(--danger)' }}>
          <p style={{ color: 'var(--danger)' }}>{error}</p>
        </div>
      )}

      {/* Generate Plan */}
      <div className="card mb-8">
        <h2 className="text-lg font-bold mb-4">Generera Supplement-plan</h2>
        <textarea
          className="input mb-4"
          placeholder="Beskriv eventuella problem eller mal... t.ex. 'Jag sover daligt, har lag energi pa morgonen, vill bygga muskler snabbare'"
          value={issues}
          onChange={(e) => setIssues(e.target.value)}
          style={{ minHeight: 80 }}
        />
        <button
          className="btn-primary flex items-center gap-2"
          onClick={generatePlan}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner" /> Genererar...
            </>
          ) : (
            '🤖 Generera AI Supplement-plan'
          )}
        </button>
      </div>

      {/* Current Plan */}
      {currentPlan && groupedSupplements && (
        <>
          {/* AI Reasoning */}
          {currentPlan.aiReasoning && (
            <div className="card mb-6" style={{ borderColor: 'var(--accent)', borderLeftWidth: 3 }}>
              <h3 className="font-bold mb-2" style={{ color: 'var(--accent)' }}>
                🤖 AI Motivering
              </h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                {currentPlan.aiReasoning}
              </p>
            </div>
          )}

          {/* Supplements by Category */}
          {Object.entries(groupedSupplements).map(([category, supplements]) => {
            const info = CATEGORY_INFO[category] || CATEGORY_INFO.other;
            return (
              <div key={category} className="mb-6">
                <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                  <span>{info.icon}</span>
                  <span style={{ color: info.color }}>{info.label}</span>
                  <span className="badge" style={{ background: `${info.color}20`, color: info.color }}>
                    {supplements.length}
                  </span>
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  {supplements.map((supp, i) => (
                    <div key={i} className="card">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-bold">{supp.name}</h3>
                        <span
                          className="badge"
                          style={{ background: `${info.color}20`, color: info.color }}
                        >
                          {supp.dosage}
                        </span>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <span>⏰</span>
                          <span style={{ color: 'var(--text-secondary)' }}>{supp.timing}</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <span>📋</span>
                          <span style={{ color: 'var(--text-secondary)' }}>{supp.reason}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Daily Schedule Summary */}
          <div className="card mt-6">
            <h2 className="text-lg font-bold mb-4">📅 Daglig Schema</h2>
            <div className="space-y-3">
              {['morgon', 'formiddag', 'lunch', 'eftermiddag', 'kvall', 'natt'].map((time) => {
                const timeSuppls = currentPlan.supplements.filter((s) =>
                  s.timing.toLowerCase().includes(time)
                );
                if (timeSuppls.length === 0) return null;
                return (
                  <div key={time} className="flex items-center gap-4 p-3 rounded-xl" style={{ background: 'var(--bg-secondary)' }}>
                    <div className="w-24 font-bold text-sm capitalize">{time}</div>
                    <div className="flex flex-wrap gap-2">
                      {timeSuppls.map((s, i) => (
                        <span
                          key={i}
                          className="badge"
                          style={{
                            background: `${(CATEGORY_INFO[s.category] || CATEGORY_INFO.other).color}20`,
                            color: (CATEGORY_INFO[s.category] || CATEGORY_INFO.other).color,
                          }}
                        >
                          {s.name} - {s.dosage}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {!currentPlan && !loading && (
        <div className="card text-center py-12">
          <div className="text-5xl mb-4">💊</div>
          <h2 className="text-xl font-bold mb-2">Ingen supplement-plan annu</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Generera din forsta AI-drivna supplement-plan
          </p>
        </div>
      )}
    </div>
  );
}
