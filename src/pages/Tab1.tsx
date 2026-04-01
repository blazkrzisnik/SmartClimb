import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonButton,
  IonIcon,
} from '@ionic/react';
import { barbellOutline, checkmarkCircleOutline, flameOutline } from 'ionicons/icons';
import './Tab1.css';

const Tab1: React.FC = () => {
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="dark">
          <IonTitle>🧗 SmartClimb</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="home-content" fullscreen>

        {/* Pozdrav */}
        <div className="home-hero">
          <h1 className="hero-title">Dobrodošel, Plezalec 🏔️</h1>
          <p className="hero-sub">Pripravljeni na današnji trening?</p>
        </div>

        {/* Dnevni predlog */}
        <IonCard className="daily-card">
          <IonCardHeader>
            <IonCardTitle>
              <IonIcon icon={flameOutline} /> Današnji trening
            </IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p>💪 Hangboard – 4 serije</p>
            <p>🔥 Core – 3 serije</p>
            <p>🧗 Pullup – 5 serij</p>
            <IonButton expand="block" color="warning" routerLink="/tab3">
              Začni trening →
            </IonButton>
          </IonCardContent>
        </IonCard>

        {/* Hiter dostop */}
        <div className="quick-grid">
          <IonCard className="quick-card" routerLink="/tab2">
            <IonCardContent className="quick-card-inner">
              <IonIcon icon={barbellOutline} size="large" />
              <p>Vaje</p>
            </IonCardContent>
          </IonCard>

          <IonCard className="quick-card" routerLink="/tab3">
            <IonCardContent className="quick-card-inner">
              <IonIcon icon={checkmarkCircleOutline} size="large" />
              <p>Treningi</p>
            </IonCardContent>
          </IonCard>
        </div>

      </IonContent>
    </IonPage>
  );
};

export default Tab1;