import React, { useState } from 'react';
import {
  IonContent, IonHeader, IonPage, IonTitle, IonToolbar,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent,
  IonButton, IonIcon, IonBadge, IonChip,
} from '@ionic/react';
import { checkmarkCircle, ellipseOutline, homeOutline, barbellOutline } from 'ionicons/icons';

const workouts = [
  {
    id: 1,
    name: 'Home Starter',
    type: 'home',
    level: 'Začetnik',
    duration: '30 min',
    exercises: ['Push-ups 3x15', 'Hollow Body Hold 3x30s', 'Australian Rows 3x12', 'Plank 3x45s'],
  },
  {
    id: 2,
    name: 'Hangboard Session',
    type: 'gym',
    level: 'Srednji',
    duration: '45 min',
    exercises: ['Warm-up 10 min', 'Half-crimp Hang 6x10s', 'Open Hand Hang 6x10s', 'Pull-ups 4x8'],
  },
  {
    id: 3,
    name: 'Core Power',
    type: 'home',
    level: 'Vsi',
    duration: '25 min',
    exercises: ['Plank 4x45s', 'L-sit 3x15s', 'Hollow Body 4x30s', 'Push-ups 3x10'],
  },
  {
    id: 4,
    name: 'Gym Full Session',
    type: 'gym',
    level: 'Napredni',
    duration: '60 min',
    exercises: ['Pull-ups 5x8', 'One-arm Hang 4x5s', 'Dips 4x10', 'Core circuit 3x'],
  },
];

const Tab3: React.FC = () => {
  const [completed, setCompleted] = useState<number[]>([]);

  const toggle = (id: number) => {
    setCompleted(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="dark">
          <IonTitle>🏋️ Treningi</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent style={{ '--background': '#121212' }}>

        {/* Stats bar */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', padding: '16px', background: '#1a1a1a', margin: '12px 16px', borderRadius: '12px' }}>
          <div style={{ textAlign: 'center' }}>
            <p style={{ color: '#f4a300', fontSize: '24px', fontWeight: 800, margin: 0 }}>{completed.length}</p>
            <p style={{ color: '#888', fontSize: '12px', margin: 0 }}>Opravljeni</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ color: '#ffffff', fontSize: '24px', fontWeight: 800, margin: 0 }}>{workouts.length - completed.length}</p>
            <p style={{ color: '#888', fontSize: '12px', margin: 0 }}>Preostali</p>
          </div>
        </div>

        {/* Workout cards */}
        {workouts.map(w => {
          const done = completed.includes(w.id);
          return (
            <IonCard key={w.id} style={{
              margin: '8px 16px',
              background: done ? '#1a2e1a' : '#1e1e1e',
              borderRadius: '16px',
              borderLeft: `4px solid ${done ? '#2dd36f' : '#f4a300'}`,
            }}>
              <IonCardHeader>
                <IonCardTitle style={{ color: done ? '#2dd36f' : '#ffffff', fontSize: '18px' }}>
                  <IonIcon icon={w.type === 'home' ? homeOutline : barbellOutline} style={{ marginRight: '8px' }} />
                  {w.name}
                </IonCardTitle>
                <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                  <IonChip style={{ '--background': '#2a2a2a', '--color': '#aaa', fontSize: '12px' }}>{w.level}</IonChip>
                  <IonChip style={{ '--background': '#2a2a2a', '--color': '#aaa', fontSize: '12px' }}>⏱ {w.duration}</IonChip>
                </div>
              </IonCardHeader>

              <IonCardContent>
                {w.exercises.map((ex, i) => (
                  <p key={i} style={{ color: '#cccccc', margin: '4px 0', fontSize: '14px' }}>• {ex}</p>
                ))}

                <IonButton
                  expand="block"
                  color={done ? 'success' : 'warning'}
                  style={{ marginTop: '12px' }}
                  onClick={() => toggle(w.id)}
                >
                  <IonIcon icon={done ? checkmarkCircle : ellipseOutline} slot="start" />
                  {done ? 'Opravljeno ✓' : 'Označi kot opravljeno'}
                </IonButton>
              </IonCardContent>
            </IonCard>
          );
        })}

      </IonContent>
    </IonPage>
  );
};

export default Tab3;