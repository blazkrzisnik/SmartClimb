import React from 'react';
import {
  IonPage, IonContent, IonHeader,
  IonToolbar, IonBackButton,
  IonButtons, IonTitle
} from '@ionic/react';

const Privacy: React.FC = () => {
  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar style={{ '--background': '#0D0D0D' } as any}>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tab5" style={{ '--color': '#3B82F6' } as any} />
          </IonButtons>
          <IonTitle style={{ color: '#fff' }}>Politika zasebnosti</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent style={{ '--background': '#0D0D0D' } as any}>
        <div style={{ padding: '24px 20px', color: '#ccc', lineHeight: 1.8, fontSize: 14 }}>
          <h2 style={{ color: '#fff', fontWeight: 800 }}>Politika zasebnosti — SmartClimb</h2>
          <p style={{ color: '#888', fontSize: 12 }}>Zadnja posodobitev: April 2025</p>

          <h3 style={{ color: '#3B82F6' }}>Katere podatke zbiramo</h3>
          <p>Zbiramo: email naslov, ime in priimek (neobvezno), profilno sliko (neobvezno), podatke o treningih.</p>

          <h3 style={{ color: '#3B82F6' }}>Kako uporabljamo podatke</h3>
          <p>Podatki se uporabljajo izključno za delovanje aplikacije in personalizacijo treningov.</p>

          <h3 style={{ color: '#3B82F6' }}>Shranjevanje podatkov</h3>
          <p>Podatki so shranjeni na Supabase strežnikih v EU skladno z GDPR regulativo.</p>

          <h3 style={{ color: '#3B82F6' }}>Vaše pravice (GDPR)</h3>
          <p>Imate pravico do dostopa, popravka in izbrisa vaših podatkov. Račun izbrišete v Profil → Izbriši račun.</p>

          <h3 style={{ color: '#3B82F6' }}>Piškotki</h3>
          <p>Uporabljamo samo nujno potrebne piškotke za avtentikacijo. Ne sledimo vam.</p>

          <h3 style={{ color: '#3B82F6' }}>Kontakt</h3>
          <p>support@smartclimb.app</p>
          <div style={{ height: 60 }} />
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Privacy;