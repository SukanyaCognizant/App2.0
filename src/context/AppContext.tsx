import React, { createContext, useState, ReactNode } from 'react';

export interface AppContextType {
  userName: string;
  userId: number;
  isPremium: boolean;
  bookingInfo: { cruiseId: string; cruiseTitle: string } | null;
  setUserName: (name: string) => void;
  setUserId: (id: number) => void;
  setIsPremium: (premium: boolean) => void;
  setBookingInfo: (info: { cruiseId: string; cruiseTitle: string } | null) => void;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppContextProviderProps {
  children: ReactNode;
}

export function AppContextProvider({ children }: AppContextProviderProps) {
  const [userName, setUserName] = useState('Guest User');
  const [userId, setUserId] = useState(0);
  const [isPremium, setIsPremium] = useState(false);
  const [bookingInfo, setBookingInfo] = useState<{ cruiseId: string; cruiseTitle: string } | null>(null);

  const value: AppContextType = {
    userName,
    userId,
    isPremium,
    bookingInfo,
    setUserName,
    setUserId,
    setIsPremium,
    setBookingInfo,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = React.useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within AppContextProvider');
  }
  return context;
}
