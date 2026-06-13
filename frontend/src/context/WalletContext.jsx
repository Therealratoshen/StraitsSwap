import React, { createContext, useContext, useState, useCallback } from "react";
import { STORAGE_KEY } from "@/lib/wallet";

const WalletCtx = createContext(null);

const readWallet = () => {
  try {
    const raw = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
};

const readRisk = () => {
  try {
    return typeof window !== "undefined" && localStorage.getItem("straitsswap_risk_v1") === "1";
  } catch (e) {
    return false;
  }
};

export const WalletProvider = ({ children }) => {
  const [wallet, setWallet] = useState(readWallet);
  const [modalOpen, setModalOpen] = useState(false);
  const [riskAcknowledged, setRiskAcknowledged] = useState(readRisk);

  const connect = useCallback((w) => {
    setWallet(w);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(w)); } catch (e) { /* noop */ }
    setModalOpen(false);
  }, []);

  const disconnect = useCallback(() => {
    setWallet(null);
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* noop */ }
  }, []);

  const acknowledgeRisk = useCallback(() => {
    setRiskAcknowledged(true);
    try { localStorage.setItem("straitsswap_risk_v1", "1"); } catch (e) { /* noop */ }
  }, []);

  return (
    <WalletCtx.Provider value={{
      wallet,
      connect,
      disconnect,
      modalOpen,
      openModal: () => setModalOpen(true),
      closeModal: () => setModalOpen(false),
      riskAcknowledged,
      acknowledgeRisk,
    }}>
      {children}
    </WalletCtx.Provider>
  );
};

export const useWallet = () => {
  const ctx = useContext(WalletCtx);
  if (!ctx) throw new Error("useWallet must be used within WalletProvider");
  return ctx;
};
