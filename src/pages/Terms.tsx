import React from 'react';
import {
  IonPage, IonContent, IonHeader,
  IonToolbar, IonBackButton,
  IonButtons, IonTitle
} from '@ionic/react';

const Terms: React.FC = () => {
  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar style={{ '--background': '#0D0D0D' } as any}>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tab5" style={{ '--color': '#3B82F6' } as any} />
          </IonButtons>
          <IonTitle style={{ color: '#fff' }}>Pogoji uporabe</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent style={{ '--background': '#0D0D0D' } as any}>
        <div style={{ padding: '24px 20px', color: '#ccc', lineHeight: 1.8, fontSize: 14 }}>
          <h2 style={{ color: '#fff', fontWeight: 800 }}>Pogoji uporabe — SmartClimb</h2>
          <p style={{ color: '#888', fontSize: 12 }}>Zadnja posodobitev: April 2025</p>

          <h3 style={{ color: '#3B82F6' }}>1. Sprejetje pogojev</h3>
          <p>Z uporabo aplikacije SmartClimb sprejemate te pogoje uporabe.</p>

          <h3 style={{ color: '#3B82F6' }}>2. Opis storitve</h3>
          <p>SmartClimb je aplikacija za plezalni trening. Ni medicinski pripomoček.</p>

          <h3 style={{ color: '#3B82F6' }}>3. Zdravje in varnost</h3>
          <p>Pred začetkom vadbe se posvetujte z zdravnikom. SmartClimb ne prevzema odgovornosti za poškodbe.</p>

          <h3 style={{ color: '#3B82F6' }}>4. Varnost računa</h3>
          <p>Odgovorni ste za varnost svojega gesla. Geslo mora vsebovati vsaj 8 znakov, veliko črko, število in poseben znak.</p>

          <h3 style={{ color: '#3B82F6' }}>5. Zasebnost</h3>
          <p>Vaši podatki so shranjeni varno. Ne prodajamo vaših podatkov tretjim osebam.</p>

          <h3 style={{ color: '#3B82F6' }}>6. Kamera in galerija</h3>
          <p>Dostop do kamere uporabljamo za profilno sliko in analizo plezalnih poti.</p>

          <h3 style={{ color: '#3B82F6' }}>7. Premium</h3>
          <p>Premium funkcije so dostopne prek prostovoljne donacije. Nakup ni obvezen.</p>

          <h3 style={{ color: '#3B82F6' }}>8. Izbris računa</h3>
          <p>Račun lahko kadarkoli izbrišete v nastavitvah. Podatki so trajno izbrisani v 30 dneh.</p>

          <h3 style={{ color: '#3B82F6' }}>9. Kontakt</h3>
          <p>support@smartclimb.app</p>
          <div style={{ height: 60 }} />
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Terms;