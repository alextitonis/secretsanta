"use client";
import { useEffect, useState } from "react";
import Pixel, { TREE, TREE_PAL, GIFT, GIFT_PAL, SANTA, SANTA_PAL } from "./Pixel";
import Snow from "./Snow";

const COLORS = ["#e8282b", "#ffd700", "#1fa34a", "#3b82f6", "#ffffff"];

function Lights() {
  return (
    <div className="lights" aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) => (
        <span key={i} style={{ background: COLORS[i % 4], animationDelay: `${(i % 3) * 0.4}s` }} />
      ))}
    </div>
  );
}

function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 40 }, (_, i) => (
        <span key={i} style={{
          background: COLORS[i % COLORS.length],
          "--x": `${Math.cos(i * 0.9) * (60 + (i % 5) * 25)}px`,
          "--y": `${Math.sin(i * 0.9) * (60 + (i % 5) * 25) - 40}px`,
          animationDelay: `${(i % 4) * 0.04}s`,
        }} />
      ))}
    </div>
  );
}

export default function Home() {
  const [state, setState] = useState(null);
  const [selected, setSelected] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState("closed"); // closed | shaking | open
  const [confirming, setConfirming] = useState(false);

  const load = () => fetch("/api/santa").then((r) => r.json()).then(setState)
    .catch(() => setError("Κάτι πήγε στραβά. Δοκίμασε ξανά."));
  useEffect(() => { load(); }, []);

  function openGift() {
    if (phase !== "closed") return;
    setPhase("shaking");
    setTimeout(() => setPhase("open"), 1600);
  }

  async function draw() {
    if (!selected) return;
    setConfirming(false);
    setBusy(true);
    setError("");
    const r = await fetch("/api/santa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: selected }),
    });
    const data = await r.json();
    setBusy(false);
    if (!r.ok) { setError(data.error || "Σφάλμα."); load(); return; }
    setState(data);
    openGift();
  }

  return (
    <>
      <Snow />
      <div className="ground" aria-hidden="true" />
      <Lights />
      <main className="card">
        <div className="sprites">
          <Pixel art={TREE} palette={TREE_PAL} size={5} className="bob" />
          <Pixel art={SANTA} palette={SANTA_PAL} size={5} className="hop" />
          <Pixel art={TREE} palette={TREE_PAL} size={5} className="bob delay" />
        </div>
        <h1>Μυστικός<br />Άγιος Βασίλης</h1>

        {!state && !error && <p className="blink">ΦΟΡΤΩΣΗ...</p>}

        {state?.receiver && (
          <>
            <p>Γεια σου <b className="gold">{state.name}</b>!</p>
            <div className={`giftwrap ${phase}`} onClick={openGift}>
              {phase !== "open" && <Pixel art={GIFT} palette={GIFT_PAL} size={8} className="gift" />}
              {phase === "open" && (
                <div className="reveal">
                  <Confetti />
                  <p>Θα κάνεις δώρο σε:</p>
                  <div className="receiver">{state.receiver}</div>
                </div>
              )}
            </div>
            {phase === "closed" && <p className="blink">▶ ΠΑΤΑ ΤΟ ΔΩΡΟ</p>}
            {phase === "open" && <p className="hint">Κράτα το μυστικό! 🤫</p>}
          </>
        )}

        {state?.available && (
          state.available.length === 0 ? (
            <p>Έχουν τραβήξει όλοι! 🎄</p>
          ) : (
            <>
              <p>Διάλεξε το όνομά σου</p>
              <p className="hint">Μόνο μία προσπάθεια!</p>
              <select value={selected} onChange={(e) => setSelected(e.target.value)}>
                <option value="">-- ΟΝΟΜΑ --</option>
                {state.available.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
              <button onClick={() => setConfirming(true)} disabled={!selected || busy}>
                {busy ? "..." : "▶ ΤΡΑΒΑ!"}
              </button>
            </>
          )
        )}

        {error && <p className="error">{error}</p>}
      </main>

      {confirming && (
        <div className="modal-bg" onClick={() => setConfirming(false)}>
          <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <p className="gold">! ΠΡΟΣΟΧΗ !</p>
            <p>Είσαι σίγουρα</p>
            <div className="modal-name">{selected};</div>
            <p className="hint">Δεν γίνεται αλλαγή μετά!</p>
            <div className="modal-buttons">
              <button className="no" onClick={() => setConfirming(false)}>ΟΧΙ</button>
              <button onClick={draw} autoFocus>ΝΑΙ!</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
