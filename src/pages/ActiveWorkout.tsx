import React, { useState, useEffect, useRef } from 'react';
import { IonPage, IonContent, IonModal } from '@ionic/react';
import { useHistory, useParams } from 'react-router-dom';
import { WORKOUT_PLANS, ALL_EXERCISES, Exercise } from '../data/exercises';
import { useWorkouts } from '../hooks/useWorkouts';
import WorkoutTimer from '../components/WorkoutTimer';

const ActiveWorkout: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const history = useHistory();
  const { completeWorkout } = useWorkouts();

  const plan = WORKOUT_PLANS.find(p => p.id === parseInt(id));
  const exercises: Exercise[] = plan
    ? plan.exerciseIds.map(eid => ALL_EXERCISES.find(e => e.id === eid)!).filter(Boolean)
    : [];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedIds, setCompletedIds] = useState<number[]>([]);
  const [phase, setPhase] = useState<'exercise' | 'rest'>('exercise');
  const [showRest, setShowRest] = useState(false);
  const [showFinish, setShowFinish] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => setElapsed(s => s + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  const currentExercise = exercises[currentIndex];
  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
  const progress = (currentIndex / exercises.length) * 100;

  const markDone = () => {
    const newCompleted = [...completedIds, currentExercise.id];
    setCompletedIds(newCompleted);
    if (currentIndex < exercises.length - 1) {
      setShowRest(true);
    } else {
      clearInterval(timerRef.current);
      completeWorkout(plan!.id, elapsed, newCompleted.length);
      setShowFinish(true);
    }
  };

  const nextExercise = () => {
    setShowRest(false);
    setCurrentIndex(i => i + 1);
  };

  if (!plan || !currentExercise) {
    return (
      <IonPage>
        <IonContent style={{ '--background': '#0D0D0D' }}>
          <div style={{ padding: 40, textAlign: 'center', paddingTop: 100 }}>
            <p style={{ color: '#fff', fontSize: 16 }}>Trening ni najden.</p>
            <button onClick={() => history.goBack()} style={{ color: '#3B82F6', background: 'none', border: 'none', fontSize: 16, cursor: 'pointer', marginTop: 12 }}>← Nazaj</button>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonContent style={{ '--background': '#0D0D0D' }}>
        <div style={{ padding: '0 20px 100px' }}>

          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '56px 0 16px' }}>
            <button onClick={() => history.goBack()} style={{ background: 'none', border: 'none', color: '#666', fontSize: 22, cursor: 'pointer' }}>✕</button>
            <div style={{ textAlign: 'center' }}>
              <p style={{ margin: 0, color: '#fff', fontWeight: 700, fontSize: 15 }}>{plan.emoji} {plan.name}</p>
              <p style={{ margin: 0, color: '#888', fontSize: 12 }}>⏱ {formatTime(elapsed)}</p>
            </div>
            <p style={{ color: '#888', fontSize: 13, margin: 0 }}>{currentIndex + 1}/{exercises.length}</p>
          </div>

          {/* Progress */}
          <div style={{ background: '#2A2A2A', borderRadius: 4, height: 4, marginBottom: 28, overflow: 'hidden' }}>
            <div style={{ background: plan.color, height: '100%', width: `${progress}%`, transition: 'width 0.4s ease', borderRadius: 4 }} />
          </div>

          {/* Trenutna vaja */}
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div style={{
              width: 100, height: 100, borderRadius: '50%',
              background: `${plan.color}22`, border: `3px solid ${plan.color}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 48, margin: '0 auto 18px',
            }}>{currentExercise.emoji}</div>

            <h2 style={{ color: '#fff', fontSize: 26, fontWeight: 900, margin: '0 0 10px' }}>
              {currentExercise.name}
            </h2>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 16 }}>
              <span style={{ background: `${plan.color}22`, color: plan.color, fontSize: 13, fontWeight: 700, padding: '5px 14px', borderRadius: 20 }}>
                {currentExercise.sets} setov
              </span>
              <span style={{ background: '#1A1A1A', color: '#888', fontSize: 13, padding: '5px 14px', borderRadius: 20 }}>
                {currentExercise.reps ? `${currentExercise.reps} ponovitev` : `${currentExercise.duration}s`}
              </span>
              <span style={{ background: '#1A1A1A', color: '#888', fontSize: 13, padding: '5px 14px', borderRadius: 20 }}>
                {currentExercise.rest}s počitek
              </span>
            </div>
          </div>

          {/* Timer za vaje s trajanjem */}
          {currentExercise.duration && (
            <div style={{ background: '#1A1A1A', borderRadius: 20, padding: '24px', marginBottom: 20, border: '1px solid #2A2A2A' }}>
              <WorkoutTimer
                key={currentIndex}
                initialSeconds={currentExercise.duration}
                color={plan.color}
                label="Čas vaje"
                onComplete={markDone}
              />
            </div>
          )}

          {/* Nasveti */}
          <div style={{ background: '#1A1A1A', borderRadius: 16, padding: '16px 18px', marginBottom: 16, border: '1px solid #2A2A2A' }}>
            <p style={{ margin: '0 0 8px', color: '#888', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.8 }}>Nasveti</p>
            {currentExercise.tips.map((tip, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 5 }}>
                <span style={{ color: plan.color, flexShrink: 0 }}>•</span>
                <span style={{ color: '#ccc', fontSize: 14 }}>{tip}</span>
              </div>
            ))}
          </div>

          {/* Gumb opravljeno (za vaje brez timerja) */}
          {!currentExercise.duration && (
            <button onClick={markDone} style={{
              width: '100%', padding: 18,
              background: `linear-gradient(135deg, ${plan.color}, ${plan.color}CC)`,
              color: '#fff', border: 'none', borderRadius: 16,
              fontSize: 17, fontWeight: 800, cursor: 'pointer',
              boxShadow: `0 8px 24px ${plan.color}44`, marginBottom: 16,
            }}>
              ✓ Opravljeno — Naslednja vaja
            </button>
          )}

          {/* Seznam vaj */}
          <p style={{ color: '#666', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>Vse vaje</p>
          {exercises.map((ex, i) => (
            <div key={ex.id} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 14px', borderRadius: 12, marginBottom: 6,
              background: i === currentIndex ? `${plan.color}22` : '#1A1A1A',
              border: `1px solid ${i === currentIndex ? plan.color + '44' : '#2A2A2A'}`,
              opacity: i > currentIndex ? 0.45 : 1,
            }}>
              <span style={{ fontSize: 18 }}>{ex.emoji}</span>
              <span style={{ color: completedIds.includes(ex.id) ? '#22C55E' : i === currentIndex ? '#fff' : '#888', fontSize: 14, fontWeight: i === currentIndex ? 700 : 400, flex: 1 }}>
                {ex.name}
              </span>
              {completedIds.includes(ex.id) && <span style={{ color: '#22C55E', fontSize: 14 }}>✓</span>}
              {i === currentIndex && <span style={{ color: plan.color, fontSize: 11, fontWeight: 700 }}>ZDAJ</span>}
            </div>
          ))}
        </div>

        {/* Počitek Modal */}
        <IonModal isOpen={showRest} backdropDismiss={false} initialBreakpoint={0.5} breakpoints={[0, 0.5]}>
          <div style={{ background: '#0D0D0D', padding: '32px 24px', textAlign: 'center' }}>
            <h2 style={{ color: '#fff', fontWeight: 800, margin: '0 0 6px' }}>💤 Počitek</h2>
            <p style={{ color: '#888', margin: '0 0 20px', fontSize: 14 }}>
              Naslednja: <strong style={{ color: '#fff' }}>{exercises[currentIndex + 1]?.name}</strong>
            </p>
            <WorkoutTimer
              key={`rest-${currentIndex}`}
              initialSeconds={currentExercise.rest}
              autoStart={true}
              color="#22C55E"
              label="Počitek"
              onComplete={nextExercise}
            />
            <button onClick={nextExercise} style={{
              marginTop: 16, padding: '12px 32px',
              background: 'transparent', color: '#888',
              border: '1px solid #2A2A2A', borderRadius: 12,
              fontSize: 14, cursor: 'pointer',
            }}>Preskoči →</button>
          </div>
        </IonModal>

        {/* Zaključek Modal */}
        <IonModal isOpen={showFinish} backdropDismiss={false} initialBreakpoint={0.85} breakpoints={[0, 0.85]}>
          <div style={{ background: '#0D0D0D', padding: '32px 24px', textAlign: 'center' }}>
            <div style={{ fontSize: 60, marginBottom: 12 }}>🎉</div>
            <h2 style={{ color: '#fff', fontSize: 26, fontWeight: 900, margin: '0 0 6px' }}>Trening končan!</h2>
            <p style={{ color: '#888', margin: '0 0 24px' }}>{plan.name}</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 24 }}>
              {[
                { label: 'Čas', value: formatTime(elapsed), color: '#3B82F6' },
                { label: 'Vaje', value: `${completedIds.length}/${exercises.length}`, color: '#22C55E' },
                { label: 'Kalorije', value: `~${Math.round(elapsed / 60 * 8)}`, color: '#F59E0B' },
              ].map(s => (
                <div key={s.label} style={{ background: '#1A1A1A', borderRadius: 14, padding: '14px 8px', border: '1px solid #2A2A2A' }}>
                  <p style={{ margin: 0, color: s.color, fontSize: 18, fontWeight: 900 }}>{s.value}</p>
                  <p style={{ margin: 0, color: '#888', fontSize: 11 }}>{s.label}</p>
                </div>
              ))}
            </div>

            <button onClick={() => history.replace('/app/home')} style={{
              width: '100%', padding: 18,
              background: 'linear-gradient(135deg, #22C55E, #16A34A)',
              color: '#fff', border: 'none', borderRadius: 16,
              fontSize: 17, fontWeight: 800, cursor: 'pointer', marginBottom: 10,
            }}>🏠 Domov</button>

            <button onClick={() => history.replace('/app/napredek')} style={{
              width: '100%', padding: 14, background: 'transparent',
              color: '#888', border: '1px solid #2A2A2A',
              borderRadius: 14, fontSize: 15, cursor: 'pointer',
            }}>📊 Poglej napredek</button>
          </div>
        </IonModal>

      </IonContent>
    </IonPage>
  );
};

export default ActiveWorkout;