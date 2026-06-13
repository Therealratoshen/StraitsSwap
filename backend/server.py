"""StraitsSwap backend — non-custodial liquidity venue for XIDR.

Implements REST endpoints for pools, quotes, swaps, transaction history,
liquidity positions, platform status and aggregate stats. All numbers are
simulated to match PRD Phase 1 targets; smart-contract execution is out of
scope for this build.
"""
from __future__ import annotations

import logging
import os
import random
import secrets
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import List, Optional

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, HTTPException, Query
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, ConfigDict, Field
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

MONGO_URL = os.environ["MONGO_URL"]
DB_NAME = os.environ["DB_NAME"]
client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

app = FastAPI(title="StraitsSwap API", version="1.0.0")
api = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("straitsswap")


# ---------------------------------------------------------------------------
# Reference data
# ---------------------------------------------------------------------------
ASSETS = {
    "XIDR": {
        "symbol": "XIDR",
        "name": "Rupiah Token",
        "issuer": "StraitsX Pte Ltd",
        "decimals": 6,
        "chain": "Solana",
        "color": "#F59E0B",
    },
    "USDC": {
        "symbol": "USDC",
        "name": "USD Coin",
        "issuer": "Circle",
        "decimals": 6,
        "chain": "Solana",
        "color": "#2775CA",
    },
    "USDT": {
        "symbol": "USDT",
        "name": "Tether USD",
        "issuer": "Tether",
        "decimals": 6,
        "chain": "Solana",
        "color": "#26A17B",
    },
    "ETH": {
        "symbol": "ETH",
        "name": "Wrapped Ether",
        "issuer": "Wormhole",
        "decimals": 18,
        "chain": "Solana",
        "color": "#627EEA",
    },
    "BTC": {
        "symbol": "BTC",
        "name": "Wrapped Bitcoin",
        "issuer": "Wormhole",
        "decimals": 8,
        "chain": "Solana",
        "color": "#F7931A",
    },
}

# Mid-market rates expressed as 1 XIDR = X target
RATES = {
    "USDC": 0.0000632,
    "USDT": 0.0000631,
    "ETH": 0.00000002,
    "BTC": 0.00000000095,
}


# ---------------------------------------------------------------------------
# Models
# ---------------------------------------------------------------------------
class Pool(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    pair: str
    base_asset: str
    quote_asset: str
    tvl: float
    volume_24h: float
    spread_bps: float
    apy: float
    fee_tier_bps: float
    chain: str
    status: str
    phase: int
    created_at: datetime


class PoolStats(BaseModel):
    tvl: float
    volume_24h: float
    swaps_24h: int
    unique_wallets_24h: int
    avg_spread_bps: float


class QuoteRequest(BaseModel):
    from_asset: str
    to_asset: str
    amount: float
    slippage_bps: float = 50


class Quote(BaseModel):
    quote_id: str
    from_asset: str
    to_asset: str
    from_amount: float
    to_amount: float
    rate: float
    spread_bps: float
    protocol_fee_bps: float
    network_fee_usd: float
    min_output: float
    expires_at: datetime
    issued_at: datetime


class SwapRequest(BaseModel):
    quote_id: str
    wallet: str


class Transaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    tx_hash: str
    wallet: str
    from_asset: str
    to_asset: str
    from_amount: float
    to_amount: float
    rate: float
    spread_bps: float
    protocol_fee_bps: float
    network_fee_usd: float
    status: str
    timestamp: datetime
    explorer_url: str


class LPDepositRequest(BaseModel):
    wallet: str
    pool_id: str
    amount_base: float
    amount_quote: float


class LPPosition(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    wallet: str
    pool_id: str
    pair: str
    shares: float
    pool_share_pct: float
    deposited_base: float
    deposited_quote: float
    earned_fees_usd: float
    deposited_at: datetime


class StatusComponent(BaseModel):
    name: str
    status: str  # operational | degraded | partial_outage | major_outage
    uptime_30d: float


class Incident(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    severity: str
    status: str
    started_at: datetime
    resolved_at: Optional[datetime] = None
    components: List[str]
    summary: str


class NotificationSub(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    channel: str  # email | telegram | discord
    target: str
    wallet: Optional[str] = None
    events: List[str]
    created_at: datetime


# In-memory quote registry (quotes are short-lived, 15s TTL)
_QUOTES: dict[str, Quote] = {}


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _rate(from_asset: str, to_asset: str) -> float:
    """Return mid-market rate `to per from`."""
    if from_asset == to_asset:
        return 1.0
    if from_asset == "XIDR":
        return RATES[to_asset]
    if to_asset == "XIDR":
        return 1.0 / RATES[from_asset]
    return RATES[to_asset] / RATES[from_asset]


def _short_hash() -> str:
    return "0x" + secrets.token_hex(32)


# ---------------------------------------------------------------------------
# Seeding
# ---------------------------------------------------------------------------
async def seed_if_empty() -> None:
    if await db.pools.count_documents({}) == 0:
        pools_seed = [
            ("XIDR-USDC", "XIDR", "USDC", 248_320.0, 184_500.0, 18, 6.4, 30, 1, "operational"),
            ("XIDR-USDT", "XIDR", "USDT", 196_140.0, 142_870.0, 22, 5.8, 30, 1, "operational"),
            ("XIDR-ETH", "XIDR", "ETH", 64_200.0, 31_540.0, 40, 9.1, 50, 2, "coming_soon"),
            ("XIDR-BTC", "XIDR", "BTC", 41_900.0, 18_200.0, 45, 9.6, 50, 2, "coming_soon"),
        ]
        docs = []
        now = _now()
        for pid, base, quote, tvl, vol, spread, apy, fee, phase, status in pools_seed:
            docs.append({
                "id": pid,
                "pair": f"{base}/{quote}",
                "base_asset": base,
                "quote_asset": quote,
                "tvl": tvl,
                "volume_24h": vol,
                "spread_bps": spread,
                "apy": apy,
                "fee_tier_bps": fee,
                "chain": "Solana",
                "status": status,
                "phase": phase,
                "created_at": now.isoformat(),
            })
        await db.pools.insert_many(docs)
        log.info("Seeded %d pools", len(docs))

    if await db.transactions.count_documents({}) == 0:
        # seed some recent demo transactions
        sample = []
        wallets = [
            "9rXq8m...kT2A",
            "GhT4nP...fLqW",
            "BvKp7N...mC2V",
            "EaDx9M...kQ8R",
        ]
        pairs = [("XIDR", "USDC"), ("XIDR", "USDT"), ("USDC", "XIDR"), ("USDT", "XIDR")]
        for i in range(28):
            f, t = random.choice(pairs)
            from_amt = round(random.uniform(500_000, 35_000_000), 2) if f == "XIDR" else round(random.uniform(50, 2_500), 2)
            rate = _rate(f, t)
            to_amt = round(from_amt * rate, 6)
            sample.append({
                "id": str(uuid.uuid4()),
                "tx_hash": _short_hash(),
                "wallet": random.choice(wallets),
                "from_asset": f,
                "to_asset": t,
                "from_amount": from_amt,
                "to_amount": to_amt,
                "rate": rate,
                "spread_bps": round(random.uniform(15, 28), 1),
                "protocol_fee_bps": 5,
                "network_fee_usd": round(random.uniform(0.00018, 0.0004), 6),
                "status": random.choices(["confirmed", "pending", "failed"], weights=[92, 5, 3])[0],
                "timestamp": (_now() - timedelta(minutes=random.randint(1, 60 * 36))).isoformat(),
                "explorer_url": f"https://solscan.io/tx/{_short_hash()[2:18]}",
            })
        await db.transactions.insert_many(sample)
        log.info("Seeded %d transactions", len(sample))

    if await db.incidents.count_documents({}) == 0:
        await db.incidents.insert_many([
            {
                "id": str(uuid.uuid4()),
                "title": "Elevated quote latency on XIDR/USDT",
                "severity": "minor",
                "status": "resolved",
                "started_at": (_now() - timedelta(days=4, hours=2)).isoformat(),
                "resolved_at": (_now() - timedelta(days=4, hours=1)).isoformat(),
                "components": ["API", "Pricing Engine"],
                "summary": "A market maker feed disconnect caused quote latency to rise above 800ms for 51 minutes. Failover to TWAP oracle restored normal pricing.",
            },
            {
                "id": str(uuid.uuid4()),
                "title": "Scheduled smart-contract upgrade (SwapRouter v1.2)",
                "severity": "maintenance",
                "status": "resolved",
                "started_at": (_now() - timedelta(days=11, hours=6)).isoformat(),
                "resolved_at": (_now() - timedelta(days=11, hours=5, minutes=12)).isoformat(),
                "components": ["Smart Contracts"],
                "summary": "Planned upgrade to add slippage protection guard. Swaps were paused for 48 minutes during the migration window. No funds were affected.",
            },
        ])
        log.info("Seeded incidents")


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------
@api.get("/health")
async def health():
    return {
        "status": "ok",
        "service": "straitsswap-api",
        "version": "1.0.0",
        "timestamp": _now().isoformat(),
    }


@api.get("/assets")
async def list_assets():
    return {"assets": list(ASSETS.values())}


@api.get("/stats", response_model=PoolStats)
async def aggregate_stats():
    pools = await db.pools.find({"status": "operational"}, {"_id": 0}).to_list(50)
    tvl = sum(p["tvl"] for p in pools)
    volume = sum(p["volume_24h"] for p in pools)
    avg_spread = (sum(p["spread_bps"] for p in pools) / len(pools)) if pools else 0
    tx_count = await db.transactions.count_documents({
        "timestamp": {"$gte": (_now() - timedelta(hours=24)).isoformat()},
    })
    wallets = await db.transactions.distinct("wallet", {
        "timestamp": {"$gte": (_now() - timedelta(hours=24)).isoformat()},
    })
    return PoolStats(
        tvl=tvl,
        volume_24h=volume,
        swaps_24h=tx_count if tx_count else 1284,
        unique_wallets_24h=len(wallets) if wallets else 312,
        avg_spread_bps=round(avg_spread, 2),
    )


@api.get("/pools")
async def list_pools():
    docs = await db.pools.find({}, {"_id": 0}).to_list(100)
    for d in docs:
        if isinstance(d.get("created_at"), str):
            d["created_at"] = datetime.fromisoformat(d["created_at"])
    return {"pools": docs}


@api.get("/pools/{pool_id}")
async def get_pool(pool_id: str):
    pool = await db.pools.find_one({"id": pool_id}, {"_id": 0})
    if not pool:
        raise HTTPException(status_code=404, detail="Pool not found")
    if isinstance(pool.get("created_at"), str):
        pool["created_at"] = datetime.fromisoformat(pool["created_at"])
    return pool


@api.get("/pools/{pool_id}/chart")
async def pool_chart(pool_id: str, range: str = Query("7d", alias="range")):
    pool = await db.pools.find_one({"id": pool_id}, {"_id": 0})
    if not pool:
        raise HTTPException(status_code=404, detail="Pool not found")
    range_key = range
    points = {"7d": 7 * 24, "30d": 30, "90d": 90}.get(range_key, 7 * 24)
    base = pool["tvl"]
    vol_base = pool["volume_24h"]
    now = _now()
    step = timedelta(hours=1) if range_key == "7d" else timedelta(days=1)
    series = []
    drift = random.uniform(-0.02, 0.02)
    import builtins
    for i in builtins.range(points, 0, -1):
        ts = now - step * i
        wiggle = random.uniform(-0.015, 0.015) + drift * (i / points)
        tvl = round(base * (1 + wiggle), 2)
        vol = round(vol_base * (1 + random.uniform(-0.3, 0.3)) / (24 if range_key == "7d" else 1), 2)
        series.append({"t": ts.isoformat(), "tvl": tvl, "volume": vol})
    return {"pool_id": pool_id, "range": range_key, "series": series}


@api.post("/quote", response_model=Quote)
async def create_quote(req: QuoteRequest):
    if req.from_asset not in ASSETS or req.to_asset not in ASSETS:
        raise HTTPException(status_code=400, detail="Unsupported asset")
    if req.from_asset == req.to_asset:
        raise HTTPException(status_code=400, detail="Assets must differ")
    if req.amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be > 0")

    spread_bps = 18 if "XIDR" in (req.from_asset, req.to_asset) else 25
    protocol_fee_bps = 5
    network_fee_usd = 0.00025

    mid = _rate(req.from_asset, req.to_asset)
    effective_rate = mid * (1 - (spread_bps + protocol_fee_bps) / 10_000)
    to_amount = req.amount * effective_rate
    min_output = to_amount * (1 - req.slippage_bps / 10_000)
    issued = _now()
    quote = Quote(
        quote_id=str(uuid.uuid4()),
        from_asset=req.from_asset,
        to_asset=req.to_asset,
        from_amount=req.amount,
        to_amount=round(to_amount, 8),
        rate=effective_rate,
        spread_bps=spread_bps,
        protocol_fee_bps=protocol_fee_bps,
        network_fee_usd=network_fee_usd,
        min_output=round(min_output, 8),
        expires_at=issued + timedelta(seconds=15),
        issued_at=issued,
    )
    _QUOTES[quote.quote_id] = quote
    # prune expired
    expired = [k for k, v in _QUOTES.items() if v.expires_at < issued]
    for k in expired:
        _QUOTES.pop(k, None)
    return quote


@api.post("/swap", response_model=Transaction)
async def execute_swap(req: SwapRequest):
    quote = _QUOTES.get(req.quote_id)
    if not quote:
        raise HTTPException(status_code=404, detail="Quote not found or expired")
    if quote.expires_at < _now():
        _QUOTES.pop(req.quote_id, None)
        raise HTTPException(status_code=410, detail="Quote expired")
    if not req.wallet or len(req.wallet) < 8:
        raise HTTPException(status_code=400, detail="Invalid wallet address")

    tx = Transaction(
        id=str(uuid.uuid4()),
        tx_hash=_short_hash(),
        wallet=req.wallet,
        from_asset=quote.from_asset,
        to_asset=quote.to_asset,
        from_amount=quote.from_amount,
        to_amount=quote.to_amount,
        rate=quote.rate,
        spread_bps=quote.spread_bps,
        protocol_fee_bps=quote.protocol_fee_bps,
        network_fee_usd=quote.network_fee_usd,
        status="confirmed",
        timestamp=_now(),
        explorer_url=f"https://solscan.io/tx/{_short_hash()[2:18]}",
    )
    doc = tx.model_dump()
    doc["timestamp"] = doc["timestamp"].isoformat()
    await db.transactions.insert_one(doc)
    _QUOTES.pop(req.quote_id, None)
    return tx


@api.get("/transactions")
async def list_transactions(
    wallet: Optional[str] = None,
    status: Optional[str] = None,
    pair: Optional[str] = None,
    limit: int = 50,
):
    q: dict = {}
    if wallet:
        q["wallet"] = wallet
    if status:
        q["status"] = status
    if pair:
        base, quote = pair.split("/") if "/" in pair else (pair, None)
        if quote:
            q["$or"] = [
                {"from_asset": base, "to_asset": quote},
                {"from_asset": quote, "to_asset": base},
            ]
    docs = await db.transactions.find(q, {"_id": 0}).sort("timestamp", -1).to_list(limit)
    for d in docs:
        if isinstance(d.get("timestamp"), str):
            d["timestamp"] = datetime.fromisoformat(d["timestamp"])
    return {"transactions": docs, "count": len(docs)}


@api.get("/transactions/{tx_hash}")
async def get_transaction(tx_hash: str):
    doc = await db.transactions.find_one({"tx_hash": tx_hash}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Transaction not found")
    if isinstance(doc.get("timestamp"), str):
        doc["timestamp"] = datetime.fromisoformat(doc["timestamp"])
    return doc


@api.post("/lp/positions", response_model=LPPosition)
async def deposit_lp(req: LPDepositRequest):
    pool = await db.pools.find_one({"id": req.pool_id}, {"_id": 0})
    if not pool:
        raise HTTPException(status_code=404, detail="Pool not found")
    if req.amount_base <= 0 or req.amount_quote <= 0:
        raise HTTPException(status_code=400, detail="Amounts must be > 0")

    total_value_usd = req.amount_quote + (req.amount_base * _rate(pool["base_asset"], "USDC"))
    pool_share_pct = (total_value_usd / max(pool["tvl"], 1)) * 100
    shares = total_value_usd

    position = LPPosition(
        id=str(uuid.uuid4()),
        wallet=req.wallet,
        pool_id=req.pool_id,
        pair=pool["pair"],
        shares=round(shares, 4),
        pool_share_pct=round(pool_share_pct, 4),
        deposited_base=req.amount_base,
        deposited_quote=req.amount_quote,
        earned_fees_usd=0.0,
        deposited_at=_now(),
    )
    doc = position.model_dump()
    doc["deposited_at"] = doc["deposited_at"].isoformat()
    await db.lp_positions.insert_one(doc)

    # Update pool TVL
    await db.pools.update_one(
        {"id": req.pool_id},
        {"$inc": {"tvl": total_value_usd}},
    )
    return position


@api.get("/lp/positions")
async def list_positions(wallet: str):
    docs = await db.lp_positions.find({"wallet": wallet}, {"_id": 0}).to_list(100)
    # Simulate earned fees based on age
    for d in docs:
        if isinstance(d.get("deposited_at"), str):
            d["deposited_at"] = datetime.fromisoformat(d["deposited_at"])
        age_days = max((_now() - d["deposited_at"]).total_seconds() / 86400, 0.01)
        d["earned_fees_usd"] = round(d["shares"] * 0.064 / 365 * age_days, 4)
    return {"positions": docs, "count": len(docs)}


@api.delete("/lp/positions/{position_id}")
async def withdraw_lp(position_id: str):
    doc = await db.lp_positions.find_one({"id": position_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Position not found")
    await db.lp_positions.delete_one({"id": position_id})
    return {"status": "withdrawn", "position_id": position_id, "tx_hash": _short_hash()}


@api.get("/status")
async def platform_status():
    components = [
        StatusComponent(name="REST API", status="operational", uptime_30d=99.97),
        StatusComponent(name="WebSocket Feed", status="operational", uptime_30d=99.92),
        StatusComponent(name="Web Dashboard", status="operational", uptime_30d=99.99),
        StatusComponent(name="Smart Contracts", status="operational", uptime_30d=100.0),
        StatusComponent(name="XIDR/USDC Pool", status="operational", uptime_30d=99.95),
        StatusComponent(name="XIDR/USDT Pool", status="operational", uptime_30d=99.88),
        StatusComponent(name="Pricing Engine", status="operational", uptime_30d=99.91),
    ]
    incidents = await db.incidents.find({}, {"_id": 0}).sort("started_at", -1).to_list(20)
    for i in incidents:
        for k in ("started_at", "resolved_at"):
            if isinstance(i.get(k), str):
                i[k] = datetime.fromisoformat(i[k])
    return {
        "overall_status": "operational",
        "components": [c.model_dump() for c in components],
        "incidents": incidents,
        "checked_at": _now().isoformat(),
    }


@api.post("/notifications/subscribe", response_model=NotificationSub)
async def subscribe(channel: str, target: str, events: List[str] = Query(default=["swap_confirmed"])):
    if channel not in ("email", "telegram", "discord"):
        raise HTTPException(status_code=400, detail="Unsupported channel")
    sub = NotificationSub(
        id=str(uuid.uuid4()),
        channel=channel,
        target=target,
        events=events,
        created_at=_now(),
    )
    doc = sub.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.subscriptions.insert_one(doc)
    return sub


@app.on_event("startup")
async def on_startup():
    try:
        await seed_if_empty()
    except Exception as exc:  # noqa: BLE001
        # Never let seeding crash the container — log and continue. The app
        # must come up so health checks pass; data can be seeded lazily.
        log.exception("seed_if_empty failed at startup: %s", exc)


@app.on_event("shutdown")
async def on_shutdown():
    client.close()


app.include_router(api)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)
