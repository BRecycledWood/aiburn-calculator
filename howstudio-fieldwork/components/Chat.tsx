"use client";

import { useEffect, useRef, useState } from "react";
import type { ChatTurn } from "@/lib/types";

export function ChatLog({ turns, names }: { turns: ChatTurn[]; names: Partial<Record<ChatTurn["who"], string>> }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [turns.length]);
  return (
    <div className="chat" ref={ref} data-testid="chat-log">
      {turns.map((t, i) => (
        <div key={i} className={`bubble ${t.who}`} data-testid={`turn-${t.who}`}>
          <span className="who">{names[t.who] ?? t.who}</span>
          {t.text}
        </div>
      ))}
    </div>
  );
}

export function ChatInput({ onSend, disabled, placeholder }: { onSend: (text: string) => void; disabled?: boolean; placeholder?: string }) {
  const [text, setText] = useState("");
  const send = () => {
    const t = text.trim();
    if (!t || disabled) return;
    onSend(t);
    setText("");
  };
  return (
    <div className="row" style={{ marginTop: 12, alignItems: "flex-end" }}>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            send();
          }
        }}
        placeholder={placeholder ?? "Type your turn. Enter to send, Shift+Enter for a new line."}
        rows={2}
        style={{ flex: 1, minWidth: 0 }}
        disabled={disabled}
        data-testid="chat-input"
      />
      <button className="btn" onClick={send} disabled={disabled || !text.trim()} data-testid="chat-send">Send</button>
    </div>
  );
}

export function DebriefView({ d }: { d: { engine: string; score: number; headline: string; strengths: { quote?: string; note: string }[]; gaps: { quote?: string; note: string }[]; tryNext: string[] } }) {
  return (
    <section className="card" data-testid="debrief">
      <div className="spread">
        <h2 style={{ margin: 0 }}>Debrief</h2>
        <span className={`tag ${d.engine === "live" ? "blue" : ""}`}>{d.engine === "live" ? "AI review" : "Scripted · rules-based, not AI"}</span>
      </div>
      <p className="lede" style={{ marginTop: 8 }}><strong>{d.score}/100.</strong> {d.headline}</p>
      <div className="grid two">
        <div>
          <h3>What worked</h3>
          {d.strengths.length ? (
            <ul className="tight">{d.strengths.map((s, i) => <li key={i}>{s.quote && <q className="quote">{s.quote}</q>} {s.note}</li>)}</ul>
          ) : <p className="small muted">Nothing landed yet.</p>}
        </div>
        <div>
          <h3>What to fix</h3>
          {d.gaps.length ? (
            <ul className="tight">{d.gaps.map((s, i) => <li key={i}>{s.quote && <q className="quote">{s.quote}</q>} {s.note}</li>)}</ul>
          ) : <p className="small muted">No gaps found.</p>}
        </div>
      </div>
      <h3>Try next time</h3>
      <ul className="tight">{d.tryNext.map((t, i) => <li key={i}>{t}</li>)}</ul>
    </section>
  );
}
