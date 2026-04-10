import React, { useState } from 'react';
import { IonPage } from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { supabase } from '../supabaseClient';

const passwordRules = [
  { test: (p: string) => p.length >= 8,            label: 'Vsaj 8 znakov' },
  { test: (p: string) => /[A-Z]/.test(p),           label: 'Vsaj ena VELIKA črka' },
  { test: (p: string) => /[a-z]/.test(p),           label: 'Vsaj ena mala črka' },
  { test: (p: string) => /[0-9]/.test(p),           label: 'Vsaj ena številka' },
  { test: (p: string) => /[^A-Za-z0-9]/.test(p),   label: 'Vsaj en poseben znak (!@#$...)' },
];

const getStrength = (p: string) => passwordRules.filter(r => r.test(p)).length;

const strengthColors = ['#EF4444', '#EF4444', '#F59E0B', '#F59E0B', '#22C55E', '#22C55E'];
const strengthLabels = ['Zelo šibko', 'Šibko', 'Srednje', 'Dobro', 'Močno', 'Odlično ✅'];

const EXAMPLE_PASSWORD = 'Primer: Plezanje1!';

const Login: React.FC = () => {
  const history = useHistory();
  const [email, setEmail]           = useState('');
  const [password, setPassword]     = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');
  const [message, setMessage]       = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const strength      = getStrength(password);
  const strengthColor = strengthColors[strength];
  const strengthLabel = strengthLabels[strength];

  const isPasswordValid = strength === 5;

  const handleEmail = async () => {
    setError('');
    setMessage('');

    if (!email || !password) {
      setError('Vpiši email in geslo.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Neveljaven email naslov.');
      return;
    }
    if (isRegister && !isPasswordValid) {
      setError('Geslo ne ustreza vsem varnostnim zahtevam.');
      return;
    }

    setLoading(true);

    try {
      if (isRegister) {
        console.log('[SmartClimb] Registracija:', email);
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) {
          if (error.message.includes('already registered')) {
            setError('Ta email je že registriran. Prijavi se.');
          } else {
            setError(error.message);
          }
        } else if (data.user) {
          console.log('[SmartClimb] Registracija uspešna, ustvarjam profil...');
          // Ustvari prazen profil
          await supabase.from('profiles').upsert({
            id: data.user.id,
            first_name: '',
            last_name: '',
            updated_at: new Date().toISOString(),
          });
          if (data.session) {
            // Email potrditev je izklopljena → takoj v app
            history.replace('/onboarding');
          } else {
            setMessage('Preveri email za potrditev! 📧');
          }
        }
      } else {
        console.log('[SmartClimb] Prijava:', email);
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          if (error.message.includes('Invalid login')) {
            setError('Napačen email ali geslo.');
          } else if (error.message.includes('Email not confirmed')) {
            setError('Potrdi email naslov. Preveri inbox.');
          } else {
            setError(error.message);
          }
        } else if (data?.session) {
          console.log('[SmartClimb] Prijava uspešna!');
          history.replace('/tab1');
          return;
        }
      }
    } catch (e: any) {
      console.error('[SmartClimb] Napaka:', e);
      setError('Napaka: ' + (e?.message || 'Poskusi znova.'));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    setError('');
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin + '/tab1' },
      });
      if (error) { setError(error.message); setLoading(false); }
    } catch (e: any) {
      setError('Google prijava ni uspela.');
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError(''); setMessage('');
    if (!email) { setError('Najprej vpiši email naslov.'); return; }
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + '/login',
      });
      if (error) setError(error.message);
      else setMessage('Email za reset gesla poslan! 📧');
    } catch (e: any) {
      setError('Napaka pri pošiljanju.');
    }
  };

  return (
    <IonPage>
      <div style={{
        minHeight: '100vh',
        background: '#0D0D0D',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '40px 28px', boxSizing: 'border-box',
        overflowY: 'auto',
      }}>

        {/* Logo */}
        <div style={{
          width: 70, height: 70, borderRadius: '50%',
          background: 'linear-gradient(135deg, #1D4ED8, #3B82F6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 16,
        }}>
          <span style={{ fontSize: 30 }}>🧗</span>
        </div>

        <h1 style={{ color: '#fff', fontSize: 30, fontWeight: 900, margin: '0 0 4px 0' }}>
          Smart<span style={{ color: '#3B82F6' }}>Climb</span>
        </h1>
        <p style={{ color: '#555', fontSize: 14, margin: '0 0 32px 0' }}>
          {isRegister ? 'Ustvari račun' : 'Dobrodošel nazaj 👋'}
        </p>

        {/* Google */}
        <button onClick={handleGoogle} disabled={loading} style={{
          width: '100%', padding: '15px', background: '#fff', color: '#111',
          border: 'none', borderRadius: 14, fontSize: 15, fontWeight: 700,
          cursor: loading ? 'not-allowed' : 'pointer', marginBottom: 16,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          opacity: loading ? 0.6 : 1,
        }}>
          <svg width="20" height="20" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.35-8.16 2.35-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
          </svg>
          Nadaljuj z Google
        </button>

        {/* Ločilo */}
        <div style={{ display: 'flex', alignItems: 'center', width: '100%', margin: '0 0 16px' }}>
          <div style={{ flex: 1, height: 1, background: '#2A2A2A' }} />
          <span style={{ color: '#444', fontSize: 12, margin: '0 12px' }}>ali</span>
          <div style={{ flex: 1, height: 1, background: '#2A2A2A' }} />
        </div>

        {/* Email */}
        <input
          type="email"
          placeholder="Email naslov"
          value={email}
          onChange={e => setEmail(e.target.value)}
          style={{
            width: '100%', padding: '15px 16px', marginBottom: 10,
            background: '#1A1A1A', color: '#fff',
            border: '1px solid #2A2A2A', borderRadius: 14,
            fontSize: 15, outline: 'none', boxSizing: 'border-box',
          }}
        />

        {/* Geslo */}
        <div style={{ width: '100%', position: 'relative', marginBottom: 8 }}>
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder={isRegister ? EXAMPLE_PASSWORD : 'Geslo'}
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleEmail(); }}
            style={{
              width: '100%', padding: '15px 48px 15px 16px',
              background: '#1A1A1A', color: '#fff',
              border: `1px solid ${isRegister && password.length > 0 ? strengthColor : '#2A2A2A'}`,
              borderRadius: 14, fontSize: 15, outline: 'none', boxSizing: 'border-box',
            }}
          />
          <span
            onClick={() => setShowPassword(!showPassword)}
            style={{
              position: 'absolute', right: 16, top: '50%',
              transform: 'translateY(-50%)',
              cursor: 'pointer', fontSize: 18, color: '#555',
            }}
          >
            {showPassword ? '🙈' : '👁️'}
          </span>
        </div>

        {/* Password strength — pokaže se takoj ko začneš tipkati */}
        {isRegister && (
          <div style={{ width: '100%', marginBottom: 14 }}>

            {/* Strength bar */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
              {[1,2,3,4,5].map(i => (
                <div key={i} style={{
                  flex: 1, height: 4, borderRadius: 2,
                  background: password.length === 0 ? '#2A2A2A' : i <= strength ? strengthColor : '#2A2A2A',
                  transition: 'background 0.3s',
                }} />
              ))}
            </div>

            {/* Label */}
            {password.length > 0 && (
              <p style={{ margin: '0 0 8px 0', fontSize: 12, color: strengthColor, fontWeight: 600 }}>
                {strengthLabel}
              </p>
            )}

            {/* Pravila — vedno vidna pri registraciji */}
            <div style={{
              background: '#1A1A1A', borderRadius: 10,
              padding: '10px 14px', border: '1px solid #2A2A2A',
            }}>
              <p style={{ margin: '0 0 6px 0', fontSize: 11, color: '#666', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                Zahteve za geslo:
              </p>
              {passwordRules.map((rule, i) => (
                <p key={i} style={{
                  margin: '4px 0', fontSize: 13,
                  color: password.length === 0 ? '#555' : rule.test(password) ? '#22C55E' : '#666',
                  transition: 'color 0.2s',
                }}>
                  {password.length === 0 ? '○' : rule.test(password) ? '✅' : '○'} {rule.label}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Napaka */}
        {error && (
          <div style={{
            width: '100%', padding: '12px 16px',
            background: 'rgba(239,68,68,0.1)',
            border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: 10, marginBottom: 12,
          }}>
            <p style={{ color: '#EF4444', fontSize: 13, margin: 0, textAlign: 'center' }}>⚠️ {error}</p>
          </div>
        )}

        {/* Uspeh */}
        {message && (
          <div style={{
            width: '100%', padding: '12px 16px',
            background: 'rgba(34,197,94,0.1)',
            border: '1px solid rgba(34,197,94,0.3)',
            borderRadius: 10, marginBottom: 12,
          }}>
            <p style={{ color: '#22C55E', fontSize: 13, margin: 0, textAlign: 'center' }}>{message}</p>
          </div>
        )}

        {/* Gumb */}
        <button
          onClick={handleEmail}
          disabled={loading || (isRegister && !isPasswordValid && password.length > 0)}
          style={{
            width: '100%', padding: '15px',
            background: isRegister && password.length > 0 && !isPasswordValid ? '#2A2A2A' : '#3B82F6',
            color: isRegister && password.length > 0 && !isPasswordValid ? '#555' : '#fff',
            border: 'none', borderRadius: 14,
            fontSize: 15, fontWeight: 700,
            cursor: loading ? 'not-allowed' : 'pointer',
            marginBottom: 14, transition: 'all 0.3s',
          }}
        >
          {loading ? '⏳ Trenutek...' : isRegister ? 'Ustvari račun' : 'Prijava'}
        </button>

        {/* Pozabljeno geslo */}
        {!isRegister && (
          <p onClick={handleForgotPassword} style={{
            color: '#3B82F6', fontSize: 13,
            cursor: 'pointer', marginBottom: 12, textAlign: 'center',
          }}>
            Pozabljeno geslo?
          </p>
        )}

        {/* Switch */}
        <p style={{ color: '#555', fontSize: 14, textAlign: 'center', margin: 0 }}>
          {isRegister ? 'Že imaš račun? ' : 'Nimaš računa? '}
          <span
            onClick={() => { setIsRegister(!isRegister); setError(''); setMessage(''); setPassword(''); }}
            style={{ color: '#3B82F6', fontWeight: 600, cursor: 'pointer' }}
          >
            {isRegister ? 'Prijava' : 'Registracija'}
          </span>
        </p>

        {/* Terms */}
        {isRegister && (
          <p style={{ color: '#444', fontSize: 11, textAlign: 'center', marginTop: 16, lineHeight: 1.6 }}>
            Z registracijo sprejemaš naše{' '}
            <span onClick={() => history.push('/terms')} style={{ color: '#3B82F6', cursor: 'pointer' }}>
              Pogoje uporabe
            </span>
            {' '}in{' '}
            <span onClick={() => history.push('/privacy')} style={{ color: '#3B82F6', cursor: 'pointer' }}>
              Politiko zasebnosti
            </span>
          </p>
        )}

      </div>
    </IonPage>
  );
};

export default Login;