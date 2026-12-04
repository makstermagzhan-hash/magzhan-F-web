import React, { useState } from 'react';
import { FavsProvider } from './store/FavsContext.jsx';
import { AdminDataProvider } from './store/AdminDataContext.jsx';
import Header from './components/Header.jsx';
import HomeScreen from './screens/HomeScreen.jsx';
import TraditionsScreen from './screens/TraditionsScreen.jsx';
import DetailsScreen from './screens/DetailsScreen.jsx';
import FavouritesScreen from './screens/FavouritesScreen.jsx';
import CardsScreen from './screens/CardsScreen.jsx';
import QuizScreen from './screens/QuizScreen.jsx';
import AboutScreen from './screens/AboutScreen.jsx';
import AdminScreen from './screens/AdminScreen.jsx';

export default function App() {
  const [screen, setScreen] = useState('home');
  const [selectedItem, setSelectedItem] = useState(null);

  const openDetails = (item) => {
    setSelectedItem(item);
    setScreen('details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <FavsProvider>
      <AdminDataProvider>
        <div className="app-shell">
          <Header screen={screen} setScreen={setScreen} />
          <main>
            {screen === 'home' && (
              <HomeScreen setScreen={setScreen} openDetails={openDetails} />
            )}
            {screen === 'traditions' && (
              <TraditionsScreen openDetails={openDetails} />
            )}
            {screen === 'details' && (
              <DetailsScreen
                item={selectedItem}
                onBack={() => setScreen('traditions')}
                setScreen={setScreen}
              />
            )}
            {screen === 'favs' && (
              <FavouritesScreen openDetails={openDetails} setScreen={setScreen} />
            )}
            {screen === 'cards' && <CardsScreen openDetails={openDetails} />}
            {screen === 'quiz' && <QuizScreen />}
            {screen === 'about' && <AboutScreen setScreen={setScreen} />}
            {screen === 'admin' && <AdminScreen setScreen={setScreen} />}
          </main>
        </div>
      </AdminDataProvider>
    </FavsProvider>
  );
}
