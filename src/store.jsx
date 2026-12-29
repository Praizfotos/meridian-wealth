import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { seedState } from './data.js';
import { makeFmt, aiReply } from './lib.js';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ children }) {
  const [S, setS] = useState(seedState);
  const [toastMsg, setToastMsg] = useState('');
  const [toastOn, setToastOn] = useState(false);
  const [modal, setModal] = useState(null);
  const toastTimer = useRef(null);

  const update = useCallback((mutator) => {
    setS((prev) => { const next = structuredClone(prev); mutator(next); return next; });
  }, []);
  const toast = useCallback((msg) => {
    setToastMsg(msg); setToastOn(true);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastOn(false), 3400);
  }, []);
  const openModal = useCallback((node) => setModal(node), []);
  const closeModal = useCallback(() => setModal(null), []);

  useEffect(() => {
    document.body.style.overflow = modal ? 'hidden' : '';
    const onKey = (e) => { if (e.key === 'Escape') setModal(null); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [modal]);

  const askMeridian = useCallback((q) => {
    if (!q || !q.trim()) return;
    const question = q.trim();
    update((d) => { d.chat.push({ from: 'me', text: question }); });
    if (location.hash !== '#/app/insights') location.hash = '#/app/insights';
    setTimeout(() => {
      setS((prev) => { const next = structuredClone(prev); next.chat.push({ from: 'bot', text: aiReply(next, question) }); return next; });
    }, 520);
  }, [update]);

  const value = useMemo(() => ({
    S, setS, update, toast, openModal, closeModal, askMeridian,
    ...makeFmt(S),
  }), [S, update, toast, openModal, closeModal, askMeridian]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className={'overlay' + (modal ? ' open' : '')} role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}>
        <div className="modal">{modal}</div>
      </div>
      <div id="toast" role="status" aria-live="polite" className={toastOn ? 'show' : ''}>{toastMsg}</div>
    </Ctx.Provider>
  );
}
