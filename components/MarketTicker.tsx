"use client";

import { useEffect, useRef } from "react";
import styles from "./market-ticker.module.css";

const TRADINGVIEW_SYMBOLS = [
  { proName: "BINANCE:BTCUSDT", title: "Bitcoin" },
  { proName: "BINANCE:ETHUSDT", title: "Ethereum" },
  { proName: "BINANCE:SOLUSDT", title: "Solana" },
  { proName: "BINANCE:BNBUSDT", title: "BNB" },
  { proName: "CRYPTOCAP:USDT", title: "Tether" },
];

export default function MarketTicker() {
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
    <section className={styles.band} aria-label="Live cryptocurrency prices" dir="ltr">
      <div className="container market-inner">
        <div
          className={styles.widget}
          ref={widgetRef}
          aria-label="Automatically scrolling live cryptocurrency prices"
        />
      </div>
    </section>
  );
}
