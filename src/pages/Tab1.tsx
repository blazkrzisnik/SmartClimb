import React from 'react';
import { IonContent, IonHeader, IonPage, IonToolbar } from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWorkouts } from '../hooks/useWorkouts';
import { WORKOUT_PLANS } from '../data/exercises';

const Tab1: React.FC = () => {
  const history = useHistory();
  const { user } = useAuth();
  const { streak, thisWeek, totalWorkouts, weeklyData, isCompletedToday } = useWorkouts();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Dobro jutro' : hour < 18 ? 'Dober dan' : 'Dober večer';
  const initial = user?.email?.[0]?.toUpperCase() || 'P';
  const todayWorkout = WORKOUT_PLANS.find(w => !isCompletedToday(w.id)) || WORKOUT_PLANS[0];

  const quickActions = [
    { label: 'Začni trening', emoji: '▶️', action: () => history.push(`/app/workout/${todayWorkout.id}`) },
    { label: 'Skeniraj steno', emoji: '📸', action: () => history.push('/app/scanner') },
    { label: 'Vse vaje', emoji: '📚', action: () => history.push('/app/vaje') },
    { label: user?.isPro ? '👑 PRO aktiven' : '✨ Nadgradi PRO', emoji: '', action: () => history.push('/app/premium') },
  ];

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, paddingBottom: 8 }}>
            <div>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--sc-text-2)' }}>{greeting} 👋</p>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: 'var(--sc-text)' }}>SmartClimb</h1>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {user?.isPro && (
                <div style={{ background: 'linear-gradient(135deg, #F59E0B, #EF4444)', borderRadius: 8, padding: '3px 8px', fontSize: 11, fontWeight: 700, color: '#fff' }}>PRO</div>
              )}
              <div onClick={() => history.push('/app/profil')} style={{
                width: 40, height: 40, borderRadius: '50%',
                background: 'linear-gradient(135deg, #1D4ED8, #3B82F6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16, fontWeight: 800, color: '#fff', cursor: 'pointer',
              }}>{initial}</div>
            </div>
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <div className="sc-page" style={{ paddingTop: 16 }}>

          <div style={{
            background: `linear-gradient(135deg, ${todayWorkout.color}CC, ${todayWorkout.color})`,
            borderRadius: 22, padding: '22px 20px', marginBottom: 20,
            position: 'relative', overflow: 'hidden',
          }}>
            <div style={{ position: 'absolute', top: -30, right: -30, width: 130, height: 130, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
            <p style={{ margin: '0 0 4px', fontSize: 12, color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: 1 }}>
              {isCompletedToday(todayWorkout.id) ? '✓ Opravljeno danes' : 'Priporočeno danes'}
            </p>
            <h2 style={{ margin: '0 0 4px', fontSize: 21, fontWeight: 900, color: '#fff' }}>
              {todayWorkout.emoji} {todayWorkout.name}
            </h2>
            <p style={{ margin: '0 0 18px', fontSize: 13, color: 'rgba(255,255,255,0.75)' }}>
              ⏱ {todayWorkout.duration} min · {todayWorkout.exerciseIds.length} vaj · {todayWorkout.level}
            </p>
            <button onClick={() => history.push(`/app/workout/${todayWorkout.id}`)} style={{
              background: 'rgba(255,255,255,0.95)', color: '#1D4ED8',
              border: 'none', borderRadius: 12, padding: '11px 22px',
              fontSize: 15, fontWeight: 800, cursor: 'pointer',
            }}>
              {isCompletedToday(todayWorkout.id) ? 'Ponovi →' : 'Začni →'}
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 20 }}>
            {[
              { label: 'Streak', value: streak, color: '#F59E0B', emoji: '🔥' },
              { label: 'Ta teden', value: thisWeek, color: '#3B82F6', emoji: '📅' },
              { label: 'Skupaj', value: totalWorkouts, color: '#22C55E', emoji: '⭐' },
            ].map(s => (
              <div key={s.label} className="sc-card" onClick={() => history.push('/app/napredek')}
                style={{ padding: 12, textAlign: 'center', marginBottom: 0, cursor: 'pointer' }}>
                <p style={{ margin: 0, fontSize: 18 }}>{s.emoji}</p>
                <p style={{ margin: '2px 0', fontSize: 22, fontWeight: 900, color: s.color }}>{s.value}</p>
                <p style={{ margin: 0, fontSize: 10, color: 'var(--sc-text-3)' }}>{s.label}</p>
              </div>
            ))}
          </div>

          <span className="sc-label">Hitri dostop</span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
            {quickActions.map((a, i) => (
              <div key={i} className="sc-card" onClick={a.action} style={{
                padding: 16, display: 'flex', alignItems: 'center', gap: 10,
                cursor: 'pointer', marginBottom: 0,
                background: i === 3 && !user?.isPro ? 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(29,78,216,0.15))' : 'var(--sc-card)',
                border: i === 3 && !user?.isPro ? '1px solid rgba(59,130,246,0.3)' : '1px solid var(--sc-border)',
              }}>
                {a.emoji && <span style={{ fontSize: 20 }}>{a.emoji}</span>}
                <span style={{ fontSize: 13, fontWeight: 600, color: i === 3 && !user?.isPro ? '#3B82F6' : 'var(--sc-text)', lineHeight: 1.3 }}>{a.label}</span>
              </div>
            ))}
          </div>

          <span className="sc-label">Ta teden</span>
          <div className="sc-card" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--sc-text)' }}>
                {streak > 0 ? `🔥 ${streak}-dnevni streak` : '💤 Začni streak danes!'}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {weeklyData.map((d: { label: string; count: number }, i: number) => (
                <div key={i} style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ height: 34, borderRadius: 8, marginBottom: 4, background: d.count > 0 ? 'var(--sc-accent)' : 'var(--sc-card-2)' }} />
                  <span style={{ fontSize: 10, color: 'var(--sc-text-3)' }}>{d.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: 'var(--sc-card)', borderRadius: 16, padding: '18px 20px', borderLeft: '3px solid var(--sc-accent)' }}>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--sc-text-2)', fontStyle: 'italic', lineHeight: 1.6 }}>
              "The rock does not care how strong you are. It only cares how smart you climb."
            </p>
            <p style={{ margin: '8px 0 0', fontSize: 12, color: 'var(--sc-text-3)' }}>— SmartClimb</p>
          </div>

        </div>
      </IonContent>
    </IonPage>
  );
};

export default Tab1;