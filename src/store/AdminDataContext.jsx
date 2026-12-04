import React, { createContext, useContext, useState, useEffect } from 'react';
import { TRADITIONS } from '../data/traditions.js';

const AdminDataContext = createContext();

export function AdminDataProvider({ children }) {
  const [traditions, setTraditions] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('qaz_custom_traditions'));
      return Array.isArray(saved) && saved.length ? saved : TRADITIONS;
    } catch {
      return TRADITIONS;
    }
  });

  const [featuredId, setFeaturedId] = useState(() => {
    return localStorage.getItem('qaz_featured_id') || '';
  });

  const [customEvents, setCustomEvents] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('qaz_custom_events')) || [];
    } catch {
      return [];
    }
  });

  const [isAdmin, setIsAdmin] = useState(() => {
    return sessionStorage.getItem('qaz_admin_auth') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('qaz_custom_traditions', JSON.stringify(traditions));
  }, [traditions]);

  useEffect(() => {
    if (featuredId) localStorage.setItem('qaz_featured_id', featuredId);
    else localStorage.removeItem('qaz_featured_id');
  }, [featuredId]);

  useEffect(() => {
    localStorage.setItem('qaz_custom_events', JSON.stringify(customEvents));
  }, [customEvents]);

  const loginAdmin = (code) => {
    const clean = (code || '').trim();
    if (clean === 'MAGZHAN2026' || clean === 'admin2026') {
      setIsAdmin(true);
      sessionStorage.setItem('qaz_admin_auth', 'true');
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setIsAdmin(false);
    sessionStorage.removeItem('qaz_admin_auth');
  };

  const addTradition = (newItem) => {
    const item = {
      id: 'custom_' + Date.now(),
      title: newItem.title,
      category: newItem.category || 'Бала тәрбиесі',
      image: newItem.image || '/images/nauryz.svg',
      shortDesc: newItem.shortDesc,
      fullDesc: newItem.fullDesc || newItem.shortDesc,
      meaning: newItem.meaning || 'Ұлттық тәрбие мен бірлікті нығайту.',
    };
    setTraditions((prev) => [item, ...prev]);
  };

  const updateTradition = (id, updatedFields) => {
    setTraditions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updatedFields } : t))
    );
  };

  const deleteTradition = (id) => {
    setTraditions((prev) => prev.filter((t) => t.id !== id));
    if (featuredId === id) setFeaturedId('');
  };

  const resetAllData = () => {
    setTraditions(TRADITIONS);
    setFeaturedId('');
    setCustomEvents([]);
    localStorage.removeItem('qaz_custom_traditions');
    localStorage.removeItem('qaz_featured_id');
    localStorage.removeItem('qaz_custom_events');
  };

  const addCustomEvent = (ev) => {
    setCustomEvents((prev) => [
      { id: Date.now(), date: ev.date, localName: ev.localName, type: ev.type || 'Админ хабарландыруы' },
      ...prev,
    ]);
  };

  const deleteCustomEvent = (id) => {
    setCustomEvents((prev) => prev.filter((e) => e.id !== id));
  };

  return (
    <AdminDataContext.Provider
      value={{
        traditions,
        featuredId,
        setFeaturedId,
        customEvents,
        addCustomEvent,
        deleteCustomEvent,
        isAdmin,
        loginAdmin,
        logoutAdmin,
        addTradition,
        updateTradition,
        deleteTradition,
        resetAllData,
      }}
    >
      {children}
    </AdminDataContext.Provider>
  );
}

export const useAdminData = () => useContext(AdminDataContext);
