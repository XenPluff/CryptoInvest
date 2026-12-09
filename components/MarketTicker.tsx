"use client";

import { useEffect, useRef } from "react";
import { useTranslation } from "@/lib/i18n";
import styles from "./market-ticker.module.css";

const TRADINGVIEW_SYMBOLS = [
  { proName: "BINANCE:BTCUSDT", title: "Bitcoin" },
  { proName: "BINANCE:ETHUSDT", title: "Ethereum" },
  { proName: "BINANCE:SOLUSDT", title: "Solana" },
  { proName: "BINANCE:BNBUSDT", title: "BNB" },
  { proName: "CRYPTOCAP:USDT", title: "Tether" },
];

export default function MarketTicker() {
  const { t } = useTranslation();
  const widgetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = widgetRef.current;
    if (!container) return;

    container.replaceChildren();
    const script = document.createElement("script");
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js";
    script.async = true;
    script.type = "text/javascript";
    script.text = JSON.stringify({
      symbols: TRADINGVIEW_SYMBOLS,
      showSymbolLogo: true,
      isTransparent: true,
      displayMode: "regular",
      colorTheme: "dark",
      locale: "en",
    });
    container.appendChild(script);

    return () => {
      container.replaceChildren();
    };
  }, []);

  return (
    <section className={styles.band} aria-label={t("Market insights")} dir="ltr">
      <div className="container market-inner">
        <div className="market-label">
          <span>
            {t("MARKET INSIGHTS")}
            <strong className={styles.status}>
              {t("Market data by TradingView")}
            </strong>
          </span>
        </div>
        <div
          className={styles.widget}
          ref={widgetRef}
          aria-label={t("Live cryptocurrency market prices")}
        />
      </div>
    </section>
  );
}
