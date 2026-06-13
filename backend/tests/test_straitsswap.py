"""Backend tests for StraitsSwap API."""
import os
import time
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://straitsswap-preview.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"


@pytest.fixture(scope="session")
def s():
    sess = requests.Session()
    sess.headers.update({"Content-Type": "application/json"})
    return sess


# --- Health -----------------------------------------------------------------
def test_health(s):
    r = s.get(f"{API}/health", timeout=20)
    assert r.status_code == 200
    j = r.json()
    assert j["status"] == "ok"
    assert j["service"] == "straitsswap-api"


# --- Stats ------------------------------------------------------------------
def test_stats(s):
    r = s.get(f"{API}/stats", timeout=20)
    assert r.status_code == 200
    j = r.json()
    for k in ("tvl", "volume_24h", "swaps_24h", "unique_wallets_24h", "avg_spread_bps"):
        assert k in j
    assert j["tvl"] > 0
    assert j["volume_24h"] > 0


# --- Pools ------------------------------------------------------------------
def test_pools_list(s):
    r = s.get(f"{API}/pools", timeout=20)
    assert r.status_code == 200
    pools = r.json()["pools"]
    assert len(pools) == 4
    ids = {p["id"] for p in pools}
    assert {"XIDR-USDC", "XIDR-USDT", "XIDR-ETH", "XIDR-BTC"}.issubset(ids)
    by_id = {p["id"]: p for p in pools}
    assert by_id["XIDR-USDC"]["status"] == "operational"
    assert by_id["XIDR-USDT"]["status"] == "operational"
    assert by_id["XIDR-ETH"]["status"] == "coming_soon"
    assert by_id["XIDR-BTC"]["status"] == "coming_soon"


def test_pool_get(s):
    r = s.get(f"{API}/pools/XIDR-USDC", timeout=20)
    assert r.status_code == 200
    j = r.json()
    assert j["id"] == "XIDR-USDC"
    assert j["pair"] == "XIDR/USDC"


def test_pool_get_404(s):
    r = s.get(f"{API}/pools/UNKNOWN-POOL", timeout=20)
    assert r.status_code == 404


def test_pool_chart_7d(s):
    r = s.get(f"{API}/pools/XIDR-USDC/chart?range=7d", timeout=20)
    assert r.status_code == 200
    j = r.json()
    assert j["range"] == "7d"
    assert len(j["series"]) == 168
    sample = j["series"][0]
    assert "t" in sample and "tvl" in sample and "volume" in sample


# --- Quote ------------------------------------------------------------------
def test_quote_valid(s):
    r = s.post(f"{API}/quote", json={
        "from_asset": "XIDR", "to_asset": "USDC", "amount": 1_000_000, "slippage_bps": 50,
    }, timeout=20)
    assert r.status_code == 200
    q = r.json()
    for k in ("quote_id", "to_amount", "rate", "spread_bps", "protocol_fee_bps", "expires_at", "min_output"):
        assert k in q
    assert q["from_amount"] == 1_000_000
    assert q["to_amount"] > 0
    assert q["min_output"] <= q["to_amount"]
    assert q["spread_bps"] == 18
    assert q["protocol_fee_bps"] == 5


def test_quote_same_asset(s):
    r = s.post(f"{API}/quote", json={"from_asset": "XIDR", "to_asset": "XIDR", "amount": 1000}, timeout=20)
    assert r.status_code == 400


def test_quote_unsupported(s):
    r = s.post(f"{API}/quote", json={"from_asset": "ZZZ", "to_asset": "USDC", "amount": 1000}, timeout=20)
    assert r.status_code == 400


def test_quote_zero_amount(s):
    r = s.post(f"{API}/quote", json={"from_asset": "XIDR", "to_asset": "USDC", "amount": 0}, timeout=20)
    assert r.status_code == 400


# --- Swap -------------------------------------------------------------------
def test_swap_flow(s):
    q = s.post(f"{API}/quote", json={
        "from_asset": "XIDR", "to_asset": "USDC", "amount": 500_000, "slippage_bps": 50,
    }, timeout=20).json()
    r = s.post(f"{API}/swap", json={"quote_id": q["quote_id"], "wallet": "TEST_WALLET_12345"}, timeout=20)
    assert r.status_code == 200, r.text
    tx = r.json()
    assert tx["status"] == "confirmed"
    assert tx["tx_hash"].startswith("0x")
    assert tx["explorer_url"].startswith("https://solscan.io/tx/")

    # GET tx by hash
    r2 = s.get(f"{API}/transactions/{tx['tx_hash']}", timeout=20)
    assert r2.status_code == 200
    assert r2.json()["tx_hash"] == tx["tx_hash"]


def test_swap_missing_quote(s):
    r = s.post(f"{API}/swap", json={"quote_id": "nonexistent-id-zzz", "wallet": "TEST_WALLET_12345"}, timeout=20)
    assert r.status_code == 404


def test_swap_expired_quote(s):
    q = s.post(f"{API}/quote", json={
        "from_asset": "XIDR", "to_asset": "USDC", "amount": 100_000,
    }, timeout=20).json()
    time.sleep(16)
    r = s.post(f"{API}/swap", json={"quote_id": q["quote_id"], "wallet": "TEST_WALLET_12345"}, timeout=20)
    assert r.status_code in (404, 410)


# --- Transactions -----------------------------------------------------------
def test_transactions_list(s):
    r = s.get(f"{API}/transactions", timeout=20)
    assert r.status_code == 200
    j = r.json()
    assert "transactions" in j
    assert isinstance(j["transactions"], list)
    assert j["count"] >= 1


def test_transactions_filter_status(s):
    r = s.get(f"{API}/transactions?status=confirmed", timeout=20)
    assert r.status_code == 200
    for tx in r.json()["transactions"]:
        assert tx["status"] == "confirmed"


def test_transactions_filter_pair(s):
    r = s.get(f"{API}/transactions?pair=XIDR/USDC", timeout=20)
    assert r.status_code == 200
    for tx in r.json()["transactions"]:
        assert {tx["from_asset"], tx["to_asset"]} == {"XIDR", "USDC"}


def test_transaction_404(s):
    r = s.get(f"{API}/transactions/0xdeadbeef", timeout=20)
    assert r.status_code == 404


# --- LP positions -----------------------------------------------------------
def test_lp_position_lifecycle(s):
    wallet = "TEST_LP_WALLET_99"
    pool_before = s.get(f"{API}/pools/XIDR-USDC", timeout=20).json()
    tvl_before = pool_before["tvl"]

    r = s.post(f"{API}/lp/positions", json={
        "wallet": wallet, "pool_id": "XIDR-USDC", "amount_base": 1_000_000, "amount_quote": 63.2,
    }, timeout=20)
    assert r.status_code == 200, r.text
    pos = r.json()
    assert pos["wallet"] == wallet
    assert pos["pool_id"] == "XIDR-USDC"
    pid = pos["id"]

    pool_after = s.get(f"{API}/pools/XIDR-USDC", timeout=20).json()
    assert pool_after["tvl"] > tvl_before  # TVL incremented

    r2 = s.get(f"{API}/lp/positions?wallet={wallet}", timeout=20)
    assert r2.status_code == 200
    positions = r2.json()["positions"]
    assert any(p["id"] == pid for p in positions)
    p = next(p for p in positions if p["id"] == pid)
    assert "earned_fees_usd" in p

    r3 = s.delete(f"{API}/lp/positions/{pid}", timeout=20)
    assert r3.status_code == 200
    assert r3.json()["status"] == "withdrawn"

    r4 = s.get(f"{API}/lp/positions?wallet={wallet}", timeout=20)
    assert all(p["id"] != pid for p in r4.json()["positions"])


# --- Status -----------------------------------------------------------------
def test_status(s):
    r = s.get(f"{API}/status", timeout=20)
    assert r.status_code == 200
    j = r.json()
    assert j["overall_status"] == "operational"
    assert len(j["components"]) == 7
    assert isinstance(j["incidents"], list)
    assert len(j["incidents"]) >= 1
