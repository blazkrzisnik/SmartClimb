import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

interface User {
  id: string;
  email: string;
  isPro: boolean;
  isTrainerGift: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signOut: async () => {},
  refreshUser: async () => {},
});

// ⭐ SEM DODAJ EMAILE TVOJIH VAROVANCEV:
const TRAINER_GIFT_EMAILS: string[] = [
  // 'varovanec1@email.com',
  // 'varovanec2@email.com',
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const buildUser = async (session: any): Promise<User> => {
    const email = session.user.email || '';
    const isTrainerGift = TRAINER_GIFT_EMAILS.includes(email.toLowerCase());
    let isPro = isTrainerGift;

    if (!isPro) {
      try {
        const { data } = await supabase
          .from('profiles')
          .select('is_pro')
          .eq('id', session.user.id)
          .single();
        isPro = data?.is_pro || false;
      } catch {
        isPro = false;
      }
    }

    return { id: session.user.id, email, isPro, isTrainerGift };
  };

  const refreshUser = async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) {
      const u = await buildUser(data.session);
      setUser(u);
    }
  };

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        const u = await buildUser(data.session);
        setUser(u);
      }
      setLoading(false);
    };
    init();

    const { data: listener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        const u = await buildUser(session);
        setUser(u);
      } else {
        setUser(null);
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signOut, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);