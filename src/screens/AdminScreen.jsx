import React, { useState } from 'react';
import { CATEGORIES } from '../data/traditions.js';
import { useAdminData } from '../store/AdminDataContext.jsx';
import Btn from '../components/Btn.jsx';

export default function AdminScreen({ setScreen }) {
  const {
    traditions,
    featuredId,
    setFeaturedId,
    customEvents,
    addCustomEvent,
    deleteCustomEvent,
    currentUser,
    isAdmin,
    loginUser,
    logoutUser,
    addTradition,
    updateTradition,
    deleteTradition,
    resetAllData,
  } = useAdminData();

  const [nameInput, setNameInput] = useState('');
  const [passInput, setPassInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Жаңа дәстүр қосу
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[1] || 'Бала тәрбиесі');
  const [shortDesc, setShortDesc] = useState('');
  const [fullDesc, setFullDesc] = useState('');
  const [meaning, setMeaning] = useState('');
  const [image] = useState('/images/nauryz.svg');

  // Өңдеу
  const [editId, setEditId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editShort, setEditShort] = useState('');

  // Күнтізбе
  const [evDate, setEvDate] = useState('2026-12-16');
  const [evName, setEvName] = useState('');
  const [evType, setEvType] = useState('Ұлттық мереке');

  const [notice, setNotice] = useState('');

  const showToast = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3000);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (!nameInput.trim() || !passInput.trim()) {
      setErrorMsg('Атыңызды және құпиясөзді енгізіңіз.');
      return;
    }
    const ok = loginUser(nameInput, passInput);
    if (ok) {
      setErrorMsg('');
      if (passInput.trim() !== 'admin2026') {
        setScreen('home');
      }
      setNameInput('');
      setPassInput('');
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '11px 14px',
    borderRadius: '10px',
    border: '1px solid var(--border, rgba(148,163,184,0.3))',
    background: 'var(--bg, #0b131e)',
    color: 'var(--text, inherit)',
    fontSize: '0.94rem',
    marginBottom: '12px',
  };

  if (!isAdmin) {
    return (
      <div style={{ maxWidth: '440px', margin: '60px auto', padding: '0 20px' }}>
        <div
          style={{
            background: 'var(--card, #131d2b)',
            color: 'var(--text, inherit)',
            border: '1px solid var(--border, rgba(148,163,184,0.2))',
            borderRadius: '18px',
            padding: '32px 28px',
            textAlign: 'center',
            boxShadow: '0 14px 36px rgba(0,0,0,0.2)',
          }}
        >
          <h2 style={{ marginBottom: '10px' }}>Жүйеге кіру</h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '20px' }}>
            Есіміңізді және құпиясөзіңізді енгізіңіз
          </p>

          <form onSubmit={handleLogin}>
            <input
              type="text"
              placeholder="Есіміңіз (логин)"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              style={inputStyle}
              required
            />
            <input
              type="password"
              placeholder="Құпиясөз"
              value={passInput}
              onChange={(e) => setPassInput(e.target.value)}
              style={inputStyle}
              required
            />
            {errorMsg && (
              <p style={{ color: '#ef4444', fontSize: '0.85rem', marginBottom: '12px' }}>
                {errorMsg}
              </p>
            )}
            <Btn variant="gold" type="submit">
              Кіру
            </Btn>
          </form>
        </div>
      </div>
    );
  }

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !shortDesc.trim()) return;
    addTradition({ title, category, shortDesc, fullDesc, meaning, image });
    setTitle('');
    setShortDesc('');
    setFullDesc('');
    setMeaning('');
    showToast('Жаңа дәстүр сәтті қосылды!');
  };

  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!evName.trim()) return;
    addCustomEvent({ date: evDate, localName: evName, type: evType });
    setEvName('');
    showToast('Күнтізбеге жаңа мереке қосылды!');
  };

  return (
    <div style={{ maxWidth: '1080px', margin: '32px auto', padding: '0 20px' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '24px',
        }}
      >
        <div>
          <h1 style={{ marginBottom: '4px' }}>Админ басқару панелі</h1>
          <p style={{ color: 'var(--muted)', margin: 0 }}>
            Қош келдіңіз, <strong>{currentUser?.name}</strong> | Барлық дәстүрлер: <strong>{traditions.length}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Btn variant="outline" onClick={() => setScreen('home')}>
            Басты бетке өту
          </Btn>
          <Btn
            variant="outline"
            onClick={() => {
              resetAllData();
              showToast('Бастапқы деректер қалпына келтірілді');
            }}
          >
            Бастапқы қалпына келтіру
          </Btn>
          <Btn
            variant="gold"
            onClick={() => {
              logoutUser();
              setScreen('home');
            }}
          >
            Шығу
          </Btn>
        </div>
      </div>

      {notice && (
        <div
          style={{
            background: 'rgba(16, 185, 129, 0.16)',
            border: '1px solid #10b981',
            color: '#10b981',
            padding: '12px 18px',
            borderRadius: '12px',
            fontWeight: 700,
            marginBottom: '20px',
          }}
        >
          {notice}
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '22px',
          marginBottom: '28px',
        }}
      >
        <div
          style={{
            background: 'var(--card, #131d2b)',
            border: '1px solid var(--border, rgba(148,163,184,0.2))',
            borderRadius: '16px',
            padding: '22px',
          }}
        >
          <h3 style={{ marginBottom: '14px', color: '#d99b26' }}>
            + Жаңа салт-дәстүр қосу
          </h3>
          <form onSubmit={handleAddSubmit}>
            <input
              type="text"
              placeholder="Дәстүр атауы"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={inputStyle}
              required
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={inputStyle}
            >
              {CATEGORIES.filter((c) => c !== 'Барлығы').map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Қысқаша сипаттамасы"
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
              style={inputStyle}
              required
            />
            <textarea
              rows={3}
              placeholder="Толық сипаттамасы"
              value={fullDesc}
              onChange={(e) => setFullDesc(e.target.value)}
              style={inputStyle}
            />
            <input
              type="text"
              placeholder="Тәрбиелік мәні"
              value={meaning}
              onChange={(e) => setMeaning(e.target.value)}
              style={inputStyle}
            />
            <Btn variant="gold" type="submit">
              Дәстүрді жариялау
            </Btn>
          </form>
        </div>

        <div
          style={{
            background: 'var(--card, #131d2b)',
            border: '1px solid var(--border, rgba(148,163,184,0.2))',
            borderRadius: '16px',
            padding: '22px',
          }}
        >
          <h3 style={{ marginBottom: '14px', color: '#d99b26' }}>
            Күнтізбеге мереке / шара қосу
          </h3>
          <form onSubmit={handleAddEvent}>
            <input
              type="date"
              value={evDate}
              onChange={(e) => setEvDate(e.target.value)}
              style={inputStyle}
              required
            />
            <input
              type="text"
              placeholder="Мереке немесе шара атауы"
              value={evName}
              onChange={(e) => setEvName(e.target.value)}
              style={inputStyle}
              required
            />
            <input
              type="text"
              placeholder="Түрі"
              value={evType}
              onChange={(e) => setEvType(e.target.value)}
              style={inputStyle}
            />
            <Btn variant="gold" type="submit">
              Күнтізбеге қосу
            </Btn>
          </form>

          {customEvents.length > 0 && (
            <div style={{ marginTop: '18px' }}>
              <strong style={{ fontSize: '0.88rem', display: 'block', marginBottom: '8px' }}>
                Қосылған мерекелер:
              </strong>
              {customEvents.map((ev) => (
                <div
                  key={ev.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 10px',
                    borderRadius: '8px',
                    background: 'rgba(148,163,184,0.08)',
                    marginBottom: '6px',
                    fontSize: '0.85rem',
                  }}
                >
                  <span>
                    <strong>{ev.date}</strong> — {ev.localName}
                  </span>
                  <button
                    onClick={() => deleteCustomEvent(ev.id)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#ef4444',
                      cursor: 'pointer',
                      fontWeight: 700,
                    }}
                  >
                    Өшіру
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div
        style={{
          background: 'var(--card, #131d2b)',
          border: '1px solid var(--border, rgba(148,163,184,0.2))',
          borderRadius: '16px',
          padding: '22px',
        }}
      >
        <h3 style={{ marginBottom: '14px', color: '#d99b26' }}>
          Дәстүрлер тізімін басқару
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '460px', overflowY: 'auto' }}>
          {traditions.map((t) => {
            const isFeatured = featuredId === t.id;
            const isEditing = editId === t.id;

            return (
              <div
                key={t.id}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  background: 'rgba(148,163,184,0.07)',
                  border: isFeatured ? '1px solid #d99b26' : '1px solid transparent',
                }}
              >
                {isEditing ? (
                  <div style={{ flex: 1, minWidth: '240px' }}>
                    <input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      style={{ ...inputStyle, marginBottom: '6px' }}
                    />
                    <input
                      value={editShort}
                      onChange={(e) => setEditShort(e.target.value)}
                      style={{ ...inputStyle, marginBottom: 0 }}
                    />
                  </div>
                ) : (
                  <div style={{ flex: 1, minWidth: '240px' }}>
                    <div style={{ fontWeight: 700 }}>
                      {t.title}{' '}
                      <span style={{ fontSize: '0.78rem', color: '#d99b26' }}>({t.category})</span>
                      {isFeatured && (
                        <span
                          style={{
                            marginLeft: '8px',
                            background: '#d99b26',
                            color: '#0b131e',
                            padding: '2px 8px',
                            borderRadius: '999px',
                            fontSize: '0.72rem',
                          }}
                        >
                          Күннің дәстүрі
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>{t.shortDesc}</div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {isEditing ? (
                    <>
                      <button
                        onClick={() => {
                          updateTradition(t.id, { title: editTitle, shortDesc: editShort });
                          setEditId(null);
                          showToast('Өзгеріс сақталды!');
                        }}
                        style={{
                          background: '#10b981',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '6px 12px',
                          cursor: 'pointer',
                          fontWeight: 700,
                        }}
                      >
                        Сақтау
                      </button>
                      <button
                        onClick={() => setEditId(null)}
                        style={{
                          background: 'transparent',
                          color: 'inherit',
                          border: '1px solid rgba(148,163,184,0.4)',
                          borderRadius: '8px',
                          padding: '6px 10px',
                          cursor: 'pointer',
                        }}
                      >
                        Болдырмау
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          setFeaturedId(isFeatured ? '' : t.id);
                          showToast(isFeatured ? 'Күннің дәстүрінен алынды' : 'Күннің дәстүрі ретінде таңдалды!');
                        }}
                        style={{
                          background: isFeatured ? '#d99b26' : 'rgba(217,155,38,0.16)',
                          color: isFeatured ? '#0b131e' : '#d99b26',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '6px 10px',
                          cursor: 'pointer',
                          fontWeight: 700,
                          fontSize: '0.82rem',
                        }}
                      >
                        {isFeatured ? 'Таңдалған ★' : 'Күн дәстүрі ету'}
                      </button>
                      <button
                        onClick={() => {
                          setEditId(t.id);
                          setEditTitle(t.title);
                          setEditShort(t.shortDesc);
                        }}
                        style={{
                          background: 'rgba(14,165,233,0.16)',
                          color: '#0ea5e9',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '6px 10px',
                          cursor: 'pointer',
                          fontWeight: 700,
                          fontSize: '0.82rem',
                        }}
                      >
                        Өңдеу
                      </button>
                      <button
                        onClick={() => {
                          deleteTradition(t.id);
                          showToast('Дәстүр өшірілді');
                        }}
                        style={{
                          background: 'rgba(239,68,68,0.16)',
                          color: '#ef4444',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '6px 10px',
                          cursor: 'pointer',
                          fontWeight: 700,
                          fontSize: '0.82rem',
                        }}
                      >
                        Өшіру
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
