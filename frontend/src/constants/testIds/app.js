export const NAV = {
  logo: "nav-logo",
  swap: "nav-swap",
  pools: "nav-pools",
  api: "nav-api",
  status: "nav-status",
  history: "nav-history",
  connectWallet: "nav-connect-wallet",
  walletMenu: "nav-wallet-menu",
  walletDisconnect: "nav-wallet-disconnect",
  mobileToggle: "nav-mobile-toggle",
};

export const HERO = {
  section: "hero-section",
  video: "hero-video",
  heading: "hero-heading",
  ctaSwap: "hero-cta-swap",
  ctaPools: "hero-cta-pools",
  statsBar: "hero-stats-bar",
};

export const SWAP = {
  card: "swap-card",
  fromInput: "swap-from-input",
  fromAssetBtn: "swap-from-asset",
  toInput: "swap-to-output",
  toAssetBtn: "swap-to-asset",
  flipBtn: "swap-flip-btn",
  rateDisplay: "swap-rate-display",
  spread: "swap-spread",
  protocolFee: "swap-protocol-fee",
  networkFee: "swap-network-fee",
  totalFee: "swap-total-fee",
  slippage01: "swap-slippage-0-1",
  slippage05: "swap-slippage-0-5",
  slippage10: "swap-slippage-1-0",
  slippageCustom: "swap-slippage-custom",
  expiryTimer: "swap-expiry-timer",
  refreshQuote: "swap-refresh-quote",
  primaryCta: "swap-primary-cta",
  receipt: "swap-receipt",
  receiptHash: "swap-receipt-hash",
  receiptExplorer: "swap-receipt-explorer",
  receiptClose: "swap-receipt-close",
  assetModal: "swap-asset-modal",
  feeAccordion: "swap-fee-accordion",
};

export const WALLET = {
  modal: "wallet-modal",
  closeBtn: "wallet-modal-close",
  provider: (id) => `wallet-provider-${id}`,
  riskModal: "risk-ack-modal",
  riskAccept: "risk-ack-accept",
  riskDecline: "risk-ack-decline",
};

export const POOLS = {
  page: "pools-page",
  table: "pools-table",
  row: (id) => `pool-row-${id}`,
  detail: "pool-detail-page",
  depositTab: "lp-deposit-tab",
  withdrawTab: "lp-withdraw-tab",
  depositBase: "lp-deposit-base",
  depositQuote: "lp-deposit-quote",
  depositSubmit: "lp-deposit-submit",
  positionRow: (id) => `lp-position-${id}`,
  withdrawBtn: (id) => `lp-withdraw-${id}`,
};

export const HISTORY = {
  page: "history-page",
  filterStatus: "history-filter-status",
  filterPair: "history-filter-pair",
  exportCsv: "history-export-csv",
  row: (id) => `history-row-${id}`,
};

export const STATUS = {
  page: "status-page",
  overall: "status-overall",
  component: (name) => `status-component-${name.replace(/\s+/g, "-").toLowerCase()}`,
  incident: (id) => `status-incident-${id}`,
};

export const FOOTER = {
  root: "site-footer",
  disclosureIssuer: "footer-disclosure-issuer",
  disclosureAffiliation: "footer-disclosure-affiliation",
};

export const RISK = {
  page: "risk-page",
};

export const DOCS = {
  page: "docs-page",
};
