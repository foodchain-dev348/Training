'use client';

import { useState, useEffect, useRef } from 'react';
import { storage } from '@/lib/storage';
import { aiRequest } from '@/lib/api';
import { PhotoEntry } from '@/types';

const PHOTO_TYPES = [
  { value: 'face', label: 'Ansikte', icon: '🧔' },
  { value: 'body_front', label: 'Kropp Framifran', icon: '🧍' },
  { value: 'body_side', label: 'Kropp Sidan', icon: '🧍' },
  { value: 'body_back', label: 'Kropp Bakifran', icon: '🧍' },
] as const;

export default function PhotosPage() {
  const [photos, setPhotos] = useState<PhotoEntry[]>([]);
  const [selectedType, setSelectedType] = useState<PhotoEntry['type']>('face');
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoEntry | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPhotos(storage.getPhotos());
  }, []);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  }

  async function analyzePhoto() {
    if (!preview) return;

    setLoading(true);
    setError('');

    try {
      const previousPhotos = photos.filter((p) => p.type === selectedType);
      const data = await aiRequest('analyze_photo', {
        type: selectedType,
        imageData: preview,
        previousPhotos: previousPhotos.map((p) => ({
          date: p.date,
          score: p.score,
          analysis: p.aiAnalysis,
        })),
      });

      const newPhoto: PhotoEntry = {
        id: Date.now().toString(),
        type: selectedType,
        imageData: preview,
        date: new Date().toISOString(),
        aiAnalysis: data.analysis,
        improvements: data.improvements || [],
        recommendations: data.recommendations || [],
        score: data.score || 5,
      };

      storage.addPhoto(newPhoto);
      setPhotos([...photos, newPhoto]);
      setSelectedPhoto(newPhoto);
      setPreview(null);
      if (fileRef.current) fileRef.current.value = '';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analys misslyckades');
    } finally {
      setLoading(false);
    }
  }

  const photosByType = (type: PhotoEntry['type']) =>
    photos.filter((p) => p.type === type).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="animate-fade-in max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-black">
          📸 <span style={{ color: 'var(--accent)' }}>Foto Analys</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Ladda upp bilder och fa AI-driven analys av ditt ansikte och din kropp
        </p>
      </div>

      {error && (
        <div className="card mb-6" style={{ borderColor: 'var(--danger)' }}>
          <p style={{ color: 'var(--danger)' }}>{error}</p>
        </div>
      )}

      {/* Upload Section */}
      <div className="card mb-8">
        <h2 className="text-lg font-bold mb-4">Ny Analys</h2>

        <div className="flex gap-3 mb-4">
          {PHOTO_TYPES.map((type) => (
            <button
              key={type.value}
              className="btn-secondary flex items-center gap-2"
              style={{
                borderColor: selectedType === type.value ? 'var(--accent)' : 'var(--border)',
                boxShadow: selectedType === type.value ? '0 0 15px var(--accent-glow)' : 'none',
              }}
              onClick={() => setSelectedType(type.value)}
            >
              <span>{type.icon}</span>
              {type.label}
            </button>
          ))}
        </div>

        <div className="flex gap-4">
          <div
            className="flex-1 border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all hover:border-[var(--accent)]"
            style={{ borderColor: preview ? 'var(--accent)' : 'var(--border)' }}
            onClick={() => fileRef.current?.click()}
          >
            {preview ? (
              <img
                src={preview}
                alt="Preview"
                className="max-h-64 mx-auto rounded-xl"
              />
            ) : (
              <>
                <div className="text-4xl mb-2">📷</div>
                <p className="font-medium">Klicka for att valja bild</p>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  JPG, PNG - Max 10MB
                </p>
              </>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileSelect}
            />
          </div>

          {preview && (
            <div className="flex flex-col gap-2">
              <button
                className="btn-primary flex items-center gap-2"
                onClick={analyzePhoto}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner" /> Analyserar...
                  </>
                ) : (
                  '🤖 Analysera med AI'
                )}
              </button>
              <button
                className="btn-secondary"
                onClick={() => {
                  setPreview(null);
                  if (fileRef.current) fileRef.current.value = '';
                }}
              >
                Avbryt
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Selected Photo Analysis */}
      {selectedPhoto && (
        <div className="card mb-8 glow-border">
          <div className="flex gap-6">
            <img
              src={selectedPhoto.imageData}
              alt="Analysis"
              className="w-48 h-48 object-cover rounded-xl"
            />
            <div className="flex-1">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold">Analys</h3>
                <div
                  className="text-3xl font-black"
                  style={{
                    color:
                      (selectedPhoto.score || 0) >= 7
                        ? 'var(--success)'
                        : (selectedPhoto.score || 0) >= 5
                          ? 'var(--warning)'
                          : 'var(--danger)',
                  }}
                >
                  {selectedPhoto.score}/10
                </div>
              </div>
              <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                {selectedPhoto.aiAnalysis}
              </p>

              {selectedPhoto.improvements.length > 0 && (
                <div className="mb-3">
                  <h4 className="font-bold text-sm mb-2" style={{ color: 'var(--warning)' }}>
                    Forbattringsomraden
                  </h4>
                  <ul className="space-y-1">
                    {selectedPhoto.improvements.map((imp, i) => (
                      <li key={i} className="text-sm flex items-start gap-2">
                        <span style={{ color: 'var(--warning)' }}>•</span>
                        <span style={{ color: 'var(--text-secondary)' }}>{imp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedPhoto.recommendations.length > 0 && (
                <div>
                  <h4 className="font-bold text-sm mb-2" style={{ color: 'var(--success)' }}>
                    Rekommendationer
                  </h4>
                  <ul className="space-y-1">
                    {selectedPhoto.recommendations.map((rec, i) => (
                      <li key={i} className="text-sm flex items-start gap-2">
                        <span style={{ color: 'var(--success)' }}>✓</span>
                        <span style={{ color: 'var(--text-secondary)' }}>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Photo History by Type */}
      {PHOTO_TYPES.map((type) => {
        const typePhotos = photosByType(type.value);
        if (typePhotos.length === 0) return null;

        return (
          <div key={type.value} className="mb-8">
            <h2 className="text-lg font-bold mb-4">
              {type.icon} {type.label} ({typePhotos.length})
            </h2>
            <div className="grid grid-cols-4 gap-4">
              {typePhotos.map((photo) => (
                <button
                  key={photo.id}
                  className="card p-2 text-left"
                  onClick={() => setSelectedPhoto(photo)}
                  style={{
                    borderColor: selectedPhoto?.id === photo.id ? 'var(--accent)' : 'var(--border)',
                  }}
                >
                  <img
                    src={photo.imageData}
                    alt={type.label}
                    className="w-full h-32 object-cover rounded-lg mb-2"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {new Date(photo.date).toLocaleDateString('sv-SE')}
                    </span>
                    <span
                      className="text-sm font-bold"
                      style={{
                        color:
                          (photo.score || 0) >= 7
                            ? 'var(--success)'
                            : (photo.score || 0) >= 5
                              ? 'var(--warning)'
                              : 'var(--danger)',
                      }}
                    >
                      {photo.score}/10
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        );
      })}

      {photos.length === 0 && (
        <div className="card text-center py-12">
          <div className="text-5xl mb-4">📸</div>
          <h2 className="text-xl font-bold mb-2">Inga foton annu</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Ladda upp ditt forsta foto for att borja spara din progress
          </p>
        </div>
      )}
    </div>
  );
}
