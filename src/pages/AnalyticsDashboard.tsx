"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import type { CSSProperties, KeyboardEvent, ChangeEvent } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { experimentService } from "../services/experiment.service";
import { formatNumber, formatPercent } from "../utils/formatters";
import type { AiChatHistoryItem, ExperimentAnalytics, VariantMetric } from "../types/abTesting.types";

// ─── Brand tokens ─────────────────────────────────────────────────────────────
const PURPLE     = "#5B48C8" as const;
const NAVY       = "#0D0F1A" as const;
const CTRL_CLR   = "#2a78d6" as const;
const VAR_CLR    = "#1baf7a" as const;
const WIN_BG     = "#14532D" as const;
const WIN_TEXT   = "#4ADE80" as const;
const GREEN_TINT = "rgba(22,163,74,0.10)" as const;
const NEG_TEXT   = "#dc2626" as const;

// ─── AI message types ─────────────────────────────────────────────────────────
interface TableWidget {
  type: "table";
  headers: string[];
  rows: string[][];
}

interface FilterAction {
  type: "apply_filter";
  segment: string;
  label: string;
}

interface Message {
  role: "user" | "assistant";
  text: string;
  widget: TableWidget | null;
  action: FilterAction | null;
}

// ─── Shared style helpers ─────────────────────────────────────────────────────
const card: CSSProperties = {
  background:   "var(--surface-2, #fff)",
  borderRadius: 12,
  border:       "0.5px solid var(--border, #e5e4de)",
  padding:      "14px 18px",
};

const winnerBadge: CSSProperties = {
  background:   WIN_BG,
  color:        WIN_TEXT,
  fontSize:     11,
  fontWeight:   500,
  padding:      "3px 10px",
  borderRadius: 20,
  display:      "flex",
  alignItems:   "center",
  gap:           4,
};

const msgAlign = (role: string): CSSProperties["alignItems"] =>
  role === "user" ? "flex-end" : "flex-start";

const colAlign = (idx: number): CSSProperties["textAlign"] =>
  idx === 0 ? "left" : "right";

const sendCursor = (enabled: boolean): CSSProperties["cursor"] =>
  enabled ? "pointer" : "default";

const DEVICE_ICONS: Record<string, string> = {
  mobile: "ti-device-mobile",
  desktop: "ti-browser",
  tablet: "ti-device-tablet",
};

function iconForSegment(key: string): string {
  return DEVICE_ICONS[key.toLowerCase()] || "ti-world";
}

function statusMeta(status: string): { label: string; bg: string; text: string; icon: string } {
  switch (status) {
    case "running":
      return { label: "Running", bg: WIN_BG, text: WIN_TEXT, icon: "ti-player-play" };
    case "paused":
      return { label: "Paused", bg: "#78350f", text: "#fbbf24", icon: "ti-player-pause" };
    case "completed":
      return { label: "Completed", bg: WIN_BG, text: WIN_TEXT, icon: "ti-circle-check" };
    default:
      return { label: "Draft", bg: "var(--surface-1, #f1f0ea)", text: "var(--text-muted, #898781)", icon: "ti-file-text" };
  }
}

function buildGreeting(data: ExperimentAnalytics, control: VariantMetric | null, comparison: VariantMetric | null): string {
  if (!control || !comparison || comparison.impressions === 0) {
    return "Not enough traffic has been recorded yet to compare variants. Ask me anything once data starts coming in.";
  }
  const isWinner = comparison.variantId === data.winnerVariantId && comparison.conversions > 0;
  if (!isWinner) {
    return `Variant ${control.name} and Variant ${comparison.name} both have traffic, but there's no clear leader yet — no conversions to compare. Ask me anything once more data comes in.`;
  }
  const confidenceText = data.confidence !== null ? ` at ${data.confidence}% confidence` : "";
  return `Variant ${comparison.name} is currently leading with a ${comparison.conversionRate}% conversion rate${confidenceText}. Ask me anything about these results.`;
}

const SUGGESTIONS: string[] = [
  "Compare the variants",
  "Why is the leader ahead?",
  "Show the full segment table",
];

// ─────────────────────────────────────────────────────────────────────────────
export default function AnalyticsDashboard() {
  const { experimentId } = useParams<{ experimentId: string }>();

  const [analytics, setAnalytics] = useState<ExperimentAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeSeg, setActiveSeg] = useState<string | null>(null);
  const [segmentLabel, setSegmentLabel] = useState<string>("All traffic");

  const [inputText, setInputText] = useState<string>("");
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isMounted = true;
    if (!experimentId) return;

    setIsLoading(true);
    setLoadError(null);

    experimentService
      .getAnalytics(experimentId)
      .then((data) => {
        if (!isMounted) return;
        setAnalytics(data);
        const control = data.variants.find((v) => v.variantId === data.controlVariantId) ?? null;
        const comparison = data.variants.find((v) => v.variantId === data.comparisonVariantId) ?? null;
        setMessages([{ role: "assistant", text: buildGreeting(data, control, comparison), widget: null, action: null }]);
      })
      .catch((err) => {
        if (!isMounted) return;
        setLoadError(err?.response?.data?.message || "Failed to load analytics.");
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [experimentId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, aiLoading]);

  const control: VariantMetric | null = analytics
    ? analytics.variants.find((v) => v.variantId === analytics.controlVariantId) ?? null
    : null;
  // The second card/chart line: the best *other* variant with real traffic.
  // Independent of winnerVariantId, which can tie back to control when
  // nothing has converted anywhere yet — comparisonVariantId still shows up
  // as soon as it has impressions, so the second variant never just
  // disappears from the dashboard.
  const comparisonVariant: VariantMetric | null = analytics
    ? analytics.variants.find((v) => v.variantId === analytics.comparisonVariantId) ?? null
    : null;
  const isActualWinner = Boolean(
    analytics && comparisonVariant && comparisonVariant.variantId === analytics.winnerVariantId && comparisonVariant.conversions > 0
  );
  const hasComparison = Boolean(control && comparisonVariant && control.impressions > 0 && comparisonVariant.impressions > 0);

  const chartVariants: VariantMetric[] = [];
  if (control) chartVariants.push(control);
  if (comparisonVariant && (!control || comparisonVariant.variantId !== control.variantId)) chartVariants.push(comparisonVariant);

  const applySegFilter = (seg: string, label: string): void => {
    setActiveSeg(seg);
    setSegmentLabel(label);
  };

  const clearFilter = (): void => {
    setActiveSeg(null);
    setSegmentLabel("All traffic");
  };

  const handleSegmentDropdown = (e: ChangeEvent<HTMLSelectElement>): void => {
    const v = e.target.value;
    if (v === "All traffic") {
      clearFilter();
      return;
    }
    const found = analytics?.segments.find((s) => s.label === v);
    if (found) applySegFilter(found.key, found.label);
  };

  const handleSend = async (): Promise<void> => {
    if (!inputText.trim() || aiLoading || !experimentId) return;

    const userText = inputText.trim();
    setInputText("");

    const history: AiChatHistoryItem[] = messages.map((m) => ({
      role: m.role,
      content: m.text,
    }));

    setMessages((prev) => [...prev, { role: "user", text: userText, widget: null, action: null }]);
    setAiLoading(true);

    try {
      const result = await experimentService.askAi(experimentId, userText, history);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: result.text, widget: result.widget, action: result.action },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Connection error — please retry.", widget: null, action: null },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  const handleKey = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  const canSend = inputText.trim().length > 0 && !aiLoading;

  if (!experimentId) {
    return <div style={{ padding: 24 }}>No experiment selected.</div>;
  }

  if (isLoading) {
    return (
      <div style={{ padding: 24, fontFamily: "var(--font-sans, system-ui, sans-serif)" }}>
        <p style={{ fontSize: 13, color: "var(--text-muted, #898781)" }}>Loading analytics…</p>
      </div>
    );
  }

  if (loadError || !analytics) {
    return (
      <div style={{ padding: 24, fontFamily: "var(--font-sans, system-ui, sans-serif)" }}>
        <p style={{ fontSize: 13, color: "var(--error-500, #dc2626)" }}>{loadError || "Analytics unavailable."}</p>
      </div>
    );
  }

  const statusInfo = statusMeta(analytics.experiment.status);
  const sinceLabel = new Date(analytics.experiment.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div
      style={{
        fontFamily: "var(--font-sans, system-ui, sans-serif)",
        background: "var(--surface-0, #f8f8f6)",
      }}
    >
      <h1 className="sr-only">
        A/B Testing Analytics — {analytics.experiment.name}.
        {comparisonVariant && isActualWinner ? ` Variant ${comparisonVariant.name} leading.` : ""}
      </h1>

      {/* ════════════════════════════════════════════
          TOP BAR
      ════════════════════════════════════════════ */}
      <header
        style={{
          background:     NAVY,
          padding:        "10px 24px",
          display:        "flex",
          alignItems:     "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              background:   PURPLE,
              borderRadius: 8,
              padding:      "5px 11px",
              display:      "flex",
              alignItems:   "center",
              gap:           6,
            }}
          >
            <i className="ti ti-test-pipe" style={{ color: "#fff", fontSize: 15 }} aria-hidden="true" />
            <span style={{ color: "#fff", fontSize: 12, fontWeight: 600 }}>abtest</span>
          </div>
          <span style={{ color: "rgba(255,255,255,0.85)", fontSize: 14, fontWeight: 500 }}>
            {analytics.experiment.name}
          </span>
          <span style={{ color: "rgba(255,255,255,0.30)", fontSize: 12 }}>/analytics</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ color: "rgba(255,255,255,0.40)", fontSize: 12 }}>Since {sinceLabel}</span>
          <span style={{ ...winnerBadge, background: statusInfo.bg, color: statusInfo.text }}>
            <i className={`ti ${statusInfo.icon}`} style={{ fontSize: 13 }} aria-hidden="true" />
            {statusInfo.label}
          </span>
        </div>
      </header>

      {/* ════════════════════════════════════════════
          GLOBAL CONTROLS
      ════════════════════════════════════════════ */}
      <div
        style={{
          background:   "var(--surface-1, #f1f0ea)",
          borderBottom: "0.5px solid var(--border, #e5e4de)",
          padding:      "9px 24px",
          display:      "flex",
          alignItems:   "center",
          gap:           12,
          flexWrap:     "wrap",
        }}
      >
        <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <i className="ti ti-calendar" style={{ fontSize: 14, color: "var(--text-muted, #898781)" }} aria-hidden="true" />
          <span style={{ fontSize: 12, color: "var(--text-secondary, #5a5955)" }}>
            Full duration (since {sinceLabel})
          </span>
        </label>

        <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <i className="ti ti-users" style={{ fontSize: 14, color: "var(--text-muted, #898781)" }} aria-hidden="true" />
          <select
            value={segmentLabel}
            onChange={handleSegmentDropdown}
            aria-label="Segment filter"
            style={{
              fontSize:     12,
              padding:      "4px 8px",
              borderRadius: "var(--radius, 6px)",
              border:       "0.5px solid var(--border, #e5e4de)",
              background:   "var(--surface-2, #fff)",
              color:        "var(--text-primary, #1a1a18)",
            }}
          >
            <option>All traffic</option>
            {analytics.segments.map((s) => (
              <option key={s.key}>{s.label}</option>
            ))}
          </select>
        </label>

        {activeSeg !== null && (
          <button
            onClick={clearFilter}
            style={{
              fontSize:     11,
              color:        "var(--text-accent, #5B48C8)",
              background:   "var(--bg-accent, #eeecfb)",
              border:       "0.5px solid var(--border-accent, #c4bef5)",
              borderRadius: "var(--radius, 6px)",
              padding:      "3px 10px",
              cursor:       "pointer",
              display:      "flex",
              alignItems:   "center",
              gap:           4,
            }}
          >
            <i className="ti ti-x" style={{ fontSize: 12 }} aria-hidden="true" />
            Clear: {segmentLabel}
          </button>
        )}

        <div style={{ marginLeft: "auto", display: "flex", gap: 16, fontSize: 12, color: "var(--text-muted, #898781)" }}>
          <span>
            <i
              className="ti ti-shield-check"
              style={{ fontSize: 14, color: VAR_CLR, marginRight: 4, verticalAlign: "-2px" }}
              aria-hidden="true"
            />
            Confidence{" "}
            <strong style={{ color: "var(--text-primary, #1a1a18)" }}>
              {analytics.confidence !== null ? `${analytics.confidence}%` : "—"}
            </strong>
          </span>
          <span>
            p-value{" "}
            <strong style={{ color: "var(--text-primary, #1a1a18)" }}>
              {analytics.pValue !== null ? analytics.pValue : "—"}
            </strong>
          </span>
          {analytics.srmDetected === null ? (
            <span style={{ color: "var(--text-muted, #898781)" }}>SRM check pending</span>
          ) : analytics.srmDetected ? (
            <span style={{ color: NEG_TEXT }}>
              <i className="ti ti-alert-triangle" style={{ fontSize: 12 }} aria-hidden="true" /> SRM detected
            </span>
          ) : (
            <span style={{ color: VAR_CLR }}>
              <i className="ti ti-check" style={{ fontSize: 12 }} aria-hidden="true" /> No SRM
            </span>
          )}
        </div>
      </div>

      {/* ════════════════════════════════════════════
          MAIN CONTENT
      ════════════════════════════════════════════ */}
      <main style={{ padding: "18px 24px", display: "flex", flexDirection: "column", gap: 16 }}>

        {/* ──────────────────────────────────────────
            BLOCK 2: PERFORMANCE CARDS
        ────────────────────────────────────────── */}
        <section aria-label="Variant performance comparison">
          {!control || control.impressions === 0 ? (
            <div style={{ ...card, textAlign: "center", color: "var(--text-muted, #898781)", fontSize: 13 }}>
              Waiting for traffic — publish a variant and drive visitors to it to see results here.
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: comparisonVariant && hasComparison ? "1fr 1fr" : "1fr", gap: 14 }}>
              {/* Control */}
              <div style={card}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 9, height: 9, borderRadius: "50%", background: CTRL_CLR }} />
                    <div>
                      <div style={{ fontSize: 10, color: "var(--text-muted, #898781)", fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase" }}>
                        Control
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 600, color: "var(--text-primary, #1a1a18)" }}>
                        Variant {control.name}
                      </div>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: 11, color: "var(--text-muted, #898781)", background: "var(--surface-0, #f8f8f6)",
                      padding: "2px 9px", borderRadius: 20, border: "0.5px solid var(--border, #e5e4de)",
                    }}
                  >
                    Baseline
                  </span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                  {[
                    ["Visitors", formatNumber(control.impressions)],
                    ["Conversions", formatNumber(control.conversions)],
                    ["CVR", formatPercent(control.conversionRate)],
                  ].map(([lbl, val], i) => (
                    <div key={lbl}>
                      <div style={{ fontSize: 10, color: "var(--text-muted, #898781)", marginBottom: 3 }}>{lbl}</div>
                      <div style={{ fontSize: i === 2 ? 24 : 17, fontWeight: 600, color: i === 2 ? CTRL_CLR : "var(--text-primary, #1a1a18)" }}>
                        {val}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Second variant — shown as soon as it has traffic. Only
                  gets the trophy/"Winner" treatment once it's actually
                  ahead (isActualWinner); otherwise it's a neutral
                  "Challenger" card so it doesn't falsely claim a lead
                  while the two are still tied at 0 conversions. */}
              {comparisonVariant && hasComparison && (
                <div style={{ ...card, border: isActualWinner ? `2px solid ${VAR_CLR}` : undefined }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 9, height: 9, borderRadius: "50%", background: VAR_CLR }} />
                      <div>
                        <div style={{ fontSize: 10, color: "var(--text-muted, #898781)", fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase" }}>
                          {isActualWinner ? "Leader" : "Challenger"}
                        </div>
                        <div style={{ fontSize: 15, fontWeight: 600, color: "var(--text-primary, #1a1a18)" }}>
                          Variant {comparisonVariant.name}
                        </div>
                      </div>
                    </div>
                    {isActualWinner ? (
                      <span style={winnerBadge}>
                        <i className="ti ti-trophy" style={{ fontSize: 12 }} aria-hidden="true" />
                        Winner
                      </span>
                    ) : (
                      <span
                        style={{
                          fontSize: 11, color: "var(--text-muted, #898781)", background: "var(--surface-0, #f8f8f6)",
                          padding: "2px 9px", borderRadius: 20, border: "0.5px solid var(--border, #e5e4de)",
                        }}
                      >
                        No lead yet
                      </span>
                    )}
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                    {[
                      ["Visitors", formatNumber(comparisonVariant.impressions)],
                      ["Conversions", formatNumber(comparisonVariant.conversions)],
                      ["CVR", formatPercent(comparisonVariant.conversionRate)],
                    ].map(([lbl, val], i) => (
                      <div key={lbl}>
                        <div style={{ fontSize: 10, color: "var(--text-muted, #898781)", marginBottom: 3 }}>{lbl}</div>
                        <div style={{ fontSize: i === 2 ? 24 : 17, fontWeight: 600, color: i === 2 ? VAR_CLR : "var(--text-primary, #1a1a18)" }}>
                          {val}
                        </div>
                      </div>
                    ))}
                  </div>
                  {analytics.liftPct !== null && (
                    <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ ...winnerBadge, fontSize: 12, background: isActualWinner ? WIN_BG : "var(--surface-0, #f8f8f6)", color: isActualWinner ? WIN_TEXT : "var(--text-muted, #898781)" }}>
                        {analytics.liftPct >= 0 ? "+" : ""}
                        {analytics.liftPct}% lift
                      </span>
                      <span style={{ fontSize: 11, color: "var(--text-muted, #898781)" }}>
                        {comparisonVariant.conversions - control.conversions >= 0 ? "+" : ""}
                        {comparisonVariant.conversions - control.conversions} conversions vs control
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        {/* ──────────────────────────────────────────
            BLOCK 3: TREND CHART
        ────────────────────────────────────────── */}
        <section aria-label="Conversion rate trend over time" style={card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary, #1a1a18)" }}>
                Conversion rate over time
              </span>
            </div>
            <div style={{ display: "flex", gap: 18, fontSize: 12, color: "var(--text-secondary, #5a5955)" }}>
              {chartVariants.map((v, i) => (
                <span key={v.variantId} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span
                    style={{
                      width: 22, height: 2.5, background: i === 0 ? CTRL_CLR : VAR_CLR,
                      display: "inline-block", borderRadius: 2,
                    }}
                  />
                  Variant {v.name}
                </span>
              ))}
            </div>
          </div>

          {chartVariants.length === 0 ? (
            <p style={{ fontSize: 12, color: "var(--text-muted, #898781)", padding: "24px 0", textAlign: "center" }}>
              No trend data yet.
            </p>
          ) : (
            <div style={{ width: "100%", height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.trend} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e4de" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#898781" }} tickLine={false} axisLine={{ stroke: "#c3c2b7" }} />
                  <YAxis tick={{ fontSize: 10, fill: "#898781" }} tickLine={false} axisLine={false} tickFormatter={(v: number) => `${v}%`} />
                  <Tooltip
                    contentStyle={{
                      background: "var(--surface-2, #fff)", border: "0.5px solid var(--border, #e5e4de)",
                      borderRadius: 8, fontSize: 12, padding: "8px 12px",
                    }}
                    formatter={(val) => [val === null || val === undefined ? "No data" : `${Number(val).toFixed(1)}%`, "CVR"]}
                    labelStyle={{ color: "var(--text-secondary, #5a5955)", marginBottom: 4, fontSize: 11 }}
                  />
                  {chartVariants.map((v, i) => (
                    <Line
                      key={v.variantId}
                      type="monotone"
                      dataKey={v.name}
                      stroke={i === 0 ? CTRL_CLR : VAR_CLR}
                      strokeWidth={2}
                      connectNulls
                      dot={{ r: 3, fill: i === 0 ? CTRL_CLR : VAR_CLR, strokeWidth: 0 }}
                      activeDot={{ r: 5, strokeWidth: 0 }}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* ──────────────────────────────────────────
            BLOCKS 4 + 5: SEGMENTS | AI AGENT
        ────────────────────────────────────────── */}
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,2fr) minmax(0,3fr)", gap: 16, alignItems: "start" }}>
          {/* Segment Matrix */}
          <section aria-label="Segment performance matrix" style={card}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12, color: "var(--text-primary, #1a1a18)" }}>
              Device segment breakdown
            </div>

            {analytics.segments.length === 0 ? (
              <p style={{ fontSize: 12, color: "var(--text-muted, #898781)" }}>Not enough data yet.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {analytics.segments.map((s) => {
                  const isActive = activeSeg === s.key;
                  return (
                    <button
                      key={s.key}
                      onClick={() => (isActive ? clearFilter() : applySegFilter(s.key, s.label))}
                      aria-pressed={isActive}
                      style={{
                        display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%",
                        padding: "9px 11px", borderRadius: "var(--radius, 6px)", cursor: "pointer",
                        border: `0.5px solid ${isActive ? VAR_CLR : "var(--border, #e5e4de)"}`,
                        background: isActive ? GREEN_TINT : "var(--surface-1, #f1f0ea)", textAlign: "left",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                        <i className={`ti ${iconForSegment(s.key)}`} style={{ fontSize: 15, color: isActive ? VAR_CLR : "var(--text-muted, #898781)" }} aria-hidden="true" />
                        <span style={{ fontSize: 13, color: "var(--text-primary, #1a1a18)" }}>{s.label}</span>
                      </div>
                      {s.lift > 0 ? (
                        <span style={{ fontSize: 12, fontWeight: 600, color: "#16a34a", background: "rgba(22,163,74,0.12)", padding: "2px 9px", borderRadius: 20 }}>
                          +{s.lift}%
                        </span>
                      ) : s.lift < 0 ? (
                        <span style={{ fontSize: 12, fontWeight: 600, color: NEG_TEXT, background: "rgba(220,38,38,0.10)", padding: "2px 9px", borderRadius: 20 }}>
                          {s.lift}%
                        </span>
                      ) : (
                        <span style={{ fontSize: 12, color: "var(--text-muted, #898781)", background: "var(--surface-0, #f8f8f6)", padding: "2px 9px", borderRadius: 20, border: "0.5px solid var(--border, #e5e4de)" }}>
                          No change
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* AI Analysis Agent */}
          <section aria-label="AI optimization assistant" style={{ ...card, padding: 0, display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "11px 16px", borderBottom: "0.5px solid var(--border, #e5e4de)", display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: 9, background: PURPLE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <i className="ti ti-robot" style={{ color: "#fff", fontSize: 17 }} aria-hidden="true" />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary, #1a1a18)" }}>AI optimization assistant</div>
                <div style={{ fontSize: 11, color: "var(--text-muted, #898781)" }}>Ask anything about this experiment</div>
              </div>
              <span style={{ ...winnerBadge, marginLeft: "auto", fontSize: 10 }}>Live</span>
            </div>

            <div role="log" aria-live="polite" aria-label="Conversation history" style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 12, minHeight: 220 }}>
              {messages.map((msg, i) => (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: msgAlign(msg.role), gap: 6 }}>
                  <div
                    style={{
                      maxWidth: "88%", padding: "9px 13px",
                      borderRadius: msg.role === "user" ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
                      background: msg.role === "user" ? PURPLE : "var(--surface-1, #f1f0ea)",
                      color: msg.role === "user" ? "#fff" : "var(--text-primary, #1a1a18)",
                      fontSize: 13, lineHeight: 1.6,
                      border: msg.role === "user" ? "none" : "0.5px solid var(--border, #e5e4de)",
                    }}
                  >
                    {msg.text}
                  </div>

                  {msg.widget?.type === "table" && (
                    <div style={{ maxWidth: "96%", background: "var(--surface-1, #f1f0ea)", border: "0.5px solid var(--border, #e5e4de)", borderRadius: "var(--radius, 6px)", overflow: "hidden" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                        <thead>
                          <tr>
                            {msg.widget.headers.map((h, j) => (
                              <th key={j} style={{ padding: "7px 11px", textAlign: colAlign(j), fontSize: 10, fontWeight: 600, color: "var(--text-muted, #898781)", letterSpacing: "0.05em", textTransform: "uppercase", borderBottom: "0.5px solid var(--border, #e5e4de)", background: "var(--surface-0, #f8f8f6)" }}>
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {msg.widget.rows.map((row, j) => (
                            <tr key={j} style={{ borderBottom: j < (msg.widget?.rows.length ?? 0) - 1 ? "0.5px solid var(--border, #e5e4de)" : "none" }}>
                              {row.map((cell, k) => (
                                <td key={k} style={{ padding: "7px 11px", textAlign: colAlign(k), color: k === row.length - 1 && cell.startsWith("+") ? "#16a34a" : "var(--text-primary, #1a1a18)", fontWeight: k === row.length - 1 ? 600 : 400 }}>
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {msg.action?.type === "apply_filter" && (
                    <button
                      onClick={() => {
                        if (msg.action) applySegFilter(msg.action.segment, msg.action.label);
                      }}
                      style={{ fontSize: 12, color: "var(--text-accent, #5B48C8)", background: "var(--bg-accent, #eeecfb)", border: "0.5px solid var(--border-accent, #c4bef5)", borderRadius: "var(--radius, 6px)", padding: "5px 13px", cursor: "pointer", display: "flex", alignItems: "center", gap: 5, fontWeight: 500 }}
                    >
                      <i className="ti ti-filter" style={{ fontSize: 13 }} aria-hidden="true" />
                      Apply filter: {msg.action.label}
                    </button>
                  )}
                </div>
              ))}

              {aiLoading && (
                <div style={{ display: "flex", alignItems: "center", gap: 7, color: "var(--text-muted, #898781)", fontSize: 12 }}>
                  <i className="ti ti-loader-2" style={{ fontSize: 15 }} aria-hidden="true" />
                  Analyzing…
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div style={{ padding: "0 16px 10px", display: "flex", gap: 7, flexWrap: "wrap" }}>
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => setInputText(s)}
                  style={{ fontSize: 11, padding: "4px 11px", borderRadius: 20, border: "0.5px solid var(--border, #e5e4de)", background: "var(--surface-1, #f1f0ea)", color: "var(--text-secondary, #5a5955)", cursor: "pointer" }}
                >
                  {s}
                </button>
              ))}
            </div>

            <div style={{ padding: "9px 13px", borderTop: "0.5px solid var(--border, #e5e4de)", display: "flex", gap: 8, alignItems: "center" }}>
              <input
                type="text"
                value={inputText}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setInputText(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Type your analytical request…"
                aria-label="Message the AI assistant"
                style={{ flex: 1, fontSize: 13, borderRadius: "var(--radius, 6px)", border: "0.5px solid var(--border, #e5e4de)", background: "var(--surface-1, #f1f0ea)", color: "var(--text-primary, #1a1a18)", padding: "8px 13px", outline: "none" }}
              />
              <button
                onClick={() => void handleSend()}
                disabled={!canSend}
                aria-label="Send message"
                style={{ background: PURPLE, color: "#fff", border: "none", borderRadius: "var(--radius, 6px)", padding: "8px 16px", cursor: sendCursor(canSend), opacity: canSend ? 1 : 0.45, display: "flex", alignItems: "center", gap: 5, fontSize: 13, fontWeight: 500 }}
              >
                <i className="ti ti-send" style={{ fontSize: 15 }} aria-hidden="true" />
                Send
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
