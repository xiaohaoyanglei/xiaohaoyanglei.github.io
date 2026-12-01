"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "./i18n";
import { locales } from "./i18n";
import { useLocale } from "./locale";
import { strings } from "./strings";
import { ANALYTICS_URLS } from "./visitor-map-config";
import { MAP_HEIGHT, MAP_WIDTH } from "./visitor-map-projection";
import { clusterVisitorLocations } from "./visitor-map-clusters";
import { loadVisitorStatistics } from "./visitor-map-client";
import type { DetectedLocation, VisitorStats } from "./visitor-map-data";
import "./visitor-map.css";

type Status = "loading" | "ready" | "error" | "unconfigured";

function shouldRecordVisit(): boolean {
  const hostname = window.location.hostname;
  const local = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[?::1\]?)$/.test(hostname) || hostname.endsWith(".localhost");
  return !local || new URLSearchParams(window.location.search).get("visitor-test") === "1";
}

function countryName(code: string | null, stats: VisitorStats | null, locale: Locale): string {
  if (!code || code === "XX") return strings[locale].map.unknown;
  // The statistics service names countries in English only.
  const supplied = locale === "en" ? stats?.countries.find((country) => country.code === code)?.name : null;
  if (supplied) return supplied;
  try { return new Intl.DisplayNames([locales[locale].htmlLang], { type: "region" }).of(code) ?? code; }
  catch { return code; }
}

/** "City, Region, Country" in English; from large to small in Chinese, as addresses are written there. */
function locationName(location: DetectedLocation, stats: VisitorStats | null, locale: Locale): string {
  const parts = [...new Set([location.city, location.region, countryName(location.country, stats, locale)].filter(Boolean))];
  return locale === "zh" ? parts.reverse().join(" · ") : parts.join(", ");
}

function readableDate(value: string | null, locale: Locale): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  return new Intl.DateTimeFormat(locales[locale].htmlLang, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}

const formatCount = (count: number) => new Intl.NumberFormat("en").format(count);

export default function VisitorMap() {
  const { locale, s } = useLocale();
  const m = s.map;
  const [status, setStatus] = useState<Status>(ANALYTICS_URLS.some((base) => base.trim()) ? "loading" : "unconfigured");
  const [stats, setStats] = useState<VisitorStats | null>(null);
  const [detected, setDetected] = useState<DetectedLocation | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const hoverCloseRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tooltipOffsetRef = useRef(0);
  const [tooltipOffset, setTooltipOffset] = useState(0);
  const [mapLayout, setMapLayout] = useState({ width: MAP_WIDTH });

  function cancelHoverClose() {
    if (hoverCloseRef.current !== null) clearTimeout(hoverCloseRef.current);
    hoverCloseRef.current = null;
  }

  useEffect(() => () => cancelHoverClose(), []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const update = () => setMapLayout({
      width: map.getBoundingClientRect().width,
    });
    const observer = new ResizeObserver(update);
    observer.observe(map);
    window.addEventListener("resize", update);
    update();
    return () => { observer.disconnect(); window.removeEventListener("resize", update); };
  }, []);

  useEffect(() => {
    if (!ANALYTICS_URLS.some((base) => base.trim())) return;
    let disposed = false;
    const load = loadVisitorStatistics(ANALYTICS_URLS, shouldRecordVisit());
    load.then((result) => {
      if (disposed) return;
      setStats(result.stats);
      setDetected(result.detectedLocation);
      setStatus("ready");
    }).catch(() => { if (!disposed) setStatus("error"); });
    return () => { disposed = true; };
  }, [attempt]);

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") setAttempt((value) => value + 1);
    };
    const restore = (event: PageTransitionEvent) => { if (event.persisted) refresh(); };
    const interval = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", restore);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pageshow", restore);
    };
  }, []);

  useEffect(() => {
    const dismiss = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Element && !target.closest(".visitor-marker")) setSelectedId(null);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);

  const activeId = hoveredId ?? selectedId;
  // A just-recorded visit can be milliseconds ahead of the visitor's clock.
  // Advance with wall time while never labelling that newest visit as old.
  const referenceTime = Math.max(Date.now(), Date.parse(stats?.updatedAt ?? "") || 0);
  const points = useMemo(() => clusterVisitorLocations(stats?.locations ?? [], mapLayout.width), [stats, mapLayout]);
  useEffect(() => {
    const ids = new Set(points.map((point) => point.id));
    setHoveredId((id) => id && ids.has(id) ? id : null);
    setSelectedId((id) => id && ids.has(id) ? id : null);
  }, [points]);
  useLayoutEffect(() => {
    const reposition = () => {
      const tooltip = tooltipRef.current;
      if (!tooltip) return;
      const headerBottom = document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0;
      const topLimit = Math.max(12, headerBottom + 10);
      const marker = mapRef.current?.querySelector(".visitor-marker.is-active")?.getBoundingClientRect();
      if (marker && (marker.bottom < topLimit || marker.top > window.innerHeight)) {
        setHoveredId(null);
        setSelectedId(null);
        return;
      }
      const rect = tooltip.getBoundingClientRect();
      const naturalTop = rect.top - tooltipOffsetRef.current;
      const top = Math.max(topLimit, Math.min(naturalTop, window.innerHeight - rect.height - 12));
      const offset = top - naturalTop;
      tooltipOffsetRef.current = offset;
      setTooltipOffset(offset);
    };
    reposition();
    window.addEventListener("scroll", reposition, true);
    return () => window.removeEventListener("scroll", reposition, true);
  }, [activeId, points]);
  const started = readableDate(stats?.startedAt ?? null, locale);
  const countryCount = stats?.countries.filter((country) => country.views > 0).length ?? 0;

  function retry() {
    setStatus("loading");
    setAttempt((value) => value + 1);
  }

  return (
    <div className="visitor-section">
      <div className="visitor-summary" aria-label={m.summary} aria-busy={status === "loading"}>
        <div className="visitor-metric visitor-metric-total"><strong>{stats ? formatCount(stats.total) : "—"}</strong><span>{m.total}</span></div>
        <div className="visitor-metric"><strong>{stats ? formatCount(countryCount) : "—"}</strong><span>{m.countries}</span></div>
        <div className="visitor-metric"><strong>{stats ? formatCount(stats.unknown) : "—"}</strong><span>{m.unknown}</span></div>
      </div>

      <div className="visitor-map-frame" data-map-status={status}>
        <div ref={mapRef} className="visitor-world" role="group" aria-label={m.world} style={{ aspectRatio: `${MAP_WIDTH} / ${MAP_HEIGHT}` }}
          onPointerUp={(event) => {
            // Small dots remain distinct. A tap just beside one selects the
            // nearest dot without adding overlapping invisible hit rectangles.
            if (event.pointerType !== "touch" || (event.target instanceof Element && event.target.closest(".visitor-marker"))) return;
            const rect = event.currentTarget.getBoundingClientRect();
            let nearest: string | null = null;
            let distance = 18;
            for (const point of points) {
              const next = Math.hypot(event.clientX - rect.left - point.x / MAP_WIDTH * rect.width, event.clientY - rect.top - point.y / MAP_HEIGHT * rect.height);
              if (next < distance) { distance = next; nearest = point.id; }
            }
            setHoveredId(null);
            setSelectedId(nearest);
          }}>
          {/* The public-domain land layer and every marker use the same Miller projection. */}
          <img className="visitor-world-land" src="/world-land-dots.svg" width={MAP_WIDTH} height={MAP_HEIGHT} alt={m.land} draggable={false} />
          {points.map((location) => {
            const active = activeId === location.id;
            const lastSeen = location.lastSeen ? Date.parse(location.lastSeen) : Number.NaN;
            const age = referenceTime - lastSeen;
            const recent = Number.isFinite(age) && age >= 0 && age <= 24 * 60 * 60 * 1000;
            // Providers can return slightly different coordinates for the same
            // city. Preserve circle geometry, but show one summed detail row.
            const cityViews = new Map<string, number>();
            for (const entry of location.locations) {
              const name = locationName(entry, stats, locale);
              cityViews.set(name, (cityViews.get(name) ?? 0) + entry.views);
            }
            const cities = [...cityViews].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
            const grouped = cities.length > 1;
            const label = grouped ? m.nearby(cities.length) : cities[0][0];
            const breakdown = cities.map(([name, views]) => m.breakdownItem(name, formatCount(views))).join(m.breakdownJoin);
            const views = m.views(formatCount(location.views), location.views === 1);
            const horizontal = location.x < MAP_WIDTH * 0.25 ? "start" : location.x > MAP_WIDTH * 0.75 ? "end" : "center";
            const below = location.y < MAP_HEIGHT * 0.25;
            return (
              <button
                key={location.id}
                className={`visitor-marker${grouped ? " is-grouped" : ""}${recent ? " is-recent" : ""}${active ? " is-active" : ""}`}
                style={{ left: `${location.x / MAP_WIDTH * 100}%`, top: `${location.y / MAP_HEIGHT * 100}%`, width: location.diameter, height: location.diameter }}
                type="button"
                aria-label={m.marker(label, views, grouped ? breakdown : "")}
                aria-expanded={active}
                onPointerEnter={(event) => {
                  if (event.pointerType === "touch") return;
                  cancelHoverClose();
                  setHoveredId(location.id);
                }}
                onPointerLeave={() => {
                  cancelHoverClose();
                  // Give the pointer time to cross the curved edge into the
                  // detail panel without enlarging the circle's hit area.
                  hoverCloseRef.current = setTimeout(() => {
                    setHoveredId((id) => id === location.id ? null : id);
                    hoverCloseRef.current = null;
                  }, 160);
                }}
                onFocus={() => { cancelHoverClose(); setHoveredId(null); setSelectedId(location.id); }}
                onBlur={() => setSelectedId((id) => id === location.id ? null : id)}
                onClick={() => setSelectedId(location.id)}
                onKeyDown={(event) => { if (event.key === "Escape") { cancelHoverClose(); setSelectedId(null); setHoveredId(null); } }}
              >
                <svg className="visitor-marker-dot" aria-hidden="true" focusable="false" viewBox={`0 0 ${location.diameter} ${location.diameter}`}>
                  <circle cx={location.diameter / 2} cy={location.diameter / 2} r={(location.diameter - (grouped ? 2 : 1)) / 2} strokeWidth={grouped ? 2 : 1} />
                </svg>
                {active && <span ref={tooltipRef} style={{ translate: `0 ${tooltipOffset}px` }} className={`visitor-tooltip visitor-tooltip-${horizontal}${below ? " visitor-tooltip-below" : ""}${grouped ? " visitor-tooltip-group" : ""}`} role="tooltip">
                  <strong>{label}</strong><span>{grouped ? m.viewsInTotal(formatCount(location.views), location.views === 1) : views}</span>
                  {grouped && <span className="visitor-tooltip-locations">{cities.map(([name, views]) => <span className="visitor-tooltip-location" key={name}><span>{name}</span><b>{formatCount(views)}</b></span>)}</span>}
                  <small>{grouped ? m.approximateGroup : m.approximate}</small>
                </span>}
              </button>
            );
          })}
        </div>
        <div className="visitor-map-feedback" role="status" aria-live="polite">
          {status === "loading" && <p>{m.loading}</p>}
          {status === "unconfigured" && <p>{m.unconfigured}</p>}
          {status === "error" && <p>{m.error} <button className="visitor-retry" type="button" onClick={retry}>{m.retry}</button></p>}
          {status === "ready" && stats?.total === 0 && <p>{m.empty}</p>}
          {status === "ready" && stats && stats.total > 0 && points.length === 0 && <p>{m.noPoints}</p>}
        </div>
      </div>

      <div className="visitor-map-details">
        <div className="visitor-map-legend" aria-label={m.legend}>
          <span><i className="visitor-dot visitor-dot-past" aria-hidden="true" />{m.past}</span>
          <span><i className="visitor-dot visitor-dot-recent" aria-hidden="true" />{m.recent}</span>
          <span>{m.size}</span>
        </div>
        {detected?.country && <p className="visitor-detected">{m.detected}<strong>{locationName(detected, stats, locale)}</strong></p>}
      </div>

      {stats?.locationsTruncated && <p className="visitor-map-note visitor-map-limit">{m.truncated(formatCount(stats.locationCount))}</p>}

      <details className="visitor-regions">
        <summary>{m.regions} <span aria-hidden="true">+</span></summary>
        {stats ? <div className="visitor-region-content">
          {stats.countries.length || stats.unknown > 0 ? <table>
            <caption className="sr-only">{m.regionsCaption}</caption>
            <thead><tr><th scope="col">{m.region}</th><th scope="col">{m.pageViews}</th></tr></thead>
            <tbody>{stats.countries.filter((country) => country.views > 0).map((country) => <tr key={country.code}><th scope="row">{countryName(country.code, stats, locale)}</th><td>{formatCount(country.views)}</td></tr>)}
              {stats.unknown > 0 && <tr><th scope="row">{m.unknown}</th><td>{formatCount(stats.unknown)}</td></tr>}
            </tbody>
          </table> : <p>{m.noRegions}</p>}
        </div> : <p className="visitor-region-empty">{status === "loading" ? m.regionsLoading : m.regionsUnavailable}</p>}
      </details>

      <p className="visitor-map-note">{m.note}</p>
      <p className="visitor-map-note visitor-map-credit">{m.creditBefore(started)}<a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth<span className="sr-only">{s.newTab}</span></a>{s.fullStop}</p>
      <noscript><p className="visitor-map-note">{m.noscript}</p></noscript>
    </div>
  );
}
