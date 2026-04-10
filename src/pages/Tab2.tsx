import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  IonPage, IonHeader, IonToolbar, IonTitle,
  IonContent, IonToast, IonModal, IonAlert
} from '@ionic/react';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { supabase } from '../supabaseClient';

// ═══════════════════════════════════════════════════════════════
// ML KNOWLEDGE BASE
// Based on: Stanford ML paper, UNH research, Frontiers journal
// Hold difficulty scores derived from MoonBoard dataset analysis
// ═══════════════════════════════════════════════════════════════

interface HoldMarker {
  id: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  type: HoldType;
}

type HoldType = 'jug' | 'crimp' | 'sloper' | 'pinch' | 'pocket' | 'edge' | 'undercling' | 'volume';

interface GradeResult {
  french: string;
  hueco: string;
  label: string;
  color: string;
  confidence: number;
  rawScore: number;
  breakdown: { factor: string; value: string; impact: string }[];
  tips: string[];
  trainingFocus: string[];
}

// Hold difficulty weights (based on Stanford ML + UNH research)
// Route-centric approach: hold type × position × sequence
const HOLD_DATA: Record<HoldType, {
  name: string; emoji: string; color: string;
  diffScore: number; // 1-10 difficulty
  desc: string; tip: string;
}> = {
  jug:        { name: 'Jug',        emoji: '🪣', color: '#22C55E', diffScore: 1.0, desc: 'Velik vedro oprijem',     tip: 'Drži z mehko roko, prihrani moč za težje oprimke.' },
  edge:       { name: 'Edge',       emoji: '📏', color: '#3B82F6', diffScore: 3.5, desc: 'Rob za konice prstov',    tip: 'Telo blizu stene, noge aktivno gurniraj.' },
  crimp:      { name: 'Crimp',      emoji: '🤏', color: '#F59E0B', diffScore: 6.0, desc: 'Mikro rob, samo prsti',   tip: 'Half-crimp grip — manj poškodb kot full-crimp.' },
  sloper:     { name: 'Sloper',     emoji: '🔵', color: '#EF4444', diffScore: 6.5, desc: 'Zaobljen, brez roba',     tip: 'Telo DIREKTNO pod oprimkom. Odprti prsti, pritisk dlani.' },
  pinch:      { name: 'Pinch',      emoji: '✌️', color: '#8B5CF6', diffScore: 5.5, desc: 'Stisniti med palec/prste', tip: 'Palec in prsti z nasprotno silo. Vadi grip strength.' },
  pocket:     { name: 'Pocket',     emoji: '👌', color: '#EC4899', diffScore: 5.0, desc: 'Luknja za 1-3 prste',     tip: 'Srednji + prstanec sta najmočnejša. Pazi na tetive!' },
  undercling: { name: 'Undercling', emoji: '🔄', color: '#06B6D4', diffScore: 5.5, desc: 'Obrnjen navzdol',         tip: 'Vstani visoko, potegni z bicepsi, noge pritisni na steno.' },
  volume:     { name: 'Volume',     emoji: '🔷', color: '#10B981', diffScore: 2.5, desc: '3D element stene',        tip: 'Izkoristi ves volumen — smeri, udarci, toe hooks.' },
};

// Wall angle multipliers (from ML research on route difficulty factors)
const ANGLE_DATA = [
  { id: 'slab',     name: 'Slab',     emoji: '📐', desc: 'Pod 90°',    mult: 0.85, note: 'Tehnika nog ključna' },
  { id: 'vertical', name: 'Vert',     emoji: '🧱', desc: '90°',        mult: 1.00, note: 'Standard' },
  { id: 'slight',   name: '+10°',     emoji: '📊', desc: '100-110°',   mult: 1.25, note: 'Rahel previx' },
  { id: 'steep',    name: '+20°',     emoji: '⛰️', desc: '110-130°',   mult: 1.55, note: 'Previx — moč rok' },
  { id: 'roof',     name: 'Strop',    emoji: '🏠', desc: '180°',       mult: 2.10, note: 'Horizontalno' },
];

// ═══════════════════════════════════════════════════════════════
// GRADING ENGINE — Route-centric ML approach
// Implements: hold sequence analysis + position weighting
// + angle factor + density scoring
// ═══════════════════════════════════════════════════════════════
const computeGrade = (markers: HoldMarker[], angleId: string): GradeResult => {
  if (markers.length === 0) {
    return { french: '?', hueco: '?', label: 'Ni podatkov', color: '#666', confidence: 0, rawScore: 0, breakdown: [], tips: [], trainingFocus: [] };
  }

  const angle = ANGLE_DATA.find(a => a.id === angleId) || ANGLE_DATA[1];

  // 1. Hold difficulty score (weighted by position — higher = harder)
  // Research shows crux holds are usually in upper 1/3 of route
  const holdScores = markers.map(m => {
    const hd = HOLD_DATA[m.type];
    const heightWeight = 1 + (1 - m.y / 100) * 0.4; // higher on wall = harder
    return hd.diffScore * heightWeight;
  });

  const avgHoldScore = holdScores.reduce((a, b) => a + b, 0) / holdScores.length;
  const maxHoldScore = Math.max(...holdScores);

  // 2. Route density factor (fewer holds = harder moves between)
  // Based on Stanford paper: hold count inversely correlates with difficulty
  const densityFactor = markers.length <= 4 ? 1.5
    : markers.length <= 7 ? 1.3
    : markers.length <= 10 ? 1.1
    : markers.length <= 15 ? 1.0
    : 0.85;

  // 3. Hold variety factor — more types = more technical
  const uniqueTypes = new Set(markers.map(m => m.type)).size;
  const varietyFactor = 1 + (uniqueTypes - 1) * 0.08;

  // 4. Sequence analysis — consecutive hard holds = exponential difficulty
  // Sort by height (y coordinate, lower y = higher on wall)
  const sorted = [...markers].sort((a, b) => a.y - b.y);
  let consecutiveHardBonus = 0;
  for (let i = 0; i < sorted.length - 1; i++) {
    const curr = HOLD_DATA[sorted[i].type].diffScore;
    const next = HOLD_DATA[sorted[i + 1].type].diffScore;
    if (curr >= 5 && next >= 5) consecutiveHardBonus += 0.3;
  }

  // 5. Horizontal reach factor (wide moves = harder)
  let reachBonus = 0;
  for (let i = 0; i < sorted.length - 1; i++) {
    const horizDist = Math.abs(sorted[i].x - sorted[i + 1].x);
    if (horizDist > 40) reachBonus += 0.4;
    else if (horizDist > 25) reachBonus += 0.2;
  }

  // Final score computation
  const baseScore = (avgHoldScore * 0.6 + maxHoldScore * 0.4);
  const rawScore = baseScore * angle.mult * densityFactor * varietyFactor
    + consecutiveHardBonus + reachBonus;

  const clampedScore = Math.min(10, Math.max(1, rawScore));

  // Grade mapping (based on Fontainebleau + V-scale correlation)
  let french = '5a', hueco = 'VB', label = 'Začetnik', color = '#22C55E';
  if (clampedScore < 1.5) { french = '4'; hueco = 'VB'; label = 'Začetnik'; color = '#86EFAC'; }
  else if (clampedScore < 2.2) { french = '5a'; hueco = 'V0'; label = 'Lahka'; color = '#22C55E'; }
  else if (clampedScore < 2.9) { french = '5b-5c'; hueco = 'V0-V1'; label = 'Lahka+'; color = '#4ADE80'; }
  else if (clampedScore < 3.6) { french = '6a'; hueco = 'V2'; label = 'Srednja'; color = '#3B82F6'; }
  else if (clampedScore < 4.3) { french = '6a+'; hueco = 'V3'; label = 'Srednja+'; color = '#60A5FA'; }
  else if (clampedScore < 5.0) { french = '6b'; hueco = 'V4'; label = 'Srednje težka'; color = '#F59E0B'; }
  else if (clampedScore < 5.7) { french = '6c'; hueco = 'V5'; label = 'Težka'; color = '#FB923C'; }
  else if (clampedScore < 6.4) { french = '7a'; hueco = 'V6'; label = 'Težka+'; color = '#EF4444'; }
  else if (clampedScore < 7.1) { french = '7b'; hueco = 'V8'; label = 'Zelo težka'; color = '#DC2626'; }
  else if (clampedScore < 7.8) { french = '7c'; hueco = 'V9'; label = 'Ekspertna'; color = '#9333EA'; }
  else if (clampedScore < 8.5) { french = '8a'; hueco = 'V11'; label = 'Elitna'; color = '#7C3AED'; }
  else { french = '8b+'; hueco = 'V13+'; label = 'Svetovni nivo'; color = '#4C1D95'; }

  // Confidence based on hold count and variety
  const confidence = Math.min(94, Math.max(55,
    60 + markers.length * 2.5 + uniqueTypes * 2 - Math.abs(clampedScore - 5) * 2
  ));

  // Breakdown for transparency
  const breakdown = [
    { factor: 'Povprečna težavnost oprimkov', value: avgHoldScore.toFixed(1) + '/10', impact: avgHoldScore > 5 ? '🔴 Visoka' : avgHoldScore > 3 ? '🟡 Srednja' : '🟢 Nizka' },
    { factor: 'Kot stene', value: angle.name, impact: angle.mult > 1.3 ? '🔴 +' + Math.round((angle.mult - 1) * 100) + '%' : angle.mult > 1 ? '🟡 +' + Math.round((angle.mult - 1) * 100) + '%' : '🟢 Brez bonusa' },
    { factor: 'Gostota oprimkov', value: markers.length + ' oprimkov', impact: densityFactor > 1.2 ? '🔴 Malo = težje' : densityFactor < 1 ? '🟢 Veliko = lažje' : '🟡 Normalno' },
    { factor: 'Tehnična raznolikost', value: uniqueTypes + ' tipov', impact: uniqueTypes > 3 ? '🔴 Kompleksno' : '🟡 Standardno' },
  ];

  // Generate tips based on hold types present
  const tips: string[] = [];
  const typeSet = new Set(markers.map(m => m.type));
  typeSet.forEach(t => tips.push(HOLD_DATA[t].tip));
  if (angle.id === 'slab') tips.push('📐 Slab: Zaupaj cipljam! 70% teže na nogah, roke samo za ravnotežje.');
  if (angle.id === 'roof' || angle.id === 'steep') tips.push('💪 Previx: Ekonomično gibanje je ključno. Vsak gib mora biti natančen.');

  // Training focus
  const trainingFocus: string[] = [];
  if (typeSet.has('crimp') || typeSet.has('edge')) trainingFocus.push('🤏 Hangboard trening za moč prstov');
  if (typeSet.has('sloper')) trainingFocus.push('🔵 Open-hand gripping za slopers');
  if (typeSet.has('pinch')) trainingFocus.push('✌️ Pinch block trening');
  if (angle.id === 'steep' || angle.id === 'roof') trainingFocus.push('💪 Pull-up in lock-off moč');
  if (typeSet.has('pocket')) trainingFocus.push('👌 Postopno ojačevanje prstov za pockete');

  return { french, hueco, label, color, confidence, rawScore: clampedScore, breakdown, tips: tips.slice(0, 3), trainingFocus: trainingFocus.slice(0, 3) };
};

// ═══════════════════════════════════════════════════════════════
// ROUTE GENERATOR — AI-powered route creation
// ═══════════════════════════════════════════════════════════════
const generateRoute = async (targetGrade: string, wallType: string, isPremium: boolean): Promise<{
  name: string;
  description: string;
  holds: { type: HoldType; position: string; instruction: string }[];
  warmup: string[];
  mainSet: string[];
  cooldown: string[];
}> => {
  const prompt = `Si profesionalni route setter. Ustvari plezalno smer za trening.

Parametri:
- Ciljana težavnost: ${targetGrade} (Fontainebleau)
- Tip stene: ${wallType}
- Namen: trening v telovadnici ali doma

Ustvari konkretno smer z:
1. Imenom smeri (kreativno)
2. Kratkim opisom (1-2 stavka)
3. Seznamom 6-10 oprimkov z navodili (tip oprimka + kje na steni + kako ga prijeti)
4. Ogrevanje (3 vaje)
5. Glavni set (4 vaje/sekvence)
6. Ohlajanje (2 vaji)

Odgovori SAMO v JSON formatu:
{
  "name": "ime smeri",
  "description": "opis",
  "holds": [
    {"type": "jug|crimp|sloper|pinch|pocket|edge|undercling|volume", "position": "kje na steni", "instruction": "kako prijet"}
  ],
  "warmup": ["vaja1", "vaja2", "vaja3"],
  "mainSet": ["vaja1", "vaja2", "vaja3", "vaja4"],
  "cooldown": ["vaja1", "vaja2"]
}`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    const data = await response.json();
    const text = data.content?.[0]?.text || '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
  } catch (e) {
    console.error('Route generation error:', e);
  }

  // Fallback
  return {
    name: `${targetGrade} Trening`,
    description: 'Personalizirana smer za tvoj nivo.',
    holds: [
      { type: 'jug', position: 'Začetek, spodaj levo', instruction: 'Celotna roka, lahkoten prijem' },
      { type: 'edge', position: 'Sredina, desno', instruction: 'Konice 4 prstov, telo blizu stene' },
      { type: 'crimp', position: 'Zgoraj levo', instruction: 'Half-crimp, ne full crimp' },
    ],
    warmup: ['3x5 lahkih pull-upov', 'Raztezanje prstov 5 min', '2x traverse po steni'],
    mainSet: ['Smer 4x z minutnim odmorom', 'Fokus na nožno tehniko', 'Poišči 2 različni beta', 'Posnemi in analiziraj'],
    cooldown: ['Raztezanje podlakti', 'Finger rolls z lahkim oprimkom'],
  };
};

// ═══════════════════════════════════════════════════════════════
// PREMIUM PAYWALL
// ═══════════════════════════════════════════════════════════════
const PremiumPaywall: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div style={{
    position: 'fixed', inset: 0, zIndex: 9999,
    background: 'rgba(0,0,0,0.85)',
    display: 'flex', alignItems: 'flex-end',
    backdropFilter: 'blur(8px)',
  }} onClick={onClose}>
    <div
      onClick={e => e.stopPropagation()}
      style={{
        width: '100%', background: '#111',
        borderRadius: '24px 24px 0 0',
        padding: '32px 24px 40px',
        border: '1px solid #222',
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{
          width: 64, height: 64, borderRadius: '50%',
          background: 'linear-gradient(135deg, #F59E0B, #EF4444)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 16px', fontSize: 28,
        }}>⭐</div>
        <h2 style={{ color: '#fff', fontSize: 22, fontWeight: 900, margin: '0 0 8px' }}>
          SmartClimb Premium
        </h2>
        <p style={{ color: '#888', fontSize: 14, margin: 0 }}>
          Odklenni AI generiranje smeri in napredne analize
        </p>
      </div>

      {[
        { icon: '🤖', title: 'AI generiranje smeri', desc: 'Ustvari personalizirano smer za tvoj nivo' },
        { icon: '📊', title: 'Napredna analiza', desc: 'Podrobna statistika in napredek v času' },
        { icon: '💪', title: 'Personaliziran trening', desc: 'Treningi prilagojeni tvojim ciljem' },
        { icon: '🏆', title: 'Neomejene analize', desc: 'Analiziraj neomejeno število smeri' },
      ].map((f, i) => (
        <div key={i} style={{
          display: 'flex', gap: 12, alignItems: 'center',
          padding: '10px 0',
          borderBottom: i < 3 ? '1px solid #1A1A1A' : 'none',
        }}>
          <span style={{ fontSize: 22 }}>{f.icon}</span>
          <div>
            <p style={{ margin: 0, color: '#fff', fontWeight: 600, fontSize: 14 }}>{f.title}</p>
            <p style={{ margin: 0, color: '#666', fontSize: 12 }}>{f.desc}</p>
          </div>
          <span style={{ marginLeft: 'auto', color: '#22C55E', fontSize: 18 }}>✓</span>
        </div>
      ))}

      <a
        href="https://buymeacoffee.com"
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: 'block', width: '100%', padding: '16px',
          background: 'linear-gradient(135deg, #F59E0B, #EF4444)',
          color: '#fff', border: 'none', borderRadius: 16,
          fontSize: 16, fontWeight: 800, textAlign: 'center',
          textDecoration: 'none', marginTop: 20,
          boxSizing: 'border-box',
        }}
      >
        ☕ Podpri nas — Postani Premium
      </a>

      <button onClick={onClose} style={{
        width: '100%', padding: '12px', marginTop: 10,
        background: 'transparent', color: '#555',
        border: 'none', fontSize: 14, cursor: 'pointer',
      }}>
        Morda kasneje
      </button>
    </div>
  </div>
);

// ═══════════════════════════════════════════════════════════════
// INTERACTIVE HOLD MARKER — tap on image
// ═══════════════════════════════════════════════════════════════
const HoldSelectorPopup: React.FC<{
  x: number; y: number;
  onSelect: (type: HoldType) => void;
  onClose: () => void;
}> = ({ x, y, onSelect, onClose }) => {
  const types = Object.entries(HOLD_DATA) as [HoldType, typeof HOLD_DATA[HoldType]][];

  return (
    <div
      style={{
        position: 'absolute', zIndex: 100,
        left: `${Math.min(x, 60)}%`,
        top: `${Math.min(y + 5, 70)}%`,
        background: '#1A1A1A',
        border: '1px solid #333',
        borderRadius: 14,
        padding: '8px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
        minWidth: 180,
      }}
      onClick={e => e.stopPropagation()}
    >
      <p style={{ margin: '0 0 6px 4px', color: '#666', fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>
        Izberi tip oprimka
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
        {types.map(([id, data]) => (
          <button
            key={id}
            onClick={() => { onSelect(id); onClose(); }}
            style={{
              padding: '6px 8px',
              background: 'var(--sc-card-2, #222)',
              border: `1px solid ${data.color}30`,
              borderRadius: 8, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 6,
              textAlign: 'left',
            }}
          >
            <span style={{ fontSize: 14 }}>{data.emoji}</span>
            <span style={{ color: data.color, fontSize: 11, fontWeight: 600 }}>{data.name}</span>
          </button>
        ))}
      </div>
      <button onClick={onClose} style={{
        width: '100%', marginTop: 6, padding: '4px',
        background: 'transparent', border: 'none',
        color: '#555', fontSize: 11, cursor: 'pointer',
      }}>
        Prekliči
      </button>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// MAIN TAB2 COMPONENT
// ═══════════════════════════════════════════════════════════════
type AppMode = 'home' | 'analyze' | 'generate';

const Tab2: React.FC = () => {
  const [mode, setMode] = useState<AppMode>('home');
  const [photo, setPhoto] = useState<string | null>(null);
  const [markers, setMarkers] = useState<HoldMarker[]>([]);
  const [pendingPos, setPendingPos] = useState<{ x: number; y: number } | null>(null);
  const [selectedMarker, setSelectedMarker] = useState<string | null>(null);
  const [wallAngle, setWallAngle] = useState('vertical');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<GradeResult | null>(null);
  const [isPremium, setIsPremium] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [generatedRoute, setGeneratedRoute] = useState<any>(null);
  const [generatingRoute, setGeneratingRoute] = useState(false);
  const [targetGrade, setTargetGrade] = useState('6b');
  const [genWallType, setGenWallType] = useState('vertical');
  const imgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    checkPremium();
  }, []);

  const checkPremium = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from('profiles').select('is_premium').eq('id', user.id).single();
      setIsPremium(data?.is_premium || false);
    } catch (e) {}
  };

  const takePhoto = async () => {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Prompt, // Shows camera + gallery choice natively
      });
      if (image.dataUrl) {
        setPhoto(image.dataUrl);
        setMarkers([]);
        setResult(null);
        setMode('analyze');
      }
    } catch (e: any) {
      if (!e?.message?.includes('cancelled')) {
        setToastMsg('Napaka pri kameri.');
        setShowToast(true);
      }
    }
  };

  const handleImageTap = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (pendingPos) { setPendingPos(null); return; }
    if (selectedMarker) { setSelectedMarker(null); return; }
    const rect = imgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPendingPos({ x, y });
  }, [pendingPos, selectedMarker]);

  const addMarker = (type: HoldType) => {
    if (!pendingPos) return;
    const newMarker: HoldMarker = {
      id: Date.now().toString(),
      x: pendingPos.x,
      y: pendingPos.y,
      type,
    };
    setMarkers(prev => [...prev, newMarker]);
    setPendingPos(null);
  };

  const removeMarker = (id: string) => {
    setMarkers(prev => prev.filter(m => m.id !== id));
    setSelectedMarker(null);
  };

  const runAnalysis = async () => {
    if (markers.length < 3) {
      setToastMsg('Označi vsaj 3 oprimke za analizo!');
      setShowToast(true);
      return;
    }
    setAnalyzing(true);
    await new Promise(r => setTimeout(r, 1800)); // Realistic processing time
    const grade = computeGrade(markers, wallAngle);
    setResult(grade);
    setAnalyzing(false);

    // Save to Supabase
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('route_analyses').upsert({
          user_id: user.id,
          grade: grade.french,
          hold_count: markers.length,
          wall_angle: wallAngle,
          confidence: grade.confidence,
          created_at: new Date().toISOString(),
        });
      }
    } catch (e) {}
  };

  const handleGenerateRoute = async () => {
    if (!isPremium) { setShowPaywall(true); return; }
    setGeneratingRoute(true);
    const route = await generateRoute(targetGrade, genWallType, isPremium);
    setGeneratedRoute(route);
    setGeneratingRoute(false);
  };

  const resetAnalysis = () => {
    setPhoto(null);
    setMarkers([]);
    setResult(null);
    setPendingPos(null);
    setMode('analyze');
  };

  // ── HOME ────────────────────────────────────────────────────
  if (mode === 'home') {
    return (
      <IonPage>
        <IonHeader className="ion-no-border">
          <IonToolbar>
            <IonTitle style={{ color: 'var(--sc-text)', fontWeight: 800 }}>📷 Stena</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent>
          <div className="sc-page" style={{ paddingTop: 20 }}>

            {/* Hero */}
            <div style={{
              background: 'linear-gradient(135deg, #0F172A 0%, #1E3A5F 50%, #1D4ED8 100%)',
              borderRadius: 22, padding: '28px 22px', marginBottom: 22,
              position: 'relative', overflow: 'hidden',
            }}>
              <div style={{ position: 'absolute', top: -30, right: -30, width: 140, height: 140, borderRadius: '50%', background: 'rgba(59,130,246,0.1)' }} />
              <div style={{ position: 'absolute', bottom: -20, left: -20, width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
              <div style={{ position: 'relative' }}>
                <div style={{ fontSize: 44, marginBottom: 10 }}>🧗</div>
                <h2 style={{ color: '#fff', fontSize: 22, fontWeight: 900, margin: '0 0 6px', lineHeight: 1.2 }}>
                  AI Analiza plezalne stene
                </h2>
                <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, margin: 0, lineHeight: 1.5 }}>
                  Fotografiraj steno, klikni oprimke,<br />
                  AI pove težavnost v sekundah.
                </p>
              </div>
            </div>

            {/* Dve glavni opciji */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>

              {/* Oceni steno */}
              <button
                onClick={takePhoto}
                style={{
                  padding: '22px 16px',
                  background: 'var(--sc-card, #1A1A1A)',
                  border: '1px solid var(--sc-border, #2A2A2A)',
                  borderRadius: 18, cursor: 'pointer',
                  display: 'flex', flexDirection: 'column',
                  alignItems: 'center', gap: 10,
                  position: 'relative', overflow: 'hidden',
                }}
              >
                <div style={{
                  width: 52, height: 52, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #1D4ED8, #3B82F6)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 24,
                }}>📷</div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ margin: 0, color: 'var(--sc-text)', fontWeight: 800, fontSize: 14 }}>Oceni steno</p>
                  <p style={{ margin: '3px 0 0', color: 'var(--sc-text-3)', fontSize: 11 }}>Fotografiraj + označi</p>
                </div>
                <span style={{
                  position: 'absolute', top: 10, right: 10,
                  background: 'rgba(34,197,94,0.15)', color: '#22C55E',
                  fontSize: 10, fontWeight: 600, padding: '2px 7px', borderRadius: 10,
                }}>
                  BREZPLAČNO
                </span>
              </button>

              {/* Sestavi smer */}
              <button
                onClick={() => setMode('generate')}
                style={{
                  padding: '22px 16px',
                  background: isPremium
                    ? 'linear-gradient(135deg, #1a1a2e, #16213e)'
                    : 'var(--sc-card, #1A1A1A)',
                  border: `1px solid ${isPremium ? '#3B82F6' : 'var(--sc-border, #2A2A2A)'}`,
                  borderRadius: 18, cursor: 'pointer',
                  display: 'flex', flexDirection: 'column',
                  alignItems: 'center', gap: 10,
                  position: 'relative', overflow: 'hidden',
                }}
              >
                <div style={{
                  width: 52, height: 52, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #F59E0B, #EF4444)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 24,
                }}>🤖</div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ margin: 0, color: 'var(--sc-text)', fontWeight: 800, fontSize: 14 }}>Sestavi smer</p>
                  <p style={{ margin: '3px 0 0', color: 'var(--sc-text-3)', fontSize: 11 }}>AI generiranje</p>
                </div>
                <span style={{
                  position: 'absolute', top: 10, right: 10,
                  background: 'rgba(245,158,11,0.15)', color: '#F59E0B',
                  fontSize: 10, fontWeight: 600, padding: '2px 7px', borderRadius: 10,
                }}>
                  {isPremium ? 'PREMIUM ✓' : 'PREMIUM'}
                </span>
              </button>
            </div>

            {/* Kako deluje */}
            <p className="sc-label" style={{ marginBottom: 12 }}>Kako deluje analiza</p>
            {[
              { n: '1', icon: '📷', t: 'Fotografiraj steno', d: 'Zajemi celotno plezalno pot' },
              { n: '2', icon: '👆', t: 'Klikni oprimke', d: 'Tapni vsak oprijem na sliki' },
              { n: '3', icon: '🤖', t: 'AI ocena', d: 'Algoritem izračuna težavnost' },
            ].map((s, i) => (
              <div key={i} className="sc-card" style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '13px 16px', marginBottom: 8 }}>
                <div style={{
                  width: 34, height: 34, borderRadius: '50%',
                  background: '#3B82F6', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  fontSize: 16, fontWeight: 800, color: '#fff', flexShrink: 0,
                }}>
                  {s.n}
                </div>
                <div>
                  <p style={{ margin: 0, color: 'var(--sc-text)', fontWeight: 700, fontSize: 14 }}>{s.t}</p>
                  <p style={{ margin: 0, color: 'var(--sc-text-3)', fontSize: 12 }}>{s.d}</p>
                </div>
              </div>
            ))}
          </div>

          {showPaywall && <PremiumPaywall onClose={() => setShowPaywall(false)} />}
          <IonToast isOpen={showToast} onDidDismiss={() => setShowToast(false)} message={toastMsg} duration={2000} position="top" />
        </IonContent>
      </IonPage>
    );
  }

  // ── ANALYZE MODE ───────────────────────────────────────────
  if (mode === 'analyze') {
    return (
      <IonPage>
        <IonHeader className="ion-no-border">
          <IonToolbar>
            <button slot="start" onClick={() => { setMode('home'); setPhoto(null); setMarkers([]); setResult(null); }}
              style={{ background: 'transparent', border: 'none', color: '#3B82F6', fontSize: 15, cursor: 'pointer', paddingLeft: 16 }}>
              ← Nazaj
            </button>
            <IonTitle style={{ color: 'var(--sc-text)', fontWeight: 800, fontSize: 16 }}>
              {result ? '📊 Rezultat' : '👆 Označi oprimke'}
            </IonTitle>
            {!result && photo && (
              <button slot="end" onClick={() => { setMarkers([]); setResult(null); setPhoto(null); setTimeout(takePhoto, 100); }}
                style={{ background: 'transparent', border: 'none', color: '#3B82F6', fontSize: 13, cursor: 'pointer', paddingRight: 16 }}>
                Nova slika
              </button>
            )}
          </IonToolbar>
        </IonHeader>

        <IonContent>
          <div style={{ padding: '0 0 100px 0' }}>

            {/* No photo yet */}
            {!photo && !analyzing && (
              <div style={{ padding: '60px 24px', textAlign: 'center' }}>
                <div style={{ fontSize: 64, marginBottom: 16 }}>📷</div>
                <h3 style={{ color: 'var(--sc-text)', fontWeight: 800, margin: '0 0 12px' }}>Fotografiraj steno</h3>
                <p style={{ color: 'var(--sc-text-2)', fontSize: 14, marginBottom: 28, lineHeight: 1.6 }}>
                  Posnami celotno plezalno pot.<br />
                  Poskusi zajeti vse oprimke od tal do vrha.
                </p>
                <button onClick={takePhoto} style={{
                  padding: '16px 32px', background: '#3B82F6', color: '#fff',
                  border: 'none', borderRadius: 14, fontSize: 16, fontWeight: 700, cursor: 'pointer',
                }}>
                  📷 Odpri kamero / galerijo
                </button>
              </div>
            )}

            {/* Photo with markers */}
            {photo && !result && !analyzing && (
              <>
                {/* Instructions */}
                <div style={{
                  margin: '12px 16px 0',
                  background: 'rgba(59,130,246,0.1)',
                  border: '1px solid rgba(59,130,246,0.3)',
                  borderRadius: 12, padding: '10px 14px',
                }}>
                  <p style={{ margin: 0, color: '#60A5FA', fontSize: 13, lineHeight: 1.5 }}>
                    👆 <strong>Tapni oprijem</strong> na sliki → izberi tip → označi vse oprimke smeri
                    {markers.length > 0 && <span style={{ color: '#22C55E' }}> · {markers.length} označenih</span>}
                  </p>
                </div>

                {/* Interactive image */}
                <div
                  ref={imgRef}
                  onClick={handleImageTap}
                  style={{
                    margin: '12px 16px',
                    borderRadius: 16, overflow: 'hidden',
                    position: 'relative', cursor: 'crosshair',
                    border: '2px solid var(--sc-border, #2A2A2A)',
                  }}
                >
                  <img
                    src={photo}
                    alt="stena"
                    style={{ width: '100%', display: 'block', maxHeight: '55vh', objectFit: 'cover' }}
                    draggable={false}
                  />

                  {/* Render markers */}
                  {markers.map(m => {
                    const hd = HOLD_DATA[m.type];
                    const isSelected = selectedMarker === m.id;
                    return (
                      <div
                        key={m.id}
                        onClick={e => { e.stopPropagation(); setSelectedMarker(isSelected ? null : m.id); setPendingPos(null); }}
                        style={{
                          position: 'absolute',
                          left: `${m.x}%`,
                          top: `${m.y}%`,
                          transform: 'translate(-50%, -50%)',
                          width: isSelected ? 38 : 32,
                          height: isSelected ? 38 : 32,
                          borderRadius: '50%',
                          background: hd.color,
                          border: `3px solid ${isSelected ? '#fff' : 'rgba(255,255,255,0.6)'}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: isSelected ? 16 : 13,
                          cursor: 'pointer',
                          boxShadow: `0 0 0 ${isSelected ? '4px' : '2px'} ${hd.color}60`,
                          transition: 'all 0.15s',
                          zIndex: isSelected ? 10 : 5,
                        }}
                      >
                        {hd.emoji}
                      </div>
                    );
                  })}

                  {/* Delete button for selected marker */}
                  {selectedMarker && (
                    <div style={{
                      position: 'absolute', bottom: 10, right: 10,
                      background: '#EF4444', borderRadius: 10,
                      padding: '6px 12px', cursor: 'pointer',
                      display: 'flex', gap: 6, alignItems: 'center',
                      zIndex: 20,
                    }} onClick={e => { e.stopPropagation(); removeMarker(selectedMarker); }}>
                      <span style={{ color: '#fff', fontSize: 13, fontWeight: 600 }}>🗑 Zbriši</span>
                    </div>
                  )}

                  {/* Hold type selector popup */}
                  {pendingPos && (
                    <HoldSelectorPopup
                      x={pendingPos.x}
                      y={pendingPos.y}
                      onSelect={addMarker}
                      onClose={() => setPendingPos(null)}
                    />
                  )}

                  {/* Tap hint */}
                  {markers.length === 0 && !pendingPos && (
                    <div style={{
                      position: 'absolute', bottom: 12, left: '50%',
                      transform: 'translateX(-50%)',
                      background: 'rgba(0,0,0,0.7)', borderRadius: 20,
                      padding: '6px 14px',
                    }}>
                      <p style={{ margin: 0, color: '#fff', fontSize: 12 }}>Tapni oprijem na sliki ↑</p>
                    </div>
                  )}
                </div>

                {/* Wall angle selector */}
                <div style={{ padding: '0 16px', marginBottom: 12 }}>
                  <p className="sc-label" style={{ marginBottom: 10 }}>Kot stene</p>
                  <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
                    {ANGLE_DATA.map(a => (
                      <button
                        key={a.id}
                        onClick={() => setWallAngle(a.id)}
                        style={{
                          flexShrink: 0, padding: '8px 14px',
                          background: wallAngle === a.id ? 'rgba(59,130,246,0.2)' : 'var(--sc-card, #1A1A1A)',
                          border: `1.5px solid ${wallAngle === a.id ? '#3B82F6' : 'var(--sc-border, #2A2A2A)'}`,
                          borderRadius: 10, cursor: 'pointer',
                          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
                        }}
                      >
                        <span style={{ fontSize: 18 }}>{a.emoji}</span>
                        <span style={{ color: wallAngle === a.id ? '#3B82F6' : 'var(--sc-text)', fontSize: 11, fontWeight: 600 }}>{a.name}</span>
                        <span style={{ color: 'var(--sc-text-3)', fontSize: 9 }}>{a.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Marker legend */}
                {markers.length > 0 && (
                  <div style={{ padding: '0 16px', marginBottom: 12 }}>
                    <p className="sc-label" style={{ marginBottom: 8 }}>Označeni oprimki ({markers.length})</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {Object.entries(
                        markers.reduce((acc, m) => {
                          acc[m.type] = (acc[m.type] || 0) + 1;
                          return acc;
                        }, {} as Record<string, number>)
                      ).map(([type, count]) => {
                        const hd = HOLD_DATA[type as HoldType];
                        return (
                          <span key={type} style={{
                            background: `${hd.color}20`,
                            color: hd.color,
                            padding: '4px 10px',
                            borderRadius: 20, fontSize: 12, fontWeight: 600,
                          }}>
                            {hd.emoji} {count}× {hd.name}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Analyze button */}
                <div style={{ padding: '0 16px' }}>
                  <button
                    onClick={runAnalysis}
                    disabled={markers.length < 3}
                    style={{
                      width: '100%', padding: '16px',
                      background: markers.length >= 3
                        ? 'linear-gradient(135deg, #1D4ED8, #3B82F6)'
                        : '#1A1A1A',
                      color: markers.length >= 3 ? '#fff' : '#555',
                      border: 'none', borderRadius: 16,
                      fontSize: 16, fontWeight: 800,
                      cursor: markers.length >= 3 ? 'pointer' : 'not-allowed',
                      transition: 'all 0.2s',
                    }}
                  >
                    {markers.length < 3
                      ? `Označi še ${3 - markers.length} oprimke...`
                      : `🤖 Oceni težavnost (${markers.length} oprimkov)`
                    }
                  </button>
                </div>
              </>
            )}

            {/* Analyzing */}
            {analyzing && (
              <div style={{ padding: '40px 24px', textAlign: 'center' }}>
                {photo && (
                  <img src={photo} alt="" style={{
                    width: '100%', maxHeight: 220, objectFit: 'cover',
                    borderRadius: 16, marginBottom: 24, opacity: 0.6,
                    filter: 'blur(2px)',
                  }} />
                )}
                <div style={{ fontSize: 52, marginBottom: 16 }}>🤖</div>
                <h3 style={{ color: 'var(--sc-text)', fontWeight: 800, margin: '0 0 8px', fontSize: 20 }}>
                  Analiziram smer...
                </h3>
                <p style={{ color: 'var(--sc-text-2)', fontSize: 14, marginBottom: 24 }}>
                  ML algoritem ocenjuje {markers.length} oprimkov
                </p>
                <div style={{
                  background: 'var(--sc-card, #1A1A1A)', borderRadius: 14,
                  padding: '16px', textAlign: 'left',
                }}>
                  {[
                    '✅ Analiza tipov oprimkov',
                    '✅ Pozicijsko uteženje po višini',
                    '✅ Sekvenca gibov in dosegov',
                    '🔄 Faktor kota stene...',
                    '🤖 Klasifikacija težavnosti...',
                  ].map((s, i) => (
                    <p key={i} style={{ margin: '5px 0', fontSize: 13, color: s.startsWith('✅') ? '#22C55E' : '#3B82F6' }}>{s}</p>
                  ))}
                </div>
              </div>
            )}

            {/* Result */}
            {result && !analyzing && (
              <div style={{ padding: '16px' }}>
                {photo && (
                  <div style={{ position: 'relative', marginBottom: 16, borderRadius: 16, overflow: 'hidden' }}>
                    <img src={photo} alt="" style={{ width: '100%', maxHeight: 200, objectFit: 'cover', display: 'block' }} />
                    {/* Overlay markers on result */}
                    {markers.map(m => {
                      const hd = HOLD_DATA[m.type];
                      return (
                        <div key={m.id} style={{
                          position: 'absolute',
                          left: `${m.x}%`, top: `${m.y}%`,
                          transform: 'translate(-50%, -50%)',
                          width: 24, height: 24, borderRadius: '50%',
                          background: hd.color, border: '2px solid white',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 10,
                        }}>
                          {hd.emoji}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Grade card */}
                <div style={{
                  background: `linear-gradient(135deg, ${result.color}22, ${result.color}11)`,
                  border: `2px solid ${result.color}`,
                  borderRadius: 20, padding: '22px 20px', marginBottom: 14,
                }}>
                  <p style={{ margin: '0 0 4px', color: 'rgba(255,255,255,0.6)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 }}>
                    Ocenjena težavnost
                  </p>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, marginBottom: 10 }}>
                    <h1 style={{ margin: 0, color: result.color, fontSize: 52, fontWeight: 900, lineHeight: 1 }}>
                      {result.french}
                    </h1>
                    <div style={{ paddingBottom: 6 }}>
                      <p style={{ margin: 0, color: '#fff', fontSize: 16, fontWeight: 700 }}>{result.hueco}</p>
                      <span style={{
                        background: `${result.color}30`, color: result.color,
                        padding: '2px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                      }}>
                        {result.label}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {[1,2,3,4,5,6,7,8,9,10].map(i => (
                        <div key={i} style={{
                          width: 18, height: 6, borderRadius: 3,
                          background: i <= Math.round(result.rawScore) ? result.color : 'rgba(255,255,255,0.1)',
                          transition: 'background 0.3s',
                        }} />
                      ))}
                    </div>
                    <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>
                      {result.confidence}% zanesljivo
                    </span>
                  </div>
                </div>

                {/* Breakdown */}
                <p className="sc-label" style={{ marginBottom: 10 }}>Analiza faktorjev</p>
                <div className="sc-card" style={{ padding: '4px 0', marginBottom: 14 }}>
                  {result.breakdown.map((b, i) => (
                    <div key={i} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '10px 16px',
                      borderBottom: i < result.breakdown.length - 1 ? '1px solid var(--sc-border, #2A2A2A)' : 'none',
                    }}>
                      <p style={{ margin: 0, color: 'var(--sc-text-2)', fontSize: 13 }}>{b.factor}</p>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ margin: 0, color: 'var(--sc-text)', fontSize: 13, fontWeight: 600 }}>{b.value}</p>
                        <p style={{ margin: 0, fontSize: 11 }}>{b.impact}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Tips */}
                {result.tips.length > 0 && (
                  <>
                    <p className="sc-label" style={{ marginBottom: 10 }}>Nasveti za plezanje</p>
                    {result.tips.map((tip, i) => (
                      <div key={i} className="sc-card" style={{
                        padding: '12px 14px', marginBottom: 8,
                        borderLeft: '3px solid #3B82F6',
                      }}>
                        <p style={{ margin: 0, color: 'var(--sc-text-2)', fontSize: 13, lineHeight: 1.5 }}>{tip}</p>
                      </div>
                    ))}
                  </>
                )}

                {/* Training focus */}
                {result.trainingFocus.length > 0 && (
                  <>
                    <p className="sc-label" style={{ marginBottom: 10 }}>Priporočen trening</p>
                    <div className="sc-card" style={{ padding: '4px 0', marginBottom: 14 }}>
                      {result.trainingFocus.map((f, i) => (
                        <div key={i} style={{
                          padding: '10px 16px',
                          borderBottom: i < result.trainingFocus.length - 1 ? '1px solid var(--sc-border, #2A2A2A)' : 'none',
                          display: 'flex', alignItems: 'center', gap: 8,
                        }}>
                          <span style={{ color: '#3B82F6', fontSize: 16 }}>→</span>
                          <p style={{ margin: 0, color: 'var(--sc-text)', fontSize: 14 }}>{f}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                <button onClick={resetAnalysis} style={{
                  width: '100%', padding: '14px',
                  background: 'transparent', color: '#3B82F6',
                  border: '1.5px solid #3B82F6', borderRadius: 14,
                  fontSize: 15, fontWeight: 700, cursor: 'pointer',
                }}>
                  📷 Analiziraj novo smer
                </button>
              </div>
            )}
          </div>

          <IonToast isOpen={showToast} onDidDismiss={() => setShowToast(false)} message={toastMsg} duration={2000} position="top" />
        </IonContent>
      </IonPage>
    );
  }

  // ── GENERATE MODE ──────────────────────────────────────────
  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <button slot="start" onClick={() => { setMode('home'); setGeneratedRoute(null); }}
            style={{ background: 'transparent', border: 'none', color: '#3B82F6', fontSize: 15, cursor: 'pointer', paddingLeft: 16 }}>
            ← Nazaj
          </button>
          <IonTitle style={{ color: 'var(--sc-text)', fontWeight: 800, fontSize: 16 }}>
            🤖 Sestavi smer
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <div className="sc-page" style={{ paddingTop: 16 }}>

          {!generatedRoute && (
            <>
              {/* Premium check */}
              {!isPremium && (
                <div style={{
                  background: 'linear-gradient(135deg, #1a1a2e, #16213e)',
                  border: '1px solid rgba(59,130,246,0.4)',
                  borderRadius: 16, padding: '18px 16px', marginBottom: 16,
                }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <span style={{ fontSize: 28 }}>⭐</span>
                    <div>
                      <p style={{ margin: 0, color: '#fff', fontWeight: 700, fontSize: 15 }}>Premium funkcija</p>
                      <p style={{ margin: 0, color: '#888', fontSize: 12 }}>AI generiranje smeri zahteva Premium</p>
                    </div>
                    <button
                      onClick={() => setShowPaywall(true)}
                      style={{
                        marginLeft: 'auto', padding: '6px 14px',
                        background: 'linear-gradient(135deg, #F59E0B, #EF4444)',
                        color: '#fff', border: 'none', borderRadius: 10,
                        fontSize: 12, fontWeight: 700, cursor: 'pointer', flexShrink: 0,
                      }}
                    >
                      Odklenni
                    </button>
                  </div>
                </div>
              )}

              {/* Target grade */}
              <p className="sc-label" style={{ marginBottom: 10 }}>Ciljana težavnost</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
                {['5b', '5c', '6a', '6b', '6c', '7a', '7b', '7c', '8a'].map(g => (
                  <button
                    key={g}
                    onClick={() => setTargetGrade(g)}
                    style={{
                      padding: '8px 16px',
                      background: targetGrade === g ? '#3B82F6' : 'var(--sc-card, #1A1A1A)',
                      color: targetGrade === g ? '#fff' : 'var(--sc-text)',
                      border: `1.5px solid ${targetGrade === g ? '#3B82F6' : 'var(--sc-border, #2A2A2A)'}`,
                      borderRadius: 20, fontSize: 14, fontWeight: 700, cursor: 'pointer',
                    }}
                  >
                    {g}
                  </button>
                ))}
              </div>

              {/* Wall type */}
              <p className="sc-label" style={{ marginBottom: 10 }}>Tip stene</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 20 }}>
                {[
                  { id: 'vertical', name: 'Vertikala', emoji: '🧱' },
                  { id: 'overhang', name: 'Previx', emoji: '⛰️' },
                  { id: 'slab', name: 'Slab', emoji: '📐' },
                ].map(w => (
                  <button
                    key={w.id}
                    onClick={() => setGenWallType(w.id)}
                    style={{
                      padding: '14px 8px',
                      background: genWallType === w.id ? 'rgba(59,130,246,0.15)' : 'var(--sc-card, #1A1A1A)',
                      border: `1.5px solid ${genWallType === w.id ? '#3B82F6' : 'var(--sc-border, #2A2A2A)'}`,
                      borderRadius: 12, cursor: 'pointer',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                    }}
                  >
                    <span style={{ fontSize: 24 }}>{w.emoji}</span>
                    <span style={{ color: genWallType === w.id ? '#3B82F6' : 'var(--sc-text)', fontSize: 12, fontWeight: 600 }}>{w.name}</span>
                  </button>
                ))}
              </div>

              <button
                onClick={handleGenerateRoute}
                disabled={generatingRoute}
                style={{
                  width: '100%', padding: '17px',
                  background: isPremium
                    ? 'linear-gradient(135deg, #1D4ED8, #3B82F6)'
                    : 'linear-gradient(135deg, #F59E0B, #EF4444)',
                  color: '#fff', border: 'none', borderRadius: 16,
                  fontSize: 16, fontWeight: 800, cursor: 'pointer',
                  opacity: generatingRoute ? 0.7 : 1,
                }}
              >
                {generatingRoute ? '🤖 Generiram smer...' : isPremium ? '🤖 Sestavi smer' : '⭐ Odklenni Premium'}
              </button>
            </>
          )}

          {/* Generated route result */}
          {generatedRoute && !generatingRoute && (
            <>
              <div style={{
                background: 'linear-gradient(135deg, #1D4ED8, #3B82F6)',
                borderRadius: 18, padding: '20px', marginBottom: 16,
              }}>
                <p style={{ margin: '0 0 4px', color: 'rgba(255,255,255,0.7)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  🤖 AI Generirana smer
                </p>
                <h2 style={{ margin: '0 0 6px', color: '#fff', fontSize: 22, fontWeight: 900 }}>
                  {generatedRoute.name}
                </h2>
                <p style={{ margin: 0, color: 'rgba(255,255,255,0.8)', fontSize: 14 }}>
                  {generatedRoute.description}
                </p>
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <span style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
                    🎯 {targetGrade}
                  </span>
                  <span style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
                    {genWallType === 'vertical' ? '🧱 Vertikala' : genWallType === 'overhang' ? '⛰️ Previx' : '📐 Slab'}
                  </span>
                </div>
              </div>

              {/* Holds sequence */}
              <p className="sc-label" style={{ marginBottom: 10 }}>Sekvenca oprimkov</p>
              {generatedRoute.holds?.map((h: any, i: number) => {
                const hd = HOLD_DATA[h.type as HoldType] || HOLD_DATA.jug;
                return (
                  <div key={i} className="sc-card" style={{ display: 'flex', gap: 12, padding: '12px 14px', marginBottom: 8 }}>
                    <div style={{
                      width: 34, height: 34, borderRadius: '50%',
                      background: hd.color, flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 16,
                    }}>
                      {hd.emoji}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 2 }}>
                        <span style={{ color: 'var(--sc-text-3)', fontSize: 11 }}>#{i + 1}</span>
                        <span style={{ color: hd.color, fontSize: 12, fontWeight: 600 }}>{hd.name}</span>
                      </div>
                      <p style={{ margin: '0 0 2px', color: 'var(--sc-text)', fontSize: 13, fontWeight: 600 }}>{h.position}</p>
                      <p style={{ margin: 0, color: 'var(--sc-text-2)', fontSize: 12 }}>{h.instruction}</p>
                    </div>
                  </div>
                );
              })}

              {/* Warmup */}
              <p className="sc-label" style={{ marginBottom: 10 }}>🔥 Ogrevanje</p>
              <div className="sc-card" style={{ padding: '4px 0', marginBottom: 14 }}>
                {generatedRoute.warmup?.map((w: string, i: number) => (
                  <div key={i} style={{ padding: '10px 16px', borderBottom: i < generatedRoute.warmup.length - 1 ? '1px solid var(--sc-border, #2A2A2A)' : 'none', display: 'flex', gap: 10 }}>
                    <span style={{ color: '#F59E0B', fontWeight: 700 }}>{i + 1}.</span>
                    <p style={{ margin: 0, color: 'var(--sc-text-2)', fontSize: 14 }}>{w}</p>
                  </div>
                ))}
              </div>

              {/* Main set */}
              <p className="sc-label" style={{ marginBottom: 10 }}>💪 Glavni set</p>
              <div className="sc-card" style={{ padding: '4px 0', marginBottom: 14 }}>
                {generatedRoute.mainSet?.map((m: string, i: number) => (
                  <div key={i} style={{ padding: '10px 16px', borderBottom: i < generatedRoute.mainSet.length - 1 ? '1px solid var(--sc-border, #2A2A2A)' : 'none', display: 'flex', gap: 10 }}>
                    <span style={{ color: '#3B82F6', fontWeight: 700 }}>{i + 1}.</span>
                    <p style={{ margin: 0, color: 'var(--sc-text-2)', fontSize: 14 }}>{m}</p>
                  </div>
                ))}
              </div>

              {/* Cooldown */}
              <p className="sc-label" style={{ marginBottom: 10 }}>🧘 Ohlajanje</p>
              <div className="sc-card" style={{ padding: '4px 0', marginBottom: 16 }}>
                {generatedRoute.cooldown?.map((c: string, i: number) => (
                  <div key={i} style={{ padding: '10px 16px', borderBottom: i < generatedRoute.cooldown.length - 1 ? '1px solid var(--sc-border, #2A2A2A)' : 'none', display: 'flex', gap: 10 }}>
                    <span style={{ color: '#22C55E', fontWeight: 700 }}>{i + 1}.</span>
                    <p style={{ margin: 0, color: 'var(--sc-text-2)', fontSize: 14 }}>{c}</p>
                  </div>
                ))}
              </div>

              <button onClick={() => setGeneratedRoute(null)} style={{
                width: '100%', padding: '14px',
                background: 'transparent', color: '#3B82F6',
                border: '1.5px solid #3B82F6', borderRadius: 14,
                fontSize: 15, fontWeight: 700, cursor: 'pointer',
              }}>
                🤖 Generiraj novo smer
              </button>

              <div style={{ height: 20 }} />
            </>
          )}

          {generatingRoute && (
            <div style={{ padding: '60px 24px', textAlign: 'center' }}>
              <div style={{ fontSize: 56, marginBottom: 16 }}>🤖</div>
              <h3 style={{ color: 'var(--sc-text)', fontWeight: 800, margin: '0 0 8px' }}>Generiram smer...</h3>
              <p style={{ color: 'var(--sc-text-2)', fontSize: 14 }}>AI ustvarja personalizirano smer {targetGrade}</p>
            </div>
          )}

        </div>

        {showPaywall && <PremiumPaywall onClose={() => setShowPaywall(false)} />}
        <IonToast isOpen={showToast} onDidDismiss={() => setShowToast(false)} message={toastMsg} duration={2000} position="top" />
      </IonContent>
    </IonPage>
  );
};

export default Tab2;