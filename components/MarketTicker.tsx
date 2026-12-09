"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "@/lib/i18n";
import styles from "./market-ticker.module.css";

type MarketAsset = {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number | null;
};

type MarketSnapshot = {
  assets: MarketAsset[];
  updatedAt: string;
  source: string;
  stale: boolean;
};

type MarketState = {
  assets: MarketAsset[];
  updatedAt: string | null;
  loading: boolean;
  stale: boolean;
  error: boolean;
};

const INITIAL_STATE: MarketState = {
  assets: [],
  updatedAt: null,
  loading: true,
  stale: false,
  error: false,
};

const assetPresentation: Record<string, { icon: string; className: string }> = {
  bitcoin: { icon: "₿", className: "coin-btc" },
  ethereum: { icon: "◆", className: "coin-eth" },
  solana: { icon: "◎", className: "coin-sol" },
  binancecoin: { icon: "◆", className: "coin-bnb" },
  tether: { icon: "₮", className: "coin-usdt" },
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: price < 1 ? 3 : 2,
    maximumFractionDigits: price < 1 ? 5 : 2,
  }).format(price);
}

function formatChange(change: number | null) {
  if (change === null || !Number.isFinite(change)) return "—";
  return `${change > 0 ? "+" : ""}${change.toFixed(2)}%`;
}

export default function MarketTicker() {
  const { t } = useTranslation();
  const [market, setMarket] = useState<MarketState>(INITIAL_STATE);

  useEffect(() => {
    let active = true;
    let controller: AbortController | null = null;

    const refresh = async () => {
      controller?.abort();
      controller = new AbortController();

      try {
        const response = await fetch("/api/markets?currency=USD", {
          cache: "no-store",
          signal: controller.signal,
          headers: { accept: "application/json" },
        });
        if (!response.ok) throw new Error(`Market request failed (${response.status})`);

        const snapshot = (await response.json()) as MarketSnapshot;
        if (!Array.isArray(snapshot.assets) || snapshot.assets.length === 0) {
          throw new Error("CoinGecko returned no assets");
        }

        const validAssets = snapshot.assets.filter(
          (asset) =>
            typeof asset.price === "number" &&
            Number.isFinite(asset.price) &&
            asset.price >= 0,
        );
        if (validAssets.length === 0) {
          throw new Error("CoinGecko returned no valid prices");
        }

        if (active) {
          setMarket({
            assets: validAssets,
            updatedAt: snapshot.updatedAt,
            loading: false,
            stale: Boolean(snapshot.stale),
            error: false,
          });
        }
      } catch (error) {
        if (!active || (error instanceof Error && error.name === "AbortError")) return;
        setMarket((current) => ({
          ...current,
          loading: false,
          stale: current.assets.length > 0,
          error: current.assets.length === 0,
        }));
      }
    };

    void refresh();
    const interval = window.setInterval(() => {
      if (!document.hidden) void refresh();
    }, 60_000);
    const onVisibilityChange = () => {
      if (!document.hidden) void refresh();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      active = false;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      controller?.abort();
    };
  }, []);

  const repeatedAssets = market.assets.length > 0
    ? [...market.assets, ...market.assets]
    : [];

  return (
    <section className={styles.band} aria-label={t("Live cryptocurrency prices")} dir="ltr">
      <div className={`container ${styles.inner}`}>
        {market.assets.length > 0 ? (
          <div className={styles.viewport}>
            <div className={styles.track}>
              {repeatedAssets.map((asset, index) => {
                const presentation = assetPresentation[asset.id] ?? {
                  icon: asset.symbol.slice(0, 1),
                  className: "",
                };
                const changeClass =
                  asset.change24h === null
                    ? ""
                    : asset.change24h >= 0
                      ? "positive"
                      : "negative";

                return (
                  <div
                    className={styles.asset}
                    key={`${asset.id}-${index}`}
                    aria-hidden={index >= market.assets.length}
                  >
                    <span className={`coin-icon ${presentation.className}`} aria-hidden="true">
                      {presentation.icon}
                    </span>
                    <div className={styles.details}>
                      <span className="asset-name">{asset.name} <small>{asset.symbol}</small></span>
                      <div className="asset-price">
                        <strong>{formatPrice(asset.price)}</strong>
                        <small className={changeClass}>{formatChange(asset.change24h)}</small>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <p className={styles.message} role="status">
            {market.loading
              ? t("Fetching the latest available prices…")
              : t("Live prices are temporarily unavailable.")}
          </p>
        )}
        <span className={styles.srOnly} role="status" aria-live="polite">
          {market.error
            ? t("CoinGecko market data unavailable")
            : market.stale
              ? t("Showing last available CoinGecko prices")
              : market.updatedAt
                ? `${t("Prices by CoinGecko")}. ${market.updatedAt}`
                : t("Loading CoinGecko prices")}
        </span>
      </div>
    </section>
  );
}
