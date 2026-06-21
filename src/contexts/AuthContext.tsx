import type { ReactNode } from 'react';
import { createContext, useContext, useState, useEffect } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthChange, getUserRole, signIn, signOut } from '../services/firebase';
import type { User } from '../types';

interface AuthContextType {
  user: FirebaseUser | null;
  userData: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userData, setUserData] = useState<User | null>(null);
  const [loading, setLoader] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthChange(async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const role = await getUserRole(firebaseUser.uid);
        setUserData(role);
      } else {
        setUserData(null);
      }
      setLoader(false);
    });

    return unsubscribe;
  }, []);

  const login = async (email: string, password: string) => {
    setLoader(true);
    await signIn(email, password);
    const firebaseUser = await new Promise<FirebaseUser | null>((resolve) => {
      const unsubscribe = onAuthChange((user) => {
        unsubscribe();
        resolve(user);
      });
    });
    if (firebaseUser) {
      const role = await getUserRole(firebaseUser.uid);
      setUserData(role);
    }
    setLoader(false);
  };

  const logout = async () => {
    await signOut();
    setUser(null);
    setUserData(null);
  };

  return (
    <AuthContext.Provider value={{ user, userData, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
