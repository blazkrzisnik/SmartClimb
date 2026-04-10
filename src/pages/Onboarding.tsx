import React, { useState } from 'react';
import { IonPage } from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { supabase } from '../supabaseClient';

const steps = [
  'welcome',
  'name',
  'goals',
  'experience',
  'equipment',
  'done',
];

const goals = [
  { id: 'strength', label: '💪 Moč', desc: 'Postati močnejši plezalec' },
  { id: 'technique', label: '🧗 Tehnika', desc: 'Izboljšati tehniko plezanja' },
  { id: 'endurance', label: '🔥 Vzdržljivost', desc: 'Dlje plezati brez utrujenosti' },
  { id: 'outdoor', label: '🏔️ Outdoor', desc: 'Priprava na plezanje v naravi' },
  { id: 'competition', label: '🏆 Tekmovanje', desc: 'Priprava na tekmovanja' },
  { id: 'fun', label: '😊 Zabava', desc: 'Plezanje za rekreacijo' },
];

const experiences = [
  { id: 'beginner', label: '🌱 Začetnik', desc: 'Plezam manj kot 1 leto' },
  { id: 'intermediate', label: '🧗 Vmesni', desc: 'Plezam 1-3 leta' },
  { id: 'advanced', label: '⚡ Napreden', desc: 'Plezam več kot 3 leta' },
  { id: 'elite', label: '🏆 Elite', desc: 'Tekmovalni plezalec' },
];

const equipmentList = [
  { id: 'hangboard', label: '🤜 Hangboard' },
  { id: 'pullup', label: '🏋️ Pull-up bar' },
  { id: 'rings', label: '⭕ Gimnastični obroči' },
  { id: 'weights', label: '🏋️ Uteži' },
  { id: 'wall', label: '🧗 Plezalna stena' },
  { id: 'nothing', label: '🤸 Samo telo' },
];

const Onboarding: React.FC = () => {
  const history = useHistory();
  const [step, setStep] = useState(0);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [experience, setExperience] = useState('');
  const [equipment, setEquipment] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const progress = (step / (steps.length - 1)) * 100;

  const toggleGoal = (id: string) => {
    setSelectedGoals(prev =>
      prev.includes(id) ? prev.filter(g => g !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const toggleEquipment = (id: string) => {
    setEquipment(prev =>
      prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]
    );
  };

  const handleFinish = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await supabase.from('profiles').upsert({
        id: user.id,
        first_name: firstName,
        last_name: lastName,
        goals: selectedGoals,
        experience: experience,
        equipment: equipment,
        onboarding_done: true,
        updated_at: new Date().toISOString(),
      });

      history.replace('/tab1');
    } catch (e) {
      console.error('Onboarding napaka:', e);
      history.replace('/tab1');
    } finally {
      setSaving(false);
    }
  };

  const canNext = () => {
    if (step === 1) return firstName.trim().length > 0;
    if (step === 2) return selectedGoals.length > 0;
    if (step === 3) return experience !== '';
    if (step === 4) return equipment.length > 0;
    return true;
  };

  return (
    <IonPage>
      <div style={{
        minHeight: '100vh',
        background: '#0D0D0D',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
      }}>

        {/* Progress bar */}
        <div style={{ height: 4, background: '#1A1A1A', width: '100%' }}>
          <div style={{
            height: '100%',
            width: progress + '%',
            background: 'linear-gradient(90deg, #1D4ED8, #3B82F6)',
            transition: 'width 0.4s ease',
          }} />
        </div>

        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          padding: '32px 24px', overflowY: 'auto',
        }}>

          {/* STEP 0 — Welcome */}
          {step === 0 && (
            <div style={{ textAlign: 'center', maxWidth: 360 }}>
              <div style={{
                width: 100, height: 100, borderRadius: '50%',
                background: 'linear-gradient(135deg, #1D4ED8, #3B82F6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 24px', fontSize: 48,
              }}>🧗</div>
              <h1 style={{ color: '#fff', fontSize: 28, fontWeight: 900, margin: '0 0 12px' }}>
                Dobrodošel v<br />
                <span style={{ color: '#3B82F6' }}>SmartClimb</span>
              </h1>
              <p style={{ color: '#888', fontSize: 15, margin: '0 0 32px', lineHeight: 1.6 }}>
                Treniraj pametneje. Plezaj močneje.<br />
                Nastavi si profil v 2 minutah.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                {[
                  { icon: '🎯', text: 'Personaliziran trening za tvoje cilje' },
                  { icon: '📊', text: 'Sledenje napredku in statistike' },
                  { icon: '🤖', text: 'AI analiza težavnosti poti' },
                ].map((item, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    background: '#1A1A1A', borderRadius: 12, padding: '12px 16px',
                    border: '1px solid #2A2A2A',
                  }}>
                    <span style={{ fontSize: 24 }}>{item.icon}</span>
                    <span style={{ color: '#ccc', fontSize: 14 }}>{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 1 — Ime */}
          {step === 1 && (
            <div style={{ width: '100%', maxWidth: 360 }}>
              <h2 style={{ color: '#fff', fontSize: 24, fontWeight: 800, margin: '0 0 8px', textAlign: 'center' }}>
                Kako ti je ime?
              </h2>
              <p style={{ color: '#888', fontSize: 14, margin: '0 0 28px', textAlign: 'center' }}>
                Veseli smo te tukaj! Povej nam nekaj o sebi.
              </p>
              <input
                autoFocus
                value={firstName}
                onChange={e => setFirstName(e.target.value)}
                placeholder="Ime"
                style={{
                  width: '100%', padding: '15px 16px', marginBottom: 12,
                  background: '#1A1A1A', color: '#fff',
                  border: `1px solid ${firstName ? '#3B82F6' : '#2A2A2A'}`,
                  borderRadius: 14, fontSize: 16, outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
              <input
                value={lastName}
                onChange={e => setLastName(e.target.value)}
                placeholder="Priimek (neobvezno)"
                style={{
                  width: '100%', padding: '15px 16px',
                  background: '#1A1A1A', color: '#fff',
                  border: '1px solid #2A2A2A',
                  borderRadius: 14, fontSize: 16, outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          )}

          {/* STEP 2 — Cilji */}
          {step === 2 && (
            <div style={{ width: '100%', maxWidth: 360 }}>
              <h2 style={{ color: '#fff', fontSize: 24, fontWeight: 800, margin: '0 0 8px', textAlign: 'center' }}>
                Hvala, {firstName}! Kakšni so tvoji cilji?
              </h2>
              <p style={{ color: '#888', fontSize: 14, margin: '0 0 20px', textAlign: 'center' }}>
                Izberi do 3 cilje.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {goals.map(g => (
                  <button
                    key={g.id}
                    onClick={() => toggleGoal(g.id)}
                    style={{
                      padding: '14px 16px',
                      background: selectedGoals.includes(g.id) ? 'rgba(59,130,246,0.15)' : '#1A1A1A',
                      border: `1.5px solid ${selectedGoals.includes(g.id) ? '#3B82F6' : '#2A2A2A'}`,
                      borderRadius: 12, cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: 12,
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ fontSize: 20 }}>{g.label.split(' ')[0]}</span>
                    <div>
                      <p style={{ margin: 0, color: selectedGoals.includes(g.id) ? '#3B82F6' : '#fff', fontWeight: 600, fontSize: 15 }}>
                        {g.label.split(' ').slice(1).join(' ')}
                      </p>
                      <p style={{ margin: 0, color: '#666', fontSize: 12 }}>{g.desc}</p>
                    </div>
                    {selectedGoals.includes(g.id) && (
                      <span style={{ marginLeft: 'auto', color: '#3B82F6', fontSize: 20 }}>✓</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3 — Izkušnje */}
          {step === 3 && (
            <div style={{ width: '100%', maxWidth: 360 }}>
              <h2 style={{ color: '#fff', fontSize: 24, fontWeight: 800, margin: '0 0 8px', textAlign: 'center' }}>
                Koliko izkušenj imaš?
              </h2>
              <p style={{ color: '#888', fontSize: 14, margin: '0 0 20px', textAlign: 'center' }}>
                Prilagodili bomo trening tvojemu nivoju.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {experiences.map(e => (
                  <button
                    key={e.id}
                    onClick={() => setExperience(e.id)}
                    style={{
                      padding: '16px',
                      background: experience === e.id ? 'rgba(59,130,246,0.15)' : '#1A1A1A',
                      border: `1.5px solid ${experience === e.id ? '#3B82F6' : '#2A2A2A'}`,
                      borderRadius: 12, cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: 12,
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ fontSize: 24 }}>{e.label.split(' ')[0]}</span>
                    <div>
                      <p style={{ margin: 0, color: experience === e.id ? '#3B82F6' : '#fff', fontWeight: 600, fontSize: 15 }}>
                        {e.label.split(' ').slice(1).join(' ')}
                      </p>
                      <p style={{ margin: 0, color: '#666', fontSize: 12 }}>{e.desc}</p>
                    </div>
                    {experience === e.id && (
                      <span style={{ marginLeft: 'auto', color: '#3B82F6', fontSize: 20 }}>✓</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4 — Oprema */}
          {step === 4 && (
            <div style={{ width: '100%', maxWidth: 360 }}>
              <h2 style={{ color: '#fff', fontSize: 24, fontWeight: 800, margin: '0 0 8px', textAlign: 'center' }}>
                Kakšno opremo imaš?
              </h2>
              <p style={{ color: '#888', fontSize: 14, margin: '0 0 20px', textAlign: 'center' }}>
                App se bo prilagodil tvoji opremi.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {equipmentList.map(eq => (
                  <button
                    key={eq.id}
                    onClick={() => toggleEquipment(eq.id)}
                    style={{
                      padding: '16px 12px',
                      background: equipment.includes(eq.id) ? 'rgba(59,130,246,0.15)' : '#1A1A1A',
                      border: `1.5px solid ${equipment.includes(eq.id) ? '#3B82F6' : '#2A2A2A'}`,
                      borderRadius: 12, cursor: 'pointer',
                      display: 'flex', flexDirection: 'column',
                      alignItems: 'center', gap: 6,
                    }}
                  >
                    <span style={{ fontSize: 28 }}>{eq.label.split(' ')[0]}</span>
                    <span style={{ color: equipment.includes(eq.id) ? '#3B82F6' : '#ccc', fontSize: 13, fontWeight: 600, textAlign: 'center' }}>
                      {eq.label.split(' ').slice(1).join(' ')}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 5 — Done */}
          {step === 5 && (
            <div style={{ textAlign: 'center', maxWidth: 360 }}>
              <div style={{ fontSize: 80, marginBottom: 20 }}>🎉</div>
              <h2 style={{ color: '#fff', fontSize: 26, fontWeight: 900, margin: '0 0 12px' }}>
                Vse je nastavljeno!
              </h2>
              <p style={{ color: '#888', fontSize: 15, margin: '0 0 28px', lineHeight: 1.6 }}>
                Dobrodošel, <span style={{ color: '#3B82F6', fontWeight: 700 }}>{firstName}</span>!<br />
                Tvoj personaliziran trening je pripravljen.
              </p>
              <div style={{
                background: '#1A1A1A', borderRadius: 14, padding: 16,
                border: '1px solid #2A2A2A', marginBottom: 24, textAlign: 'left',
              }}>
                <p style={{ color: '#888', fontSize: 12, margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: 0.5 }}>Tvoj profil</p>
                <p style={{ color: '#fff', margin: '4px 0', fontSize: 14 }}>👤 {firstName} {lastName}</p>
                <p style={{ color: '#fff', margin: '4px 0', fontSize: 14 }}>🎯 {selectedGoals.length} cilji izbrani</p>
                <p style={{ color: '#fff', margin: '4px 0', fontSize: 14 }}>🏋️ {equipment.length} oprema</p>
              </div>
            </div>
          )}

        </div>

        {/* Buttons */}
        <div style={{
          padding: '16px 24px 32px',
          display: 'flex', gap: 12,
        }}>
          {step > 0 && (
            <button
              onClick={() => setStep(s => s - 1)}
              style={{
                flex: 1, padding: '15px',
                background: 'transparent', color: '#3B82F6',
                border: '1.5px solid #3B82F6', borderRadius: 14,
                fontSize: 15, fontWeight: 700, cursor: 'pointer',
              }}
            >
              ← Nazaj
            </button>
          )}
          <button
            onClick={() => {
              if (step === steps.length - 1) {
                handleFinish();
              } else {
                setStep(s => s + 1);
              }
            }}
            disabled={!canNext() || saving}
            style={{
              flex: 2, padding: '15px',
              background: canNext() ? '#3B82F6' : '#2A2A2A',
              color: canNext() ? '#fff' : '#555',
              border: 'none', borderRadius: 14,
              fontSize: 15, fontWeight: 700,
              cursor: canNext() ? 'pointer' : 'not-allowed',
              transition: 'all 0.2s',
            }}
          >
            {saving ? '⏳ Shranjujem...' : step === steps.length - 1 ? '🚀 Začni plezati!' : 'Naprej →'}
          </button>
        </div>

      </div>
    </IonPage>
  );
};

export default Onboarding;