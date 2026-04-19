import { useState, useEffect, useRef } from "react";

export function BlinkCursor() {
  const [v, setV] = useState(true);
  useEffect(() => {
    const t = setInterval(() => setV(x => !x), 500);
    return () => clearInterval(t);
  }, []);
  return <span style={{ opacity: v ? 1 : 0, color: "#00ffff" }}>█</span>;
}

export function TypewriterText({ text }: { text: string }) {
  const [displayed, setDisplayed] = useState("");
  const idx = useRef(0);

  useEffect(() => {
    setDisplayed("");
    idx.current = 0;
    if (!text) return;
    const id = setInterval(() => {
      if (idx.current < text.length) {
        setDisplayed(text.slice(0, ++idx.current));
      } else {
        clearInterval(id);
      }
    }, 20);
    return () => clearInterval(id);
  }, [text]);

  return <span>{displayed}{displayed.length < text.length && <BlinkCursor />}</span>;
}
