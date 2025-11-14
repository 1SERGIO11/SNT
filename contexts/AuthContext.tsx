import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { createClient } from '../utils/supabase/client';
import { User } from '@supabase/supabase-js';

interface UserProfile {
  plotNumber?: string;
  phone?: string;
  address?: string;
}

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  loading: boolean;
  isAdmin: boolean;
  userProfile: UserProfile | null;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, name: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (profile: UserProfile) => Promise<{ error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Get supabase instance once
const supabase = createClient();

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  
  // Check if user is admin - you can set admin emails here
  const adminEmails = ['admin@greenarea.ru', 'admin@test.com'];
  const isAdmin = user ? adminEmails.includes(user.email || '') : false;

  useEffect(() => {
    // Check for existing session
    const initAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setUser(session?.user ?? null);
        setAccessToken(session?.access_token ?? null);
        
        // Load user profile if available
        if (session?.user?.user_metadata?.profile) {
          setUserProfile(session.user.user_metadata.profile);
        }
      } catch (error) {
        console.error('Error getting session:', error);
      } finally {
        setLoading(false);
      }
    };

    initAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAccessToken(session?.access_token ?? null);
      
      // Load user profile if available
      if (session?.user?.user_metadata?.profile) {
        setUserProfile(session.user.user_metadata.profile);
      } else {
        setUserProfile(null);
      }
      
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { error: error.message };
      }

      setUser(data.user);
      setAccessToken(data.session.access_token);
      return {};
    } catch (error) {
      return { error: 'Ошибка при входе в систему' };
    }
  };

  const signUp = async (email: string, password: string, name: string) => {
    try {
      // Call our server endpoint to create user
      const response = await fetch(
        `https://${await import('../utils/supabase/info').then(m => m.projectId)}.supabase.co/functions/v1/make-server-6765bfa0/signup`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${await import('../utils/supabase/info').then(m => m.publicAnonKey)}`
          },
          body: JSON.stringify({ email, password, name })
        }
      );

      const result = await response.json();

      if (!response.ok || result.error) {
        return { error: result.error || 'Ошибка при регистрации' };
      }

      // Now sign in with the created user
      return await signIn(email, password);
    } catch (error) {
      return { error: 'Ошибка при регистрации' };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setAccessToken(null);
    setUserProfile(null);
  };

  const updateProfile = async (profile: UserProfile) => {
    try {
      if (!user) {
        return { error: 'Необходима авторизация' };
      }

      const { error } = await supabase.auth.updateUser({
        data: { ...user.user_metadata, profile }
      });

      if (error) {
        return { error: error.message };
      }

      setUserProfile(profile);
      return {};
    } catch (error) {
      return { error: 'Ошибка при обновлении профиля' };
    }
  };

  return (
    <AuthContext.Provider value={{ user, accessToken, loading, isAdmin, userProfile, signIn, signUp, signOut, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
