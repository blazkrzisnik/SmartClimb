import React, { useState } from 'react';
import { IonPage } from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { supabase } from '../supabaseClient';

const passwordRules = [
  { test: (p: string) => p.length >= 8,          label: 'Vsaj 8 znakov' },
  { test: (p: string) => /[A-Z]/.test(p),         label: 'Vsaj ena VELIKA črka' },
  { test: (p: string) => /[a-z]/.test(p),         label: 'Vsaj ena mala črka' },
  { test: (p: string) => /[0-9]/.test(p),         label: 'Vsaj ena številka' },
  { test: (p: string) => /[^A-Za-z0-9]/.test(p), label: 'Vsaj en poseben znak (!@#$...)' },
];

const strengthColors = ['#EF4444', '#EF4444', '#F59E0B', '#F59E0B', '#22C55E', '#22C55E'];
const strengthLabels = ['Zelo šibko', 'Šibko', 'Srednje', 'Dobro', 'Močno', 'Odlično'];

const ResetPassword: React.FC = () => {
  const history = useHistory();
  const [password, setPassword]     = useState('');
  const [confirm, setConfirm]       = useState('');
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');
  const [success, setSuccess]       = useState(false);
  const [showPass, setShowPass]     = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const strength  = passwordRules.filter(r => r.test(password)).length;
  const isValid   = strength === 5;
  const matches   = password === confirm && confirm.length > 0;

  const handleReset = async () => {
    setError('');
    if (!isValid) {
      setError('Geslo ne ustreza vsem zahtevam.');
      return;
    }
    if (!matches) {
      setError('Gesli se ne ujemata.');
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setError(error.message);
      } else {
        setSuccess(true);
        setTimeout(() => history.replace('/tab1'), 2500);
      }
    } catch (e: any) {
      setError(e?.message || 'Napaka. Poskusi znova.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <div style={{
        minHeight: '100vh',
        background: '#0D0D0D',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 28px',
        boxSizing: 'border-box',
        overflowY: 'auto',
      }}>

        {/* Logo */}
        <div style={{
          width: 70, height: 70, borderRadius: '50%',
          background: 'linear-gradient(135deg, #1D4ED8, #3B82F6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 20, fontSize: 30,
        }}>
          🔑
        </div>

        <h1 style={{ color: '#fff', fontSize: 26, fontWeight: 900, margin: '0 0 8px', textAlign: 'center' }}>
          Novo geslo
        </h1>
        <p style={{ color: '#666', fontSize: 14, margin: '0 0 28px', textAlign: 'center' }}>
          Nastavi novo varno geslo za tvoj račun.
        </p>

        {/* Uspeh */}
        {success ? (
          <div style={{
            width: '100%',
            background: 'rgba(34,197,94,0.1)',
            border: '1px solid rgba(34,197,94,0.3)',
            borderRadius: 14, padding: '24px',
            textAlign: 'center',
          }}>
            <p style={{ fontSize: 48, margin: '0 0 12px' }}>✅</p>
            <p style={{ color: '#22C55E', fontSize: 18, fontWeight: 700, margin: '0 0 8px' }}>
              Geslo uspešno spremenjeno!
            </p>
            <p style={{ color: '#666', fontSize: 14, margin: 0 }}>
              Preusmerjamo te v aplikacijo...
            </p>
          </div>
        ) : (
          <>
            {/* Novo geslo input */}
            <div style={{ width: '100%', position: 'relative', marginBottom: 8 }}>
              <input
                type={showPass ? 'text' : 'password'}
                placeholder="Novo geslo"
                value={password}
                onChange={e => setPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '15px 48px 15px 16px',
                  background: '#1A1A1A', color: '#fff',
                  border: `1px solid ${password.length > 0 ? strengthColors[strength] : '#2A2A2A'}`,
                  borderRadius: 14, fontSize: 15,
                  outline: 'none', boxSizing: 'border-box',
                }}
              />
              <span
                onClick={() => setShowPass(!showPass)}
                style={{
                  position: 'absolute', right: 16, top: '50%',
                  transform: 'translateY(-50%)',
                  cursor: 'pointer', fontSize: 18, color: '#555',
                }}
              >
                {showPass ? '🙈' : '👁️'}
              </span>
            </div>

            {/* Strength bar */}
            {password.length > 0 && (
              <div style={{ width: '100%', marginBottom: 14 }}>
                <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                  {[1,2,3,4,5].map(i => (
                    <div key={i} style={{
                      flex: 1, height: 4, borderRadius: 2,
                      background: i <= strength ? strengthColors[strength] : '#2A2A2A',
                      transition: 'background 0.3s',
                    }} />
                  ))}
                </div>
                <p style={{ margin: '0 0 8px', fontSize: 12, color: strengthColors[strength], fontWeight: 600 }}>
                  {strengthLabels[strength]}
                </p>
                <div style={{
                  background: '#1A1A1A', borderRadius: 10,
                  padding: '10px 14px', border: '1px solid #2A2A2A',
                }}>
                  {passwordRules.map((rule, i) => (
                    <p key={i} style={{
                      margin: '3px 0', fontSize: 12,
                      color: rule.test(password) ? '#22C55E' : '#555',
                      transition: 'color 0.2s',
                    }}>
                      {rule.test(password) ? '✅' : '○'} {rule.label}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {/* Potrdi geslo */}
            <div style={{ width: '100%', position: 'relative', marginBottom: 8 }}>
              <input
                type={showConfirm ? 'text' : 'password'}
                placeholder="Ponovi novo geslo"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleReset(); }}
                style={{
                  width: '100%',
                  padding: '15px 48px 15px 16px',
                  background: '#1A1A1A', color: '#fff',
                  border: `1px solid ${
                    confirm.length > 0
                      ? matches ? '#22C55E' : '#EF4444'
                      : '#2A2A2A'
                  }`,
                  borderRadius: 14, fontSize: 15,
                  outline: 'none', boxSizing: 'border-box',
                }}
              />
              <span
                onClick={() => setShowConfirm(!showConfirm)}
                style={{
                  position: 'absolute', right: 16, top: '50%',
                  transform: 'translateY(-50%)',
                  cursor: 'pointer', fontSize: 18, color: '#555',
                }}
              >
                {showConfirm ? '🙈' : '👁️'}
              </span>
            </div>

            {/* Ujemanje */}
            {confirm.length > 0 && (
              <p style={{
                color: matches ? '#22C55E' : '#EF4444',
                fontSize: 13, marginBottom: 16,
                alignSelf: 'flex-start',
              }}>
                {matches ? '✅ Gesli se ujemata' : '❌ Gesli se ne ujemata'}
              </p>
            )}

            {/* Napaka */}
            {error && (
              <div style={{
                width: '100%', padding: '12px 16px',
                background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.3)',
                borderRadius: 10, marginBottom: 14,
              }}>
                <p style={{ color: '#EF4444', fontSize: 13, margin: 0, textAlign: 'center' }}>
                  ⚠️ {error}
                </p>
              </div>
            )}

            {/* Gumb */}
            <button
              onClick={handleReset}
              disabled={loading || !isValid || !matches}
              style={{
                width: '100%', padding: '15px',
                background: isValid && matches ? '#3B82F6' : '#2A2A2A',
                color: isValid && matches ? '#fff' : '#555',
                border: 'none', borderRadius: 14,
                fontSize: 15, fontWeight: 700,
                cursor: isValid && matches ? 'pointer' : 'not-allowed',
                marginBottom: 14, transition: 'all 0.2s',
              }}
            >
              {loading ? '⏳ Shranjujem...' : 'Nastavi novo geslo'}
            </button>

            {/* Nazaj */}
            <p
              onClick={() => history.replace('/login')}
              style={{
                color: '#3B82F6', fontSize: 14,
                cursor: 'pointer', textAlign: 'center',
              }}
            >
              ← Nazaj na prijavo
            </p>
          </>
        )}
      </div>
    </IonPage>
  );
};

export default ResetPassword;