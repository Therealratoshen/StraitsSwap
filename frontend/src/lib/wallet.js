// Wallet detection helpers. We surface Phantom + Solflare + Backpack via the
// official browser-injected providers and present WalletConnect as a UI-only
// fallback that generates a demo Solana-style address. No real chain
// transactions are executed.

const randBase58 = (len) => {
  const alphabet = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  let out = "";
  for (let i = 0; i < len; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
};

export const detectWallets = () => {
  const w = typeof window !== "undefined" ? window : {};
  return {
    phantom: !!(w.phantom && w.phantom.solana && w.phantom.solana.isPhantom),
    solflare: !!(w.solflare && w.solflare.isSolflare),
    backpack: !!(w.backpack && w.backpack.isBackpack),
  };
};

export const PROVIDERS = [
  {
    id: "phantom",
    name: "Phantom",
    desc: "Most popular Solana wallet",
    iconBg: "#AB9FF2",
    badge: "Recommended",
    install: "https://phantom.app/download",
    connect: async () => {
      if (typeof window !== "undefined" && window.phantom?.solana) {
        const resp = await window.phantom.solana.connect();
        return { address: resp.publicKey.toString(), provider: "phantom" };
      }
      // Simulated connect for environments without extension
      await new Promise((r) => setTimeout(r, 600));
      return { address: randBase58(44), provider: "phantom-demo" };
    },
  },
  {
    id: "solflare",
    name: "Solflare",
    desc: "Solana-native wallet by Solrise",
    iconBg: "#FFCD3C",
    install: "https://solflare.com/download",
    connect: async () => {
      if (typeof window !== "undefined" && window.solflare) {
        await window.solflare.connect();
        return {
          address: window.solflare.publicKey?.toString() || randBase58(44),
          provider: "solflare",
        };
      }
      await new Promise((r) => setTimeout(r, 600));
      return { address: randBase58(44), provider: "solflare-demo" };
    },
  },
  {
    id: "backpack",
    name: "Backpack",
    desc: "xNFTs + multichain wallet",
    iconBg: "#E33E3F",
    install: "https://backpack.app/downloads",
    connect: async () => {
      if (typeof window !== "undefined" && window.backpack) {
        await window.backpack.connect();
        return {
          address: window.backpack.publicKey?.toString() || randBase58(44),
          provider: "backpack",
        };
      }
      await new Promise((r) => setTimeout(r, 600));
      return { address: randBase58(44), provider: "backpack-demo" };
    },
  },
  {
    id: "walletconnect",
    name: "WalletConnect",
    desc: "Scan QR with mobile wallet",
    iconBg: "#3B99FC",
    connect: async () => {
      await new Promise((r) => setTimeout(r, 900));
      return { address: randBase58(44), provider: "walletconnect-demo" };
    },
  },
];

export const STORAGE_KEY = "straitsswap_wallet_v1";
