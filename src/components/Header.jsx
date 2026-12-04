import React, { useState, useEffect, useRef } from 'react';
import { useFavs } from '../store/FavsContext.jsx';
import { useAdminData } from '../store/AdminDataContext.jsx';
import { fetchBackgroundMusic, fetchTodayDateKz } from '../api/extraApis.js';

export default function Header({ screen, setScreen }) {
  const { favIds, dark, setDark } = useFavs();
  const { currentUser, isAdmin, logoutUser } = useAdminData() || {};

  const [tracks, setTracks] = useState([]);
  const [trackIdx, setTrackIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [todayDate, setTodayDate] = useState('');
  const audioRef = useRef(null);

  useEffect(() => {
    fetchBackgroundMusic().then((list) => {
      if (list && list.length) setTracks(list);
    });

    const updateDate = () => {
      fetchTodayDateKz().then((d) => {
        if (d) setTodayDate(d);
      });
    };
    updateDate();
    const timer = setInterval(updateDate, 60000);

    return () => {
      clearInterval(timer);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const toggleMusic = () => {
    if (!tracks.length) return;
    if (!audioRef.current) {
      audioRef.current = new Audio(tracks[trackIdx].url);
      audioRef.current.loop = true;
      audioRef.current.volume = 0.35;
    }
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  };

  const nextTrack = () => {
    if (!tracks.length) return;
    const next = (trackIdx + 1) % tracks.length;
    setTrackIdx(next);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = new Audio(tracks[next].url);
      audioRef.current.loop = true;
      audioRef.current.volume = 0.35;
      if (playing) audioRef.current.play().catch(() => {});
    }
  };

  const navItems = [
    { id: 'home', label: 'Басты бет' },
    { id: 'traditions', label: 'Дәстүрлер' },
    { id: 'cards', label: 'Білім ұяшығы' },
    { id: 'favs', label: `Таңдаулылар (${favIds.length})` },
    { id: 'quiz', label: 'Зияткер' },
    { id: 'about', label: 'Жоба туралы' },
    ...(isAdmin ? [{ id: 'admin', label: 'Админ панелі' }] : []),
  ];

  const currentKuiName = tracks[trackIdx]?.title || 'Құрманғазы — Адай';

  return (
    <header className="navbar">
      <div className="brand" onClick={() => setScreen('home')}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#facc15" strokeWidth="2">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
        </svg>
        <span>Қазақстан дәстүрлері</span>
      </div>

      <nav className="nav-links">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${screen === item.id ? 'active' : ''}`}
            onClick={() => setScreen(item.id)}
          >
            {item.label}
          </button>
        ))}

        {/* Күй ойнатқыш */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(217, 155, 38, 0.14)',
            border: '1px solid rgba(217, 155, 38, 0.45)',
            borderRadius: '999px',
            padding: '4px 12px',
          }}
        >
          <button
            onClick={toggleMusic}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#d99b26',
              fontWeight: 700,
              fontSize: '0.82rem',
              cursor: 'pointer',
            }}
          >
            {playing ? `Күй: ${currentKuiName}` : 'Күй: Өшірулі'}
          </button>
          <button
            onClick={nextTrack}
            title="Келесі күй"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'inherit',
              fontSize: '0.8rem',
              cursor: 'pointer',
              opacity: 0.85,
            }}
          >
            ⏭
          </button>
        </div>

        {/* Кіру / Профиль батырмасы */}
        {currentUser ? (
          <button
            className="nav-item"
            onClick={() => {
              logoutUser();
              setScreen('home');
            }}
            title="Шығу"
            style={{ border: '1px solid rgba(217, 155, 38, 0.5)', color: '#d99b26' }}
          >
            {currentUser.name} (Шығу)
          </button>
        ) : (
          <button
            className={`nav-item ${screen === 'admin' ? 'active' : ''}`}
            onClick={() => setScreen('admin')}
            style={{ border: '1px solid rgba(217, 155, 38, 0.5)' }}
          >
            Кіру
          </button>
        )}

        <button
          className="theme-btn"
          onClick={() => setDark(!dark)}
          title="Тақырыпты ауыстыру"
        >
          {dark ? '☀' : '◐'}
        </button>

        {todayDate && (
          <span
            style={{
              fontSize: '0.84rem',
              fontWeight: 700,
              color: '#d99b26',
              border: '1px solid rgba(217, 155, 38, 0.4)',
              borderRadius: '999px',
              padding: '4px 12px',
              whiteSpace: 'nowrap',
            }}
          >
            {todayDate}
          </span>
        )}
      </nav>
    </header>
  );
}
