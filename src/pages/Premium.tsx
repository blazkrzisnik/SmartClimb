import React, { useState } from 'react';
import { IonPage, IonContent, IonHeader, IonToolbar, IonModal } from '@ionic/react';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  { text: 'Ročno označevanje oprimkov', free: true },
  { text: 'Barve po težavnosti V0-V9', free: true },
  { text: 'Osnovni treningi (3)', free: true },
  { text: 'Neomejeni treningi', free: false },
  { text: 'Smart Suggest algoritem', free: false },
  { text: 'Shranjevanje poti', free: false },
  { text: 'Napredna statistika', free: false },
  { text: 'Osebni trening plan', free: false },
  { text: 'Skupnost & deljenje', free: false },
  { text: 'Prednostna podpora', free: false },
];

const REVIEWS = [
  { name: 'Miha K.', stars: 5, text: 'Smart Suggest mi je pomagal izboljšati tehniko za 30%.' },
  { name: 'Ana P.', stars: 5, text: 'Premium je vreden vsak cent. Treningi so res boljši.' },
  { name: 'Rok T.', stars: 5, text: 'Odlična app za vse plezalce!' },
];

const FAQ = [
  { q: 'Ali lahko kadarkoli prekličem?', a: 'Da, kadarkoli. Dostop ostane do konca plačanega obdobja.' },
  { q: 'Na koliko napravah?', a: 'Neomejeno naprav z istim računom.' },
  { q: 'Kdaj dobim dostop?', a: 'Takoj po plačilu.' },
  { q: 'Kako plačam?', a: 'Kreditna kartica ali PayPal.' },
];

const Premium: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [showPayment, setShowPayment] = useState(false);
  const [payMethod, setPayMethod] = useState<'card' | 'paypal'>('card');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const formatCard = (v: string) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
  const formatExpiry = (v: string) => {
    const c = v.replace(/\D/g, '').slice(0, 4);
    return c.length >= 2 ? c.slice(0, 2) + '/' + c.slice(2) : c;
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '14px 16px',
    background: 'var(--sc-card)', color: 'var(--sc-text)',
    border: '1px solid var(--sc-border)', borderRadius: 12,
    fontSize: 15, outline: 'none', boxSizing: 'border-box', marginBottom: 10,
  };

  const handlePayment = async () => {
    setError('');
    if (payMethod === 'card') {
      if (!cardName || cardNumber.replace(/\s/g, '').length < 16 || expiry.length < 5 || cvv.length < 3) {
        setError('Prosim izpolni vse podatke.'); return;
      }
    }
    setLoading(true);
    await new Promise(r => setTimeout(r, 2000));
    setLoading(false);
    setSuccess(true);
    await refreshUser();
  };

  if (user?.isPro) {
    return (
      <IonPage>
        <IonHeader className="ion-no-border">
          <IonToolbar>
            <div style={{ paddingTop: 8, paddingBottom: 8 }}>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: 'var(--sc-text)' }}>👑 Premium</h1>
            </div>
          </IonToolbar>
        </IonHeader>
        <IonContent>
          <div style={{ padding: '40px 24px', textAlign: 'center' }}>
            <div style={{
              width: 90, height: 90, borderRadius: '50%',
              background: 'linear-gradient(135deg, #F59E0B, #EF4444)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 44, margin: '0 auto 16px',
            }}>👑</div>
            <h1 style={{ color: 'var(--sc-text)', fontSize: 26, fontWeight: 900, margin: '0 0 8px' }}>
              {user.isTrainerGift ? 'Trenerjev dar aktiviran! 🎁' : 'Ti si PRO! 🎉'}
            </h1>
            <p style={{ color: 'var(--sc-text-2)', marginBottom: 28 }}>Vse premium funkcije so aktivirane</p>
            {FEATURES.map((f, i) => (
              <div key={i} className="sc-card" style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8, textAlign: 'left' }}>
                <span style={{ color: '#22C55E', fontSize: 16, flexShrink: 0 }}>✓</span>
                <span style={{ color: 'var(--sc-text-2)', fontSize: 14 }}>{f.text}</span>
              </div>
            ))}
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <div style={{ paddingTop: 8, paddingBottom: 8 }}>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: 'var(--sc-text)' }}>👑 Premium</h1>
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <div style={{ paddingBottom: 100 }}>

          <div style={{
            background: 'linear-gradient(160deg, #0f1729 0%, #0f3460 100%)',
            padding: '32px 24px 36px', textAlign: 'center',
            position: 'relative', overflow: 'hidden',
          }}>
            <div style={{ position: 'absolute', top: -50, right: -50, width: 180, height: 180, borderRadius: '50%', background: 'rgba(59,130,246,0.08)' }} />
            <div style={{ display: 'inline-block', background: 'linear-gradient(135deg, #F59E0B, #EF4444)', borderRadius: 10, padding: '3px 12px', fontSize: 11, fontWeight: 700, color: '#fff', marginBottom: 14, letterSpacing: 1 }}>
              🔥 NAJBOLJ PRILJUBLJENO
            </div>
            <h2 style={{ color: '#fff', fontSize: 28, fontWeight: 900, margin: '0 0 8px' }}>SmartClimb PRO</h2>
            <p style={{ color: '#94a3b8', fontSize: 14, margin: '0 0 22px', lineHeight: 1.6 }}>AI asistent, neomejeni treningi in skupnost</p>
            <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 18, padding: 18, border: '1px solid rgba(255,255,255,0.1)', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 4 }}>
                <span style={{ color: '#94a3b8', fontSize: 16, paddingBottom: 6 }}>€</span>
                <span style={{ color: '#fff', fontSize: 52, fontWeight: 900, lineHeight: 1 }}>4.99</span>
                <span style={{ color: '#94a3b8', fontSize: 14, paddingBottom: 6 }}>/mes</span>
              </div>
              <p style={{ color: '#475569', fontSize: 12, margin: '6px 0 0' }}>≈ cena enega kava ☕ · Prekliči kadarkoli</p>
            </div>
            <button onClick={() => setShowPayment(true)} style={{
              width: '100%', padding: 18,
              background: 'linear-gradient(135deg, #3B82F6, #1D4ED8)',
              color: '#fff', border: 'none', borderRadius: 16,
              fontSize: 17, fontWeight: 800, cursor: 'pointer',
              boxShadow: '0 8px 32px rgba(59,130,246,0.35)',
            }}>Začni PRO — €4.99/mes →</button>
            <p style={{ color: '#334155', fontSize: 12, margin: '10px 0 0' }}>🔒 Varno plačilo · Prekliči kadarkoli</p>
          </div>

          <div style={{ padding: '24px 20px 0' }}>

            <span className="sc-label">KAJ DOBIŠ</span>
            <div className="sc-card" style={{ padding: 0, overflow: 'hidden', marginBottom: 24 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 56px 56px', padding: '10px 16px', background: 'var(--sc-card-2)', borderBottom: '1px solid var(--sc-border)' }}>
                <span style={{ color: 'var(--sc-text-3)', fontSize: 11, fontWeight: 600 }}>FUNKCIJA</span>
                <span style={{ color: 'var(--sc-text-3)', fontSize: 11, textAlign: 'center' }}>BREZ.</span>
                <span style={{ color: 'var(--sc-accent)', fontSize: 11, textAlign: 'center', fontWeight: 700 }}>PRO</span>
              </div>
              {FEATURES.map((f, i) => (
                <div key={i} style={{
                  display: 'grid', gridTemplateColumns: '1fr 56px 56px',
                  padding: '12px 16px', alignItems: 'center',
                  borderBottom: i < FEATURES.length - 1 ? '1px solid var(--sc-border)' : 'none',
                }}>
                  <span style={{ color: 'var(--sc-text-2)', fontSize: 13 }}>{f.text}</span>
                  <div style={{ textAlign: 'center' }}>{f.free ? <span style={{ color: '#22C55E' }}>✓</span> : <span style={{ color: 'var(--sc-border)' }}>✕</span>}</div>
                  <div style={{ textAlign: 'center' }}><span style={{ color: '#22C55E' }}>✓</span></div>
                </div>
              ))}
            </div>

            <span className="sc-label">MNENJA</span>
            {REVIEWS.map((r, i) => (
              <div key={i} className="sc-card" style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #3B82F6, #1D4ED8)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>{r.name[0]}</div>
                  <div>
                    <p style={{ margin: 0, color: 'var(--sc-text)', fontWeight: 600, fontSize: 14 }}>{r.name}</p>
                    <p style={{ margin: 0, color: '#F59E0B', fontSize: 12 }}>{'★'.repeat(r.stars)}</p>
                  </div>
                </div>
                <p style={{ margin: 0, color: 'var(--sc-text-2)', fontSize: 13, lineHeight: 1.5, fontStyle: 'italic' }}>"{r.text}"</p>
              </div>
            ))}

            <span className="sc-label" style={{ marginTop: 20, display: 'block' }}>POGOSTA VPRAŠANJA</span>
            {FAQ.map((item, i) => (
              <div key={i} className="sc-card" style={{ padding: 0, overflow: 'hidden', marginBottom: 8 }}>
                <button onClick={() => setExpandedFaq(expandedFaq === i ? null : i)} style={{
                  width: '100%', padding: '14px 16px', background: 'transparent', border: 'none',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer',
                }}>
                  <span style={{ color: 'var(--sc-text)', fontSize: 14, fontWeight: 600, textAlign: 'left' }}>{item.q}</span>
                  <span style={{ color: 'var(--sc-accent)', fontSize: 20, marginLeft: 8, flexShrink: 0 }}>{expandedFaq === i ? '−' : '+'}</span>
                </button>
                {expandedFaq === i && (
                  <div style={{ padding: '0 16px 14px' }}>
                    <p style={{ margin: 0, color: 'var(--sc-text-2)', fontSize: 14, lineHeight: 1.6 }}>{item.a}</p>
                  </div>
                )}
              </div>
            ))}

            <div style={{ background: 'linear-gradient(135deg, #0f1729, #0f3460)', borderRadius: 20, padding: 24, textAlign: 'center', marginTop: 20, border: '1px solid rgba(59,130,246,0.25)' }}>
              <p style={{ color: '#fff', fontSize: 18, fontWeight: 800, margin: '0 0 6px' }}>Pripravljeni? 🚀</p>
              <p style={{ color: '#94a3b8', fontSize: 13, margin: '0 0 16px' }}>Pridruži se 1,000+ plezalcem</p>
              <button onClick={() => setShowPayment(true)} style={{ width: '100%', padding: 16, background: 'linear-gradient(135deg, #3B82F6, #1D4ED8)', color: '#fff', border: 'none', borderRadius: 14, fontSize: 16, fontWeight: 700, cursor: 'pointer' }}>
                Aktiviraj PRO — €4.99/mes
              </button>
            </div>
          </div>
        </div>

        <IonModal isOpen={showPayment} onDidDismiss={() => { setShowPayment(false); setSuccess(false); setError(''); }} initialBreakpoint={0.92} breakpoints={[0, 0.92]}>
          <div style={{ background: '#0D0D0D', padding: '24px 20px', height: '100%', overflowY: 'auto' }}>
            {success ? (
              <div style={{ textAlign: 'center', paddingTop: 60 }}>
                <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
                <h2 style={{ color: '#22C55E', fontSize: 26, fontWeight: 900, margin: '0 0 8px' }}>Uspešno!</h2>
                <p style={{ color: 'var(--sc-text-2)' }}>Dobrodošel v SmartClimb PRO!</p>
                <button onClick={() => { setShowPayment(false); setSuccess(false); }} style={{ marginTop: 24, padding: '14px 32px', background: '#22C55E', color: '#fff', border: 'none', borderRadius: 14, fontSize: 16, fontWeight: 700, cursor: 'pointer' }}>Super! →</button>
              </div>
            ) : (
              <>
                <div style={{ textAlign: 'center', marginBottom: 20 }}>
                  <h2 style={{ color: 'var(--sc-text)', fontSize: 20, fontWeight: 900, margin: '0 0 6px' }}>SmartClimb PRO</h2>
                  <div style={{ display: 'inline-block', background: 'rgba(59,130,246,0.15)', borderRadius: 10, padding: '5px 16px', color: '#3B82F6', fontSize: 17, fontWeight: 800 }}>€4.99 / mesec</div>
                </div>

                <span className="sc-label">NAČIN PLAČILA</span>
                <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                  {(['card', 'paypal'] as const).map(method => (
                    <button key={method} onClick={() => setPayMethod(method)} style={{
                      flex: 1, padding: 12,
                      background: payMethod === method ? 'rgba(59,130,246,0.15)' : 'var(--sc-card)',
                      border: `2px solid ${payMethod === method ? '#3B82F6' : 'var(--sc-border)'}`,
                      borderRadius: 12, cursor: 'pointer',
                      color: payMethod === method ? '#3B82F6' : 'var(--sc-text-2)',
                      fontSize: 14, fontWeight: 700,
                    }}>
                      {method === 'card' ? '💳 Kartica' : '🅿️ PayPal'}
                    </button>
                  ))}
                </div>

                {payMethod === 'card' ? (
                  <>
                    <span className="sc-label">PODATKI KARTICE</span>
                    <input placeholder="Ime na kartici" value={cardName} onChange={e => setCardName(e.target.value)} style={inputStyle} />
                    <input placeholder="1234 5678 9012 3456" value={cardNumber} onChange={e => setCardNumber(formatCard(e.target.value))} maxLength={19} style={inputStyle} />
                    <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                      <input placeholder="MM/LL" value={expiry} onChange={e => setExpiry(formatExpiry(e.target.value))} maxLength={5} style={{ ...inputStyle, marginBottom: 0 }} />
                      <input placeholder="CVV" value={cvv} onChange={e => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))} type="password" maxLength={3} style={{ ...inputStyle, marginBottom: 0 }} />
                    </div>
                  </>
                ) : (
                  <div style={{ background: 'var(--sc-card)', borderRadius: 14, padding: 20, textAlign: 'center', marginBottom: 16, border: '1px solid var(--sc-border)' }}>
                    <p style={{ margin: '0 0 8px', color: 'var(--sc-text)', fontSize: 16, fontWeight: 600 }}>🅿️ PayPal</p>
                    <p style={{ margin: 0, color: 'var(--sc-text-2)', fontSize: 13, lineHeight: 1.6 }}>Klikni "Plačaj" in boš preusmerjen na PayPal za varno plačilo.</p>
                  </div>
                )}

                {error && <p style={{ color: '#EF4444', fontSize: 13, textAlign: 'center', marginBottom: 10 }}>{error}</p>}

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(34,197,94,0.1)', borderRadius: 10, padding: '10px 14px', marginBottom: 16, border: '1px solid rgba(34,197,94,0.2)' }}>
                  <span style={{ fontSize: 16 }}>🔒</span>
                  <p style={{ margin: 0, color: '#22C55E', fontSize: 12 }}>256-bit SSL enkripcija · Vaši podatki so varni</p>
                </div>

                <button onClick={handlePayment} disabled={loading} style={{
                  width: '100%', padding: 18,
                  background: loading ? '#1e3a5f' : 'linear-gradient(135deg, #3B82F6, #1D4ED8)',
                  color: '#fff', border: 'none', borderRadius: 14,
                  fontSize: 17, fontWeight: 800, cursor: loading ? 'not-allowed' : 'pointer', marginBottom: 10,
                }}>
                  {loading ? '⏳ Procesiranje...' : payMethod === 'paypal' ? '🅿️ Nadaljuj s PayPal' : '💳 Plačaj €4.99/mes'}
                </button>

                <button onClick={() => setShowPayment(false)} style={{ width: '100%', padding: 14, background: 'transparent', color: 'var(--sc-text-3)', border: '1px solid var(--sc-border)', borderRadius: 14, fontSize: 15, cursor: 'pointer' }}>Prekliči</button>
                <p style={{ color: '#334155', fontSize: 11, textAlign: 'center', marginTop: 12, lineHeight: 1.6 }}>S plačilom se strinjaš s pogoji. Naročnino prekličeš kadarkoli.</p>
              </>
            )}
          </div>
        </IonModal>
      </IonContent>
    </IonPage>
  );
};

export default Premium;