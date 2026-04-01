import React, { useState } from 'react';
import {
  IonContent, IonHeader, IonPage, IonTitle, IonToolbar,
  IonList, IonItem, IonLabel, IonBadge, IonSegment,
  IonSegmentButton, IonIcon,
} from '@ionic/react';
import { bodyOutline, barbellOutline, fitness } from 'ionicons/icons';

const exercises = [
  // Bodyweight
  { id: 1, name: 'Pull-ups', category: 'bodyweight', sets: '4x8', equipment: 'Pull-up bar', desc: 'Osnovna vaja za plezalce.' },
  { id: 2, name: 'Push-ups', category: 'bodyweight', sets: '3x15', equipment: 'Nič', desc: 'Moč ramen in tricepsov.' },
  { id: 3, name: 'Dips', category: 'bodyweight', sets: '3x10', equipment: 'Stoli', desc: 'Spodnji del prsi in triceps.' },
  { id: 4, name: 'Australian Rows', category: 'bodyweight', sets: '4x12', equipment: 'Miza', desc: 'Hrbet in biceps.' },
  // Hangboard
  { id: 5, name: 'Half-crimp Hang', category: 'hangboard', sets: '6x10s', equipment: 'Hangboard', desc: 'Moč prstov – začetniški oprijem.' },
  { id: 6, name: 'Open Hand Hang', category: 'hangboard', sets: '6x10s', equipment: 'Hangboard', desc: 'Varnejši oprijem za prste.' },
  { id: 7, name: 'One-arm Hang', category: 'hangboard', sets: '4x5s', equipment: 'Hangboard', desc: 'Napredna vaja za moč.' },
  // Core
  { id: 8, name: 'Hollow Body Hold', category: 'core', sets: '3x30s', equipment: 'Nič', desc: 'Osnova za core plezalcev.' },
  { id: 9, name: 'L-sit', category: 'core', sets: '3x15s', equipment: 'Stoli / tla', desc: 'Core in kompresijska moč.' },
  { id: 10, name: 'Plank', category: 'core', sets: '3x45s', equipment: 'Nič', desc: 'Stabilnost celega telesa.' },
];

const categoryColor: Record<string, string> = {
  bodyweight: 'success',
  hangboard: 'warning',
  core: 'danger',
};

const Tab2: React.FC = () => {
  const [filter, setFilter] = useState('bodyweight');

  const filtered = exercises.filter(e => e.category === filter);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="dark">
          <IonTitle>💪 Vaje</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent style={{ '--background': '#121212' }}>

        <IonSegment
          value={filter}
          onIonChange={e => setFilter(e.detail.value as string)}
          style={{ background: '#1e1e1e', margin: '12px' }}
        >
          <IonSegmentButton value="bodyweight">
            <IonIcon icon={bodyOutline} />
            <IonLabel>Telo</IonLabel>
          </IonSegmentButton>
          <IonSegmentButton value="hangboard">
            <IonIcon icon={barbellOutline} />
            <IonLabel>Hangboard</IonLabel>
          </IonSegmentButton>
          <IonSegmentButton value="core">
            <IonIcon icon={fitness} />
            <IonLabel>Core</IonLabel>
          </IonSegmentButton>
        </IonSegment>

        <IonList style={{ background: 'transparent', padding: '0 8px' }}>
          {filtered.map(ex => (
            <IonItem key={ex.id} style={{ '--background': '#1e1e1e', '--color': '#ffffff', borderRadius: '12px', marginBottom: '8px' }}>
              <IonLabel>
                <h2 style={{ color: '#ffffff', fontWeight: 700 }}>{ex.name}</h2>
                <p style={{ color: '#aaaaaa' }}>{ex.desc}</p>
                <p style={{ color: '#888' }}>🎯 {ex.sets} &nbsp;|&nbsp; 🔧 {ex.equipment}</p>
              </IonLabel>
              <IonBadge color={categoryColor[ex.category]} slot="end">{ex.sets}</IonBadge>
            </IonItem>
          ))}
        </IonList>

      </IonContent>
    </IonPage>
  );
};

export default Tab2;