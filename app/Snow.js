"use client";
import { useEffect, useState } from "react";

// Falling pixel snowflakes. They're generated in the browser so server and client render the same HTML.
export default function Snow({ count = 60 }) {
  const [flakes, setFlakes] = useState([]);
  useEffect(() => {
    setFlakes(Array.from({ length: count }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: [4, 6, 8][Math.floor(Math.random() * 3)],
      dur: 6 + Math.random() * 10,
      delay: -Math.random() * 16,
      drift: (Math.random() - 0.5) * 80,
    })));
  }, [count]);
  return (
    <div className="snow" aria-hidden="true">
      {flakes.map((f) => (
        <span key={f.id} style={{
          left: `${f.left}%`, width: f.size, height: f.size,
          animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`, "--drift": `${f.drift}px`,
        }} />
      ))}
    </div>
  );
}
