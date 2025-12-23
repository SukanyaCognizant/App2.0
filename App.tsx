import React from 'react';
import HomeScreen from './src/screens/HomeScreen';
import ExploreScreen from './src/screens/ExploreScreen';
import TripScreen from './src/screens/TripScreen';
import { AppContextProvider } from './src/context/AppContext';

interface AppProps {
  userName?: string;
  userId?: number;
  isPremium?: boolean;
  tab?: 'Home' | 'Explore' | 'Trip';
}

const AppWithContext = (props: AppProps) => {
  // Choose screen based on tab prop (default Explore)
  const screenContent = props.tab === 'Home' ? (
    <HomeScreen userName={props.userName} userId={props.userId} isPremium={props.isPremium} />
  ) : props.tab === 'Trip' ? (
    <TripScreen userName={props.userName} userId={props.userId} isPremium={props.isPremium} />
  ) : props.tab === 'Explore' ? (
    <ExploreScreen userName={props.userName} userId={props.userId} isPremium={props.isPremium} />
  ) : (
    <HomeScreen userName={props.userName} userId={props.userId} isPremium={props.isPremium} />
  );

  return screenContent;
};

export default function App(props: AppProps) {
  return (
    <AppContextProvider>
      <AppWithContext {...props} />
    </AppContextProvider>
  );
}
 
