"use client";

import { useEffect, useRef } from "react";
import styles from "./market-ticker.module.css";

const TRADINGVIEW_SYMBOLS = [
  "BINANCE:BTCUSDT",
  "BINANCE:ETHUSDT",
  "BINANCE:SOLUSDT",
  "BINANCE:BNBUSDT",
  "CRYPTOCAP:USDT",
];

export default function MarketTicker() {
  const widgetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = widgetRef.current;
    if (!container) return;

    container.replaceChildren();

    // TradingView's current Ticker Tape web component scrolls horizontally
    // without requiring the visitor to interact with it.
    const ticker = document.createElement("tv-ticker-tape");
    ticker.setAttribute("symbols", TRADINGVIEW_SYMBOLS.join(","));
    ticker.setAttribute("direction", "horizontal");
    ticker.setAttribute("item-size", "normal");
    container.appendChild(ticker);

    const script = document.createElement("script");
    script.type = "module";
    script.src = "https://www.tradingview-widget.com/w/en/tv-ticker-tape.js";
    document.head.appendChild(script);

    return () => {
      container.replaceChildren();
      // Keep the shared module script in the document; removing it can
      // interrupt another mounted instance during client-side navigation.
    };
  }, []);

  return (
    <section className={styles.band} aria-label="Live cryptocurrency prices" dir="ltr">
      <div className="container market-inner">
        <div
          className={styles.widget}
          ref={widgetRef}
          aria-label="Automatically scrolling live cryptocurrency market prices"
        />
      </div>
    </section>
  );
}
