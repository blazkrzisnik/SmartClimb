import React, { useState } from 'react';
import { IonContent, IonHeader, IonPage, IonToolbar } from '@ionic/react';
import { ALL_EXERCISES } from '../data/exercises';

const filters = [
  { key: 'bodyweight', label: '💪 Telo', color: '#22C55E' },
  { key: 'hangboard', label: '🤜 Hangboard', color: '#F59E0B' },
  { key: 'core', label: '🔥 Core', color: '#EF4444' },
  { key: 'fingerstrength', label: '☝️ Prsti', color: '#A855F7' },
  { key: 'endurance', label: '🌊 Vzdržlj.', color: '#06B6D4' },
];

const Tab3: React.FC = () => {
  const [filter, setFilter] = useState('bodyweight');
  const [expanded, setExpanded] = useState<number | null>(null);
  const filtered = ALL_EXERCISES.filter(e => e.category === filter);
  const activeFilter = filters.find(f => f.key === filter)!;

  const diffLabel = { beginner: 'Začetnik', intermediate: 'Srednji', advanced: 'Napredni' };
  const diffColor = { beginner: '#22C55E', intermediate: '#F59E0B', advanced: '#EF4444' };

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <div style={{ paddingTop: 8, paddingBottom: 8 }}>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: 'var(--sc-text)' }}>📚 Vaje</h1>
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <div className="sc-page" style={{ paddingTop: 16 }}>

          <div style={{ display: 'flex', gap: 6, marginBottom: 20, overflowX: 'auto', paddingBottom: 4 }}>
            {filters.map(f => (
              <button key={f.key} onClick={() => { setFilter(f.key); setExpanded(null); }} style={{
                flexShrink: 0, padding: '9px 14px',
                background: filter === f.key ? `${f.color}22` : 'var(--sc-card)',
                border: `1.5px solid ${filter === f.key ? f.color : 'var(--sc-border)'}`,
                borderRadius: 12, cursor: 'pointer',
                color: filter === f.key ? f.color : 'var(--sc-text-2)',
                fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap',
              }}>{f.label}</button>
            ))}
          </div>

          {filtered.map(ex => {
            const open = expanded === ex.id;
            return (
              <div key={ex.id} style={{
                background: 'var(--sc-card)', borderRadius: 14, marginBottom: 10,
                border: '1px solid var(--sc-border)',
                borderLeft: `3px solid ${activeFilter.color}`, overflow: 'hidden',
              }}>
                <div onClick={() => setExpanded(open ? null : ex.id)}
                  style={{ padding: '14px 16px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 24 }}>{ex.emoji}</span>
                    <div>
                      <p style={{ margin: '0 0 3px', fontSize: 15, fontWeight: 700, color: 'var(--sc-text)' }}>{ex.name}</p>
                      <p style={{ margin: 0, fontSize: 11, color: 'var(--sc-text-3)' }}>
                        {ex.sets} setov · {ex.reps ? `${ex.reps} ponovitev` : `${ex.duration}s`} · {ex.equipment[0] || 'Brez opreme'}
                      </p>
                    </div>
                  </div>
                  <span style={{
                    background: `${diffColor[ex.difficulty]}22`,
                    color: diffColor[ex.difficulty],
                    fontSize: 10, fontWeight: 700,
                    padding: '3px 8px', borderRadius: 20, flexShrink: 0,
                  }}>{diffLabel[ex.difficulty]}</span>
                </div>

                {open && (
                  <div style={{ padding: '0 16px 16px', borderTop: '1px solid var(--sc-border)' }}>
                    <p style={{ margin: '12px 0 8px', color: 'var(--sc-text-2)', fontSize: 14, lineHeight: 1.6 }}>{ex.desc}</p>
                    <p style={{ margin: '0 0 6px', color: 'var(--sc-text-3)', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.8 }}>Nasveti</p>
                    {ex.tips.map((tip, i) => (
                      <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
                        <span style={{ color: activeFilter.color, flexShrink: 0 }}>•</span>
                        <span style={{ color: 'var(--sc-text-2)', fontSize: 13 }}>{tip}</span>
                      </div>
                    ))}
                    <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
                      {ex.muscles.map(m => (
                        <span key={m} style={{ background: 'var(--sc-card-2)', color: 'var(--sc-text-3)', fontSize: 11, padding: '3px 8px', borderRadius: 20 }}>{m}</span>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                      <div style={{ flex: 1, background: 'var(--sc-card-2)', borderRadius: 10, padding: '10px', textAlign: 'center' }}>
                        <p style={{ margin: 0, color: activeFilter.color, fontSize: 18, fontWeight: 800 }}>{ex.sets}</p>
                        <p style={{ margin: 0, color: 'var(--sc-text-3)', fontSize: 11 }}>setov</p>
                      </div>
                      <div style={{ flex: 1, background: 'var(--sc-card-2)', borderRadius: 10, padding: '10px', textAlign: 'center' }}>
                        <p style={{ margin: 0, color: activeFilter.color, fontSize: 18, fontWeight: 800 }}>{ex.reps || `${ex.duration}s`}</p>
                        <p style={{ margin: 0, color: 'var(--sc-text-3)', fontSize: 11 }}>{ex.reps ? 'ponovitev' : 'sekund'}</p>
                      </div>
                      <div style={{ flex: 1, background: 'var(--sc-card-2)', borderRadius: 10, padding: '10px', textAlign: 'center' }}>
                        <p style={{ margin: 0, color: activeFilter.color, fontSize: 18, fontWeight: 800 }}>{ex.rest}s</p>
                        <p style={{ margin: 0, color: 'var(--sc-text-3)', fontSize: 11 }}>počitek</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Tab3;