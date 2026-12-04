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
    document.body.classList.toggle('light', !dark);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }, [dark]);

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
    ...(isAdmin ? [{ id: 'admin', label: 'Админ' }] : []),
  ];

  const currentKuiName = tracks[trackIdx]?.title || 'Құрманғазы — Адай';

  return (
    <>
      {/* Сол жақ Шаңырақ панелі */}
      <aside className="zp-sidebar" aria-label="Негізгі панель">
        <div className="zp-sidebar__logo" onClick={() => setScreen('home')} title="Қазақстан дәстүрлері — Шаңырақ">
          {/* Шаңырақ SVG символы */}
          <svg width="26" height="26" viewBox="0 0 32 32" fill="none" stroke="#ffd166" strokeWidth="2">
            <circle cx="16" cy="16" r="12" />
            <circle cx="16" cy="16" r="7" />
            <path d="M9 9L23 23M23 9L9 23M16 4V28M4 16H28" strokeWidth="1.5" />
          </svg>
        </div>

        <div className="zp-sidebar__icons">
          <button
            className={`zp-side-btn ${screen === 'home' ? 'is-on' : ''}`}
            onClick={() => setScreen('home')}
            data-tip="Басты бет"
          >
            ⌂
          </button>
          <button
            className={`zp-side-btn ${screen === 'traditions' ? 'is-on' : ''}`}
            onClick={() => setScreen('traditions')}
            data-tip="Дәстүрлер бұйымы"
          >
            ❖
          </button>
          <button
            className={`zp-side-btn ${screen === 'cards' ? 'is-on' : ''}`}
            onClick={() => setScreen('cards')}
            data-tip="Білім ұяшығы"
          >
            ◈
          </button>
          <button
            className={`zp-side-btn ${screen === 'quiz' ? 'is-on' : ''}`}
            onClick={() => setScreen('quiz')}
            data-tip="Зияткер тесті"
          >
            ✦
          </button>
          <button
            className={`zp-side-btn ${screen === 'about' ? 'is-on' : ''}`}
            onClick={() => setScreen('about')}
            data-tip="Жоба туралы"
          >
            ⓘ
          </button>
        </div>

        <button
          className="zp-side-btn"
          onClick={() => setDark(!dark)}
          data-tip={dark ? 'Күндізгі дала' : 'Түнгі дала'}
        >
          {dark ? '☀' : '◐'}
        </button>
      </aside>

      {/* Үстіңгі оюлы капсула-навигация */}
      <header className="zp-topbar">
        <nav className="zp-pill-nav" aria-label="Бөлімдер">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={screen === item.id ? 'is-on' : ''}
              onClick={() => setScreen(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="zp-topbar__right">
          <div className="zp-chip zp-chip--accent">
            <span onClick={toggleMusic} style={{ cursor: 'pointer' }}>
              {playing ? `♪ ${currentKuiName}` : '♪ Күй: Өшірулі'}
            </span>
            <span onClick={nextTrack} title="Келесі күй" style={{ cursor: 'pointer', opacity: 0.85 }}>
              ⏭
            </span>
          </div>

          {todayDate && (
            <span className="zp-chip" title="Алматы уақыты (API)">
              {todayDate}
            </span>
          )}

          {currentUser ? (
            <button
              className="zp-chip"
              onClick={() => {
                logoutUser();
                setScreen('home');
              }}
            >
              {currentUser.name} · Шығу
            </button>
          ) : (
            <button className="zp-chip zp-chip--white" onClick={() => setScreen('admin')}>
              ❖ Кіру
            </button>
          )}
        </div>
      </header>

      {/* Мобильді оюлы төменгі панель */}
      <nav className="zp-mob-nav" aria-label="Мобильді мәзір">
        <button className={screen === 'home' ? 'is-on' : ''} onClick={() => setScreen('home')}>
          Басты
        </button>
        <button className={screen === 'traditions' ? 'is-on' : ''} onClick={() => setScreen('traditions')}>
          Дәстүрлер
        </button>
        <button className={screen === 'cards' ? 'is-on' : ''} onClick={() => setScreen('cards')}>
          Ұяшық
        </button>
        <button className={screen === 'quiz' ? 'is-on' : ''} onClick={() => setScreen('quiz')}>
          Зияткер
        </button>
        <button className={screen === 'admin' ? 'is-on' : ''} onClick={() => setScreen('admin')}>
          {isAdmin ? 'Админ' : 'Кіру'}
        </button>
      </nav>
    </>
  );
}
