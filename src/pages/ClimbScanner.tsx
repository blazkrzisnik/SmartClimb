import React, { useState, useRef } from 'react';
import { IonPage, IonContent, IonHeader, IonToolbar, IonModal, IonRange } from '@ionic/react';
import { useAuth } from '../context/AuthContext';
import { useHistory } from 'react-router-dom';

const DIFFICULTY_COLORS: Record<string, { color: string; label: string; bg: string }> = {
  'V0': { color: '#22C55E', label: 'V0 — Začetnik', bg: 'rgba(34,197,94,0.15)' },
  'V1': { color: '#84CC16', label: 'V1 — Lahka', bg: 'rgba(132,204,22,0.15)' },
  'V2': { color: '#EAB308', label: 'V2 — Srednja', bg: 'rgba(234,179,8,0.15)' },
  'V3': { color: '#F97316', label: 'V3 — Težja', bg: 'rgba(249,115,22,0.15)' },
  'V4': { color: '#EF4444', label: 'V4 — Napredna', bg: 'rgba(239,68,68,0.15)' },
  'V5': { color: '#EC4899', label: 'V5 — Ekspert', bg: 'rgba(236,72,153,0.15)' },
  'V6': { color: '#A855F7', label: 'V6 — Elite', bg: 'rgba(168,85,247,0.15)' },
  'V7': { color: '#6366F1', label: 'V7 — Master', bg: 'rgba(99,102,241,0.15)' },
  'V8': { color: '#3B82F6', label: 'V8 — Pro', bg: 'rgba(59,130,246,0.15)' },
  'V9': { color: '#06B6D4', label: 'V9 — Legenda', bg: 'rgba(6,182,212,0.15)' },
};

interface Hold {
  id: number;
  x: number;
  y: number;
  difficulty: string;
  color: string;
  size: number;
  suggested: boolean;
}

const generateSuggestedHolds = (existing: Hold[], difficulty: string): Hold[] => {
  const diffIndex = parseInt(difficulty.replace('V', ''));
  const holdCount = Math.max(4, 12 - diffIndex);
  const minDist = Math.max(8, 22 - diffIndex * 1.5);
  const suggested: Hold[] = [];
  const all = [...existing];
  let attempts = 0;

  while (suggested.length < holdCount && attempts < 600) {
    attempts++;
    const yBias = diffIndex > 4 ? Math.random() * 55 + 10 : Math.random() * 75 + 10;
    const candidate = { x: Math.random() * 78 + 11, y: yBias };
    const tooClose = all.some(h => Math.hypot(h.x - candidate.x, h.y - candidate.y) < minDist);

    if (!tooClose) {
      const h: Hold = {
        id: Date.now() + suggested.length + Math.random(),
        x: candidate.x, y: candidate.y,
        difficulty,
        color: DIFFICULTY_COLORS[difficulty].color,
        size: Math.max(18, 34 - diffIndex * 1.5),
        suggested: true,
      };
      suggested.push(h);
      all.push(h);
    }
  }
  return suggested;
};

const ClimbScanner: React.FC = () => {
  const { user } = useAuth();
  const history = useHistory();
  const [image, setImage] = useState<string | null>(null);
  const [holds, setHolds] = useState<Hold[]>([]);
  const [selectedDifficulty, setSelectedDifficulty] = useState('V3');
  const [holdSize, setHoldSize] = useState(28);
  const [showDiffModal, setShowDiffModal] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [showSuggestModal, setShowSuggestModal] = useState(false);
  const [isErasing, setIsErasing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const diffInfo = DIFFICULTY_COLORS[selectedDifficulty];

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => { setImage(ev.target?.result as string); setHolds([]); };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!image || !imageRef.current) return;
    const rect = imageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    if (isErasing) {
      if (holds.length === 0) return;
      const closest = holds.reduce((p, c) =>
        Math.hypot(c.x - x, c.y - y) < Math.hypot(p.x - x, p.y - y) ? c : p
      );
      if (Math.hypot(closest.x - x, closest.y - y) < 7) {
        setHolds(h => h.filter(hold => hold.id !== closest.id));
      }
      return;
    }

    setHolds(prev => [...prev, {
      id: Date.now(),
      x, y, difficulty: selectedDifficulty,
      color: diffInfo.color, size: holdSize, suggested: false,
    }]);
  };

  const handleSmartSuggest = () => {
    if (!user?.isPro) { history.push('/app/premium'); return; }
    setHolds(prev => [...prev, ...generateSuggestedHolds(prev, selectedDifficulty)]);
    setShowSuggestModal(false);
  };

  const manualCount = holds.filter(h => !h.suggested).length;
  const aiCount = holds.filter(h => h.suggested).length;

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, paddingBottom: 8 }}>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: 'var(--sc-text)' }}>🧗 Skeniraj</h1>
            {image && (
              <button onClick={() => setHolds([])} style={{
                background: 'rgba(239,68,68,0.15)', border: 'none', borderRadius: 8,
                padding: '6px 12px', color: '#EF4444', fontSize: 13, fontWeight: 600, cursor: 'pointer',
              }}>Počisti</button>
            )}
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <div className="sc-page" style={{ paddingTop: 8 }}>
          {!image ? (
            <div style={{ marginTop: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
              <div style={{
                width: 100, height: 100, borderRadius: '50%',
                background: 'linear-gradient(135deg, #1D4ED8, #3B82F6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 46, boxShadow: '0 0 40px rgba(59,130,246,0.3)',
              }}>🧗</div>
              <div style={{ textAlign: 'center' }}>
                <h2 style={{ color: 'var(--sc-text)', fontWeight: 800, fontSize: 22, margin: '0 0 6px' }}>Označi svojo pot</h2>
                <p style={{ color: 'var(--sc-text-2)', fontSize: 14, margin: 0, lineHeight: 1.6 }}>Slikaj steno, izberi težavnost in označi oprimke</p>
              </div>
              {[
                { emoji: '📸', text: 'Slikaj ali naloži sliko stene' },
                { emoji: '🎯', text: 'Izberi težavnost (V0–V9)' },
                { emoji: '👆', text: 'Tapni oprimke ročno' },
                { emoji: '🤖', text: 'PRO: Smart Suggest avtomatsko označi' },
              ].map((s, i) => (
                <div key={i} className="sc-card" style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8, padding: '12px 16px', boxSizing: 'border-box' }}>
                  <span style={{ fontSize: 20 }}>{s.emoji}</span>
                  <span style={{ color: 'var(--sc-text-2)', fontSize: 14 }}>{s.text}</span>
                </div>
              ))}
              <button onClick={() => fileInputRef.current?.click()} style={{
                width: '100%', padding: 18,
                background: 'linear-gradient(135deg, #1D4ED8, #3B82F6)',
                color: '#fff', border: 'none', borderRadius: 16,
                fontSize: 17, fontWeight: 700, cursor: 'pointer',
              }}>📸 Odpri kamero / galerijo</button>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                <button onClick={() => setShowDiffModal(true)} style={{
                  flex: 1, padding: '10px 12px',
                  background: diffInfo.bg, border: `1.5px solid ${diffInfo.color}`,
                  borderRadius: 12, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  <div style={{ width: 14, height: 14, borderRadius: '50%', background: diffInfo.color }} />
                  <span style={{ color: diffInfo.color, fontWeight: 700, fontSize: 14 }}>{selectedDifficulty}</span>
                  <span style={{ color: 'var(--sc-text-3)', fontSize: 11 }}>▼</span>
                </button>
                <button onClick={() => setIsErasing(!isErasing)} style={{
                  padding: '10px 14px',
                  background: isErasing ? 'rgba(239,68,68,0.2)' : 'var(--sc-card)',
                  border: `1.5px solid ${isErasing ? '#EF4444' : 'var(--sc-border)'}`,
                  borderRadius: 12, cursor: 'pointer',
                  color: isErasing ? '#EF4444' : 'var(--sc-text-2)', fontSize: 13, fontWeight: 600,
                }}>🗑️</button>
                <button onClick={() => fileInputRef.current?.click()} style={{
                  padding: '10px 14px', background: 'var(--sc-card)',
                  border: '1.5px solid var(--sc-border)', borderRadius: 12,
                  cursor: 'pointer', color: 'var(--sc-text-2)', fontSize: 16,
                }}>📸</button>
              </div>

              <button onClick={() => setShowSuggestModal(true)} style={{
                width: '100%', padding: '12px',
                background: user?.isPro ? 'linear-gradient(135deg, rgba(168,85,247,0.2), rgba(99,102,241,0.2))' : 'var(--sc-card)',
                border: `1.5px solid ${user?.isPro ? '#A855F7' : 'var(--sc-border)'}`,
                borderRadius: 12, cursor: 'pointer', marginBottom: 10,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}>
                <span style={{ fontSize: 16 }}>🤖</span>
                <span style={{ color: user?.isPro ? '#A855F7' : 'var(--sc-text-2)', fontWeight: 700, fontSize: 14 }}>Smart Suggest</span>
                {!user?.isPro && <span style={{ background: 'linear-gradient(135deg, #F59E0B, #EF4444)', color: '#fff', fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 6 }}>PRO</span>}
              </button>

              <div className="sc-card" style={{ padding: '10px 14px', marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ color: 'var(--sc-text-2)', fontSize: 12 }}>Velikost oprimka</span>
                  <span style={{ color: 'var(--sc-accent)', fontSize: 12, fontWeight: 600 }}>{holdSize}px</span>
                </div>
                <IonRange min={12} max={55} value={holdSize} onIonChange={e => setHoldSize(e.detail.value as number)} color="primary" style={{ padding: 0, height: 24 }} />
              </div>

              <div ref={imageRef} onClick={handleTap} style={{
                position: 'relative', width: '100%', borderRadius: 16, overflow: 'hidden',
                cursor: 'crosshair', border: `2px solid ${isErasing ? '#EF4444' : 'var(--sc-border)'}`,
                userSelect: 'none',
              }}>
                <img src={image} alt="Stena" style={{ width: '100%', display: 'block', pointerEvents: 'none' }} draggable={false} />
                {holds.map(hold => (
                  <div key={hold.id} style={{
                    position: 'absolute', left: `${hold.x}%`, top: `${hold.y}%`,
                    transform: 'translate(-50%, -50%)',
                    width: hold.size, height: hold.size, borderRadius: '50%',
                    border: `3px solid ${hold.color}`,
                    background: `${hold.color}33`,
                    boxShadow: `0 0 ${hold.suggested ? 18 : 10}px ${hold.color}99`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    pointerEvents: 'none',
                  }}>
                    {hold.suggested
                      ? <span style={{ fontSize: hold.size * 0.35, color: hold.color, lineHeight: 1 }}>★</span>
                      : <div style={{ width: 5, height: 5, borderRadius: '50%', background: hold.color }} />
                    }
                  </div>
                ))}
                {holds.length === 0 && (
                  <div style={{
                    position: 'absolute', top: '50%', left: '50%',
                    transform: 'translate(-50%, -50%)',
                    background: 'rgba(0,0,0,0.75)', borderRadius: 12,
                    padding: '10px 18px', color: '#fff', fontSize: 14,
                    textAlign: 'center', pointerEvents: 'none',
                  }}>👆 Tapni oprimke na steni</div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 10 }}>
                {[
                  { label: 'Skupaj', value: holds.length, color: 'var(--sc-text)' },
                  { label: 'Ročno', value: manualCount, color: 'var(--sc-accent)' },
                  { label: 'AI', value: aiCount, color: '#A855F7' },
                ].map(s => (
                  <div key={s.label} className="sc-card" style={{ padding: 10, textAlign: 'center', marginBottom: 0 }}>
                    <p style={{ margin: 0, color: 'var(--sc-text-3)', fontSize: 10 }}>{s.label}</p>
                    <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</p>
                  </div>
                ))}
              </div>

              <button onClick={() => setShowSummary(true)} style={{
                width: '100%', padding: 16, marginTop: 10,
                background: 'linear-gradient(135deg, #1D4ED8, #3B82F6)',
                color: '#fff', border: 'none', borderRadius: 14,
                fontSize: 16, fontWeight: 700, cursor: 'pointer',
              }}>Zaključi pot ✓</button>
            </>
          )}

          <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleImageSelect} style={{ display: 'none' }} />
        </div>

        <IonModal isOpen={showDiffModal} onDidDismiss={() => setShowDiffModal(false)} initialBreakpoint={0.65} breakpoints={[0, 0.65]}>
          <div style={{ background: '#0D0D0D', padding: '20px 16px', height: '100%', overflowY: 'auto' }}>
            <h2 style={{ color: 'var(--sc-text)', fontWeight: 800, textAlign: 'center', margin: '0 0 16px' }}>Izberi težavnost</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {Object.entries(DIFFICULTY_COLORS).map(([key, val]) => (
                <button key={key} onClick={() => { setSelectedDifficulty(key); setShowDiffModal(false); }} style={{
                  padding: '14px 12px',
                  background: selectedDifficulty === key ? val.bg : 'var(--sc-card)',
                  border: `2px solid ${selectedDifficulty === key ? val.color : 'var(--sc-border)'}`,
                  borderRadius: 12, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 10,
                }}>
                  <div style={{ width: 16, height: 16, borderRadius: '50%', background: val.color, flexShrink: 0 }} />
                  <span style={{ color: selectedDifficulty === key ? val.color : 'var(--sc-text-2)', fontSize: 13, fontWeight: 600, textAlign: 'left' }}>{val.label}</span>
                </button>
              ))}
            </div>
          </div>
        </IonModal>

        <IonModal isOpen={showSuggestModal} onDidDismiss={() => setShowSuggestModal(false)} initialBreakpoint={0.55} breakpoints={[0, 0.55]}>
          <div style={{ background: '#0D0D0D', padding: '24px 20px' }}>
            {!user?.isPro ? (
              <>
                <h2 style={{ color: 'var(--sc-text)', fontWeight: 800, textAlign: 'center', margin: '0 0 8px' }}>🤖 Smart Suggest</h2>
                <p style={{ color: 'var(--sc-text-2)', fontSize: 14, textAlign: 'center', margin: '0 0 20px' }}>Ta funkcija je samo za PRO uporabnike</p>
                <button onClick={() => { setShowSuggestModal(false); history.push('/app/premium'); }} style={{
                  width: '100%', padding: 16, background: 'linear-gradient(135deg, #3B82F6, #1D4ED8)',
                  color: '#fff', border: 'none', borderRadius: 14, fontSize: 16, fontWeight: 700, cursor: 'pointer', marginBottom: 8,
                }}>👑 Aktiviraj PRO — €4.99/mes</button>
                <button onClick={() => setShowSuggestModal(false)} style={{ width: '100%', padding: 14, background: 'transparent', color: 'var(--sc-text-3)', border: '1px solid var(--sc-border)', borderRadius: 14, fontSize: 15, cursor: 'pointer' }}>Prekliči</button>
              </>
            ) : (
              <>
                <h2 style={{ color: 'var(--sc-text)', fontWeight: 800, textAlign: 'center', margin: '0 0 8px' }}>🤖 Smart Suggest</h2>
                <p style={{ color: 'var(--sc-text-2)', fontSize: 14, textAlign: 'center', margin: '0 0 16px' }}>
                  Generiraj pot za <span style={{ color: diffInfo.color, fontWeight: 700 }}>{selectedDifficulty}</span>
                </p>
                <button onClick={handleSmartSuggest} style={{
                  width: '100%', padding: 16, background: 'linear-gradient(135deg, #7C3AED, #A855F7)',
                  color: '#fff', border: 'none', borderRadius: 14, fontSize: 16, fontWeight: 700, cursor: 'pointer', marginBottom: 8,
                }}>🤖 Generiraj za {selectedDifficulty}</button>
                <button onClick={() => setShowSuggestModal(false)} style={{ width: '100%', padding: 14, background: 'transparent', color: 'var(--sc-text-3)', border: '1px solid var(--sc-border)', borderRadius: 14, fontSize: 15, cursor: 'pointer' }}>Prekliči</button>
              </>
            )}
          </div>
        </IonModal>

        <IonModal isOpen={showSummary} onDidDismiss={() => setShowSummary(false)} initialBreakpoint={0.75} breakpoints={[0, 0.75]}>
          <div style={{ background: '#0D0D0D', padding: '24px 20px' }}>
            <h2 style={{ color: 'var(--sc-text)', fontWeight: 800, fontSize: 22, textAlign: 'center', margin: '0 0 20px' }}>🎯 Tvoja pot</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
              <div className="sc-card" style={{ textAlign: 'center', marginBottom: 0 }}>
                <p style={{ margin: 0, color: 'var(--sc-text-3)', fontSize: 12 }}>Oprimki</p>
                <p style={{ margin: 0, color: 'var(--sc-text)', fontSize: 32, fontWeight: 900 }}>{holds.length}</p>
              </div>
              <div style={{ background: diffInfo.bg, borderRadius: 16, padding: 20, textAlign: 'center', border: `1px solid ${diffInfo.color}` }}>
                <p style={{ margin: 0, color: 'var(--sc-text-3)', fontSize: 12 }}>Težavnost</p>
                <p style={{ margin: 0, color: diffInfo.color, fontSize: 32, fontWeight: 900 }}>{selectedDifficulty}</p>
              </div>
            </div>
            <div style={{ background: diffInfo.bg, borderRadius: 14, padding: 16, border: `1px solid ${diffInfo.color}44`, marginBottom: 16 }}>
              <p style={{ margin: '0 0 4px', color: diffInfo.color, fontWeight: 700 }}>{diffInfo.label}</p>
              <p style={{ margin: 0, color: 'var(--sc-text-2)', fontSize: 13, lineHeight: 1.6 }}>
                {parseInt(selectedDifficulty.replace('V', '')) <= 2 ? 'Primerno za začetnike. Veliki oprimki, enostavni gibi.'
                  : parseInt(selectedDifficulty.replace('V', '')) <= 4 ? 'Srednja težavnost. Zahteva osnovno tehniko in moč.'
                  : parseInt(selectedDifficulty.replace('V', '')) <= 6 ? 'Napredna pot. Potrebna dobra tehnika in priprava.'
                  : 'Elitna pot. Samo za izkušene plezalce.'}
              </p>
            </div>
            <button onClick={() => setShowSummary(false)} style={{ width: '100%', padding: 16, background: 'var(--sc-accent)', color: '#fff', border: 'none', borderRadius: 14, fontSize: 16, fontWeight: 700, cursor: 'pointer', marginBottom: 8 }}>Nazaj na označevanje</button>
            <button onClick={() => { setShowSummary(false); setImage(null); setHolds([]); }} style={{ width: '100%', padding: 14, background: 'transparent', color: 'var(--sc-text-3)', border: '1px solid var(--sc-border)', borderRadius: 14, fontSize: 15, cursor: 'pointer' }}>Nova slika</button>
          </div>
        </IonModal>
      </IonContent>
    </IonPage>
  );
};

export default ClimbScanner;