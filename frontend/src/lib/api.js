import axios from "axios";

const BASE = process.env.REACT_APP_BACKEND_URL;
export const API = `${BASE}/api`;

const http = axios.create({ baseURL: API, timeout: 15000 });

export const api = {
  health: () => http.get("/health").then((r) => r.data),
  stats: () => http.get("/stats").then((r) => r.data),
  pools: () => http.get("/pools").then((r) => r.data.pools),
  pool: (id) => http.get(`/pools/${id}`).then((r) => r.data),
  poolChart: (id, range = "7d") =>
    http.get(`/pools/${id}/chart`, { params: { range } }).then((r) => r.data),
  quote: (body) => http.post("/quote", body).then((r) => r.data),
  swap: (body) => http.post("/swap", body).then((r) => r.data),
  transactions: (params = {}) =>
    http.get("/transactions", { params }).then((r) => r.data),
  transaction: (hash) => http.get(`/transactions/${hash}`).then((r) => r.data),
  lpDeposit: (body) => http.post("/lp/positions", body).then((r) => r.data),
  lpList: (wallet) =>
    http.get("/lp/positions", { params: { wallet } }).then((r) => r.data),
  lpWithdraw: (id) => http.delete(`/lp/positions/${id}`).then((r) => r.data),
  status: () => http.get("/status").then((r) => r.data),
  assets: () => http.get("/assets").then((r) => r.data.assets),
};
