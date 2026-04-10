import React from 'react';
import { IonContent, IonHeader, IonPage, IonToolbar } from '@ionic/react';
import { useWorkouts } from '../hooks/useWorkouts';
import { CompletedWorkout } from '../hooks/useWorkouts';

const Tab4: React.FC = () => {
  const { completedWorkouts, streak, totalWorkouts, thisWeek, weeklyData } = useWorkouts();
  const maxWeekly = Math.max(...weeklyData.map((d: { label: string; count: number }) => d.count), 1);

  const achievements = [
    { emoji: '🥇', title: 'Prvi trening', desc: 'Zaključil si prvi trening!', done: totalWorkouts >= 1 },
    { emoji: '🔥', title: '3-dnevni streak', desc: 'Treniral 3 dni zapored', done: streak >= 3 },
    { emoji: '💪', title: '7-dnevni streak', desc: 'Treniral 7 dni zapored', done: streak >= 7 },
    { emoji: '⭐', title: '10 treningov', desc: 'Zaključil si 10 treningov', done: totalWorkouts >= 10 },
    { emoji: '🧗', title: '25 treningov', desc: 'Zaključil si 25 treningov', done: totalWorkouts >= 25 },
    { emoji: '👑', title: '30-dnevni streak', desc: 'Treniral 30 dni zapored', done: streak >= 30 },
  ];

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <div style={{ paddingTop: 8, paddingBottom: 8 }}>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: 'var(--sc-text)' }}>📊 Napredek</h1>
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <div className="sc-page" style={{ paddingTop: 16 }}>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'Skupaj treningi', value: totalWorkouts, color: '#3B82F6', emoji: '🏋️' },
              { label: 'Streak', value: `${streak}d`, color: '#F59E0B', emoji: '🔥' },
              { label: 'Ta teden', value: thisWeek, color: '#22C55E', emoji: '📅' },
              {
                label: 'Ur treninga', color: '#A855F7', emoji: '⏱',
                value: completedWorkouts.length > 0
                  ? `${Math.round(completedWorkouts.reduce((a: number, b: CompletedWorkout) => a + b.duration, 0) / 360) / 10}h`
                  : '0h',
              },
            ].map(s => (
              <div key={s.label} className="sc-card" style={{ marginBottom: 0, padding: 16 }}>
                <p style={{ margin: '0 0 4px', fontSize: 22 }}>{s.emoji}</p>
                <p style={{ margin: '0 0 2px', fontSize: 28, fontWeight: 900, color: s.color }}>{s.value}</p>
                <p style={{ margin: 0, fontSize: 12, color: 'var(--sc-text-3)' }}>{s.label}</p>
              </div>
            ))}
          </div>

          <span className="sc-label">Ta teden</span>
          <div className="sc-card" style={{ marginBottom: 20 }}>
            {totalWorkouts === 0 ? (
              <div style={{ textAlign: 'center', padding: '16px 0' }}>
                <p style={{ margin: 0, color: 'var(--sc-text-3)', fontSize: 14 }}>Še ni treningov 💪 Začni danes!</p>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 80 }}>
                {weeklyData.map((d: { label: string; count: number }, i: number) => (
                  <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <div style={{
                      width: '100%', borderRadius: 6, minHeight: 4,
                      height: `${Math.max(4, (d.count / maxWeekly) * 70)}px`,
                      background: d.count > 0 ? 'var(--sc-accent)' : '#2A2A2A',
                    }} />
                    <span style={{ fontSize: 10, color: 'var(--sc-text-3)' }}>{d.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {completedWorkouts.length > 0 && (
            <>
              <span className="sc-label">Zadnji treningi</span>
              {completedWorkouts.slice(0, 5).map((w: CompletedWorkout) => (
                <div key={w.id} className="sc-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, padding: '14px 16px' }}>
                  <div>
                    <p style={{ margin: '0 0 3px', fontWeight: 600, color: 'var(--sc-text)', fontSize: 15 }}>{w.workoutName}</p>
                    <p style={{ margin: 0, color: 'var(--sc-text-3)', fontSize: 12 }}>
                      {new Date(w.date).toLocaleDateString('sl-SI', { weekday: 'short', day: 'numeric', month: 'short' })}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ margin: 0, color: '#22C55E', fontWeight: 700, fontSize: 14 }}>{Math.floor(w.duration / 60)} min</p>
                    <p style={{ margin: 0, color: 'var(--sc-text-3)', fontSize: 12 }}>{w.exercisesCompleted} vaj</p>
                  </div>
                </div>
              ))}
            </>
          )}

          <span className="sc-label" style={{ marginTop: 8 }}>Dosežki</span>
          {achievements.map((a, i) => (
            <div key={i} className="sc-card" style={{
              display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10,
              padding: '14px 16px', opacity: a.done ? 1 : 0.35,
              borderLeft: `3px solid ${a.done ? '#F59E0B' : 'var(--sc-border)'}`,
            }}>
              <span style={{ fontSize: 26, flexShrink: 0 }}>{a.emoji}</span>
              <div style={{ flex: 1 }}>
                <p style={{ margin: '0 0 2px', fontWeight: 700, color: 'var(--sc-text)', fontSize: 14 }}>{a.title}</p>
                <p style={{ margin: 0, color: 'var(--sc-text-3)', fontSize: 12 }}>{a.desc}</p>
              </div>
              {a.done && <span style={{ color: '#F59E0B', fontSize: 18 }}>✓</span>}
            </div>
          ))}

        </div>
      </IonContent>
    </IonPage>
  );
};

export default Tab4;