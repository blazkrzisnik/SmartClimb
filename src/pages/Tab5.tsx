import React, { useState, useEffect } from 'react';
import {
  IonPage, IonContent, IonHeader, IonToolbar, IonTitle,
  IonToggle, IonAlert, IonToast, IonActionSheet
} from '@ionic/react';
import { supabase } from '../supabaseClient';
import { useHistory } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

const Tab5: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const history = useHistory();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [isPremium, setIsPremium] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [showLogoutAlert, setShowLogoutAlert] = useState(false);
  const [showResetAlert, setShowResetAlert] = useState(false);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [showPhotoSheet, setShowPhotoSheet] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        history.replace('/login');
        return;
      }
      setEmail(user.email || '');
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      if (data) {
        setFirstName(data.first_name || '');
        setLastName(data.last_name || '');
        setAvatarUrl(data.avatar_url || '');
        setIsPremium(data.is_premium || false);
        setNotifications(data.notifications || false);
      }
    } catch (e) {
      console.error('[Tab5] loadProfile napaka:', e);
    }
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { error } = await supabase.from('profiles').upsert({
        id: user.id,
        first_name: firstName,
        last_name: lastName,
        avatar_url: avatarUrl,
        notifications: notifications,
        updated_at: new Date().toISOString(),
      });
      if (error) {
        console.error('[Tab5] saveProfile napaka:', error);
        setToastMsg('Napaka pri shranjevanju!');
      } else {
        setToastMsg('Profil shranjen! ✅');
      }
    } catch (e) {
      setToastMsg('Napaka pri shranjevanju!');
    } finally {
      setSaving(false);
      setShowToast(true);
    }
  };

  const takePhoto = async (source: CameraSource) => {
    try {
      const photo = await Camera.getPhoto({
        quality: 80,
        allowEditing: true,
        resultType: CameraResultType.DataUrl,
        source: source,
      });
      if (photo.dataUrl) {
        setAvatarUrl(photo.dataUrl);
        setToastMsg('Slika izbrana! Ne pozabi shraniti profila. 💾');
        setShowToast(true);
      }
    } catch (e) {
      console.error('[Tab5] takePhoto napaka:', e);
      setToastMsg('Napaka pri izbiri slike.');
      setShowToast(true);
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      history.replace('/login');
    } catch (e) {
      console.error('[Tab5] logout napaka:', e);
    }
  };

  const handleResetPassword = async () => {
    if (!email) return;
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + '/login',
      });
      if (error) {
        setToastMsg('Napaka: ' + error.message);
      } else {
        setToastMsg('Email za reset gesla poslan! 📧');
      }
    } catch (e) {
      setToastMsg('Napaka pri pošiljanju emaila.');
    }
    setShowToast(true);
  };

  const handleDeleteAccount = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Izbriši profil
      await supabase.from('profiles').delete().eq('id', user.id);

      // Izbriši userja iz auth.users — samodejno prek funkcije
      const { error } = await supabase.rpc('delete_user');
      if (error) {
        console.error('[Tab5] deleteUser napaka:', error);
        setToastMsg('Napaka pri brisanju računa.');
        setShowToast(true);
        return;
      }

      // Odjavi
      await supabase.auth.signOut();
      history.replace('/login');

    } catch (e) {
      console.error('[Tab5] deleteAccount napaka:', e);
      setToastMsg('Napaka pri brisanju računa.');
      setShowToast(true);
    }
  };

  const initials = (firstName.charAt(0) || email.charAt(0) || 'S').toUpperCase();

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonTitle style={{ color: 'var(--sc-text)', fontWeight: 800 }}>
            👤 Profil
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <div className="sc-page" style={{ paddingTop: 24 }}>

          {/* ── AVATAR ── */}
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div
              onClick={() => setShowPhotoSheet(true)}
              style={{
                width: 90, height: 90, borderRadius: '50%',
                background: avatarUrl ? 'transparent' : 'linear-gradient(135deg, #1D4ED8, #3B82F6)',
                margin: '0 auto 12px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 36, fontWeight: 800, color: '#fff',
                cursor: 'pointer', position: 'relative',
                overflow: 'hidden',
                border: '3px solid var(--sc-accent)',
              }}
            >
              {avatarUrl
                ? <img src={avatarUrl} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : initials
              }
              <div style={{
                position: 'absolute', bottom: 0, left: 0, right: 0,
                background: 'rgba(0,0,0,0.5)', padding: '4px 0',
                fontSize: 11, color: '#fff', textAlign: 'center',
              }}>
                Uredi
              </div>
            </div>
            {isPremium && (
              <span style={{
                background: 'linear-gradient(135deg, #F59E0B, #EF4444)',
                color: '#fff', padding: '4px 14px',
                borderRadius: 20, fontSize: 12, fontWeight: 700,
              }}>
                ⭐ PREMIUM
              </span>
            )}
          </div>

          {/* ── IME IN PRIIMEK ── */}
          <p className="sc-label" style={{ marginBottom: 8 }}>Osebni podatki</p>
          <div className="sc-card" style={{ padding: 16 }}>
            <input
              value={firstName}
              onChange={e => setFirstName(e.target.value)}
              placeholder="Ime"
              style={{
                width: '100%', padding: '12px 14px',
                background: 'var(--sc-card-2)', color: 'var(--sc-text)',
                border: '1px solid var(--sc-border)', borderRadius: 10,
                fontSize: 15, marginBottom: 10, boxSizing: 'border-box', outline: 'none',
              }}
            />
            <input
              value={lastName}
              onChange={e => setLastName(e.target.value)}
              placeholder="Priimek"
              style={{
                width: '100%', padding: '12px 14px',
                background: 'var(--sc-card-2)', color: 'var(--sc-text)',
                border: '1px solid var(--sc-border)', borderRadius: 10,
                fontSize: 15, marginBottom: 10, boxSizing: 'border-box', outline: 'none',
              }}
            />
            <input
              value={email}
              disabled
              placeholder="Email"
              style={{
                width: '100%', padding: '12px 14px',
                background: 'var(--sc-card-2)', color: 'var(--sc-text-3)',
                border: '1px solid var(--sc-border)', borderRadius: 10,
                fontSize: 15, boxSizing: 'border-box', outline: 'none',
              }}
            />
            <button
              onClick={saveProfile}
              disabled={saving}
              style={{
                width: '100%', marginTop: 12, padding: '13px',
                background: 'var(--sc-accent)', color: '#fff',
                border: 'none', borderRadius: 12,
                fontSize: 15, fontWeight: 700, cursor: 'pointer',
                opacity: saving ? 0.7 : 1,
              }}
            >
              {saving ? 'Shranjujem...' : 'Shrani profil'}
            </button>
          </div>

          {/* ── NASTAVITVE ── */}
          <p className="sc-label" style={{ marginBottom: 8 }}>Nastavitve</p>
          <div className="sc-card" style={{ padding: '0 16px' }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', padding: '14px 0',
              borderBottom: '1px solid var(--sc-border)',
            }}>
              <p style={{ margin: 0, color: 'var(--sc-text)', fontSize: 15, fontWeight: 600 }}>
                {theme === 'dark' ? '🌙 Temni način' : '☀️ Svetli način'}
              </p>
              <IonToggle checked={theme === 'light'} onIonChange={toggleTheme} color="primary" />
            </div>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', padding: '14px 0',
            }}>
              <div>
                <p style={{ margin: 0, color: 'var(--sc-text)', fontSize: 15, fontWeight: 600 }}>
                  🔔 Obvestila
                </p>
                <p style={{ margin: 0, color: 'var(--sc-text-3)', fontSize: 12 }}>
                  Dnevni opomniki za trening
                </p>
              </div>
              <IonToggle
                checked={notifications}
                onIonChange={e => setNotifications(e.detail.checked)}
                color="primary"
              />
            </div>
          </div>

          {/* ── PREMIUM ── */}
          <p className="sc-label" style={{ marginBottom: 8 }}>Premium</p>
          <div className="sc-card" style={{
            background: 'linear-gradient(135deg, #1a1a2e, #16213e)',
            border: '1px solid #3B82F6',
          }}>
            <p style={{ margin: '0 0 4px 0', fontSize: 17, fontWeight: 800, color: '#fff' }}>
              ⭐ SmartClimb Premium
            </p>
            <p style={{ margin: '0 0 14px 0', fontSize: 13, color: '#A0A0A0' }}>
              AI treningi · Napredna analitika · Personalizacija
            </p>
            {isPremium ? (
              <div style={{ background: 'rgba(34,197,94,0.15)', borderRadius: 10, padding: '10px 14px' }}>
                <p style={{ margin: 0, color: '#22C55E', fontWeight: 700 }}>✅ Premium aktiven</p>
              </div>
            ) : (
              <a
                href="https://buymeacoffee.com"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'block', width: '100%', padding: '13px',
                  background: 'linear-gradient(135deg, #F59E0B, #EF4444)',
                  color: '#fff', border: 'none', borderRadius: 12,
                  fontSize: 15, fontWeight: 700, textAlign: 'center',
                  textDecoration: 'none', boxSizing: 'border-box',
                }}
              >
                ☕ Podpri nas — Buy Me a Coffee
              </a>
            )}
          </div>

          {/* ── RAČUN ── */}
          <p className="sc-label" style={{ marginBottom: 8 }}>Račun</p>
          <div className="sc-card" style={{ padding: '0 16px' }}>

            <button
              onClick={() => setShowResetAlert(true)}
              style={{
                width: '100%', padding: '14px 0',
                background: 'transparent', color: 'var(--sc-accent)',
                border: 'none', borderBottom: '1px solid var(--sc-border)',
                fontSize: 15, fontWeight: 600, textAlign: 'left', cursor: 'pointer',
              }}
            >
              🔑 Ponastavi geslo
            </button>

            <button
              onClick={() => history.push('/terms')}
              style={{
                width: '100%', padding: '14px 0',
                background: 'transparent', color: 'var(--sc-text-2)',
                border: 'none', borderBottom: '1px solid var(--sc-border)',
                fontSize: 15, textAlign: 'left', cursor: 'pointer',
              }}
            >
              📄 Pogoji uporabe
            </button>

            <button
              onClick={() => history.push('/privacy')}
              style={{
                width: '100%', padding: '14px 0',
                background: 'transparent', color: 'var(--sc-text-2)',
                border: 'none', borderBottom: '1px solid var(--sc-border)',
                fontSize: 15, textAlign: 'left', cursor: 'pointer',
              }}
            >
              🔒 Politika zasebnosti
            </button>

            <button
              onClick={() => setShowLogoutAlert(true)}
              style={{
                width: '100%', padding: '14px 0',
                background: 'transparent', color: '#EF4444',
                border: 'none', borderBottom: '1px solid var(--sc-border)',
                fontSize: 15, fontWeight: 600, textAlign: 'left', cursor: 'pointer',
              }}
            >
              🚪 Odjava
            </button>

            <button
              onClick={() => setShowDeleteAlert(true)}
              style={{
                width: '100%', padding: '14px 0',
                background: 'transparent', color: '#EF4444',
                border: 'none', fontSize: 15, fontWeight: 600,
                textAlign: 'left', cursor: 'pointer', opacity: 0.7,
              }}
            >
              🗑️ Izbriši račun
            </button>

          </div>

          <div style={{ height: 20 }} />

        </div>

        {/* ── ALERTS ── */}
        <IonAlert
          isOpen={showLogoutAlert}
          onDidDismiss={() => setShowLogoutAlert(false)}
          header="Odjava"
          message="Si prepričan da se želiš odjaviti?"
          buttons={[
            { text: 'Prekliči', role: 'cancel' },
            { text: 'Odjava', role: 'destructive', handler: handleLogout }
          ]}
        />

        <IonAlert
          isOpen={showResetAlert}
          onDidDismiss={() => setShowResetAlert(false)}
          header="Ponastavi geslo"
          message={'Poslali bomo email na: ' + email}
          buttons={[
            { text: 'Prekliči', role: 'cancel' },
            { text: 'Pošlji email', handler: handleResetPassword }
          ]}
        />

        <IonAlert
          isOpen={showDeleteAlert}
          onDidDismiss={() => setShowDeleteAlert(false)}
          header="⚠️ Izbriši račun"
          message="SI PREPRIČAN? Vsi tvoji podatki bodo TRAJNO izbrisani!"
          buttons={[
            { text: 'Prekliči', role: 'cancel' },
            {
              text: 'Izbriši za vedno',
              role: 'destructive',
              handler: handleDeleteAccount,
            }
          ]}
        />

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMsg}
          duration={2500}
          position="top"
        />

        <IonActionSheet
          isOpen={showPhotoSheet}
          onDidDismiss={() => setShowPhotoSheet(false)}
          header="Izberi profilno sliko"
          buttons={[
            {
              text: '📷 Kamera',
              handler: () => takePhoto(CameraSource.Camera),
            },
            {
              text: '🖼️ Galerija',
              handler: () => takePhoto(CameraSource.Photos),
            },
            {
              text: 'Prekliči',
              role: 'cancel',
            },
          ]}
        />

      </IonContent>
    </IonPage>
  );
};

export default Tab5;