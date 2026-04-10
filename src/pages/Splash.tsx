import React, { useEffect, useRef } from 'react';
import { IonPage } from '@ionic/react';
import { useHistory } from 'react-router-dom';

const Splash: React.FC = () => {
  const history = useHistory();
  const logoRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    // Animacija
    setTimeout(() => {
      if (logoRef.current) {
        logoRef.current.style.opacity = '1';
        logoRef.current.style.transform = 'scale(1)';
      }
    }, 100);
    setTimeout(() => {
      if (textRef.current) {
        textRef.current.style.opacity = '1';
        textRef.current.style.transform = 'translateX(0)';
      }
    }, 400);
    setTimeout(() => {
      if (subRef.current) {
        subRef.current.style.opacity = '1';
      }
    }, 700);

    // Po 2.5 sekundah gre na login
    const timer = setTimeout(() => {
      history.replace('/login');
    }, 2500);

    return () => clearTimeout(timer);
  }, [history]);

  return (
    <IonPage>
      <div style={{
        background: '#0D0D0D',
        width: '100vw',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'fixed',
        top: 0, left: 0,
        zIndex: 9999,
      }}>

        {/* Logo */}
        <div
          ref={logoRef}
          style={{
            width: 90, height: 90,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #1D4ED8, #3B82F6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: 24,
            opacity: 0,
            transform: 'scale(0.3)',
            transition: 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          <span style={{ fontSize: 40 }}>🧗</span>
        </div>

        {/* Naziv */}
        <h1
          ref={textRef}
          style={{
            fontSize: 42,
            fontWeight: 900,
            color: '#FFFFFF',
            margin: 0,
            letterSpacing: -1,
            opacity: 0,
            transform: 'translateX(-60px)',
            transition: 'all 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
          }}
        >
          Smart<span style={{ color: '#3B82F6' }}>Climb</span>
        </h1>

        {/* Podnaslov */}
        <p
          ref={subRef}
          style={{
            color: '#555',
            fontSize: 15,
            marginTop: 10,
            opacity: 0,
            transition: 'opacity 0.8s ease',
          }}
        >
          Train smarter. Climb stronger.
        </p>

        {/* Pike spodaj */}
        <div style={{
          position: 'fixed',
          bottom: 60,
          display: 'flex',
          gap: 8,
        }}>
          {[1, 0.5, 0.25].map((op, i) => (
            <div key={i} style={{
              width: 8, height: 8,
              borderRadius: '50%',
              background: '#3B82F6',
              opacity: op,
            }} />
          ))}
        </div>

      </div>
    </IonPage>
  );
};

export default Splash;