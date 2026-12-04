import React from 'react';
import { useAdminData } from '../store/AdminDataContext.jsx';
import { useFavs } from '../store/FavsContext.jsx';

export default function CardScreen({ screen, setScreen, selectedCard, selectPrevious, selectNext }) {
  const { traditions } = useAdminData();
  const { favIds, toggleFav } = useFavs();

  const index = selectedCard ? traditions.findIndex(t => t.id === selectedCard.id) : 0;
  const total = traditions.length;

  const handlePrev = () => selectPrevious(selectedCard, traditions);
  const handleNext = () => selectNext(selectedCard, traditions);
  const handleBack = () => setScreen('cards');

  if (!selectedCard) {
      return (<div className="zp-offset main-wrap" style={{ textAlign: 'center', padding: '100px' }}>Дәстүр таңдалмады.</div>);
  }

  return (
    <div className="zp-offset main-wrap" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
      <h1>Карточкалар ({index + 1} / {total})</h1>
      <p>Түсіндірмесін көру үшін карточканы басыңыз.</p>

      {/* Үлкейтілген «Шілдехана» карточкасының макеті */}
      <div className="zp-big-card">
        <div className="zp-big-card-shild">Шілдехана</div>
        <div className="zp-big-card-bala">Бала тәрбиесі</div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', width: '100%', maxWidth: '900px' }}>
        <button className="btn-outline" onClick={handlePrev}>АЛДЫҢҒЫ</button>
        <button className="btn-gold" onClick={handleBack}>АУДАРУ</button>
        <button className="btn-outline" onClick={handleNext}>КЕЛЕСІ</button>
      </div>
    </div>
  );
}
