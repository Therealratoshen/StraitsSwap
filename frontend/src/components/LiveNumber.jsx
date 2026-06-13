import React, { useEffect, useState } from "react";

// Smoothly animates between numeric values for a "live trading feel".
const LiveNumber = ({ value, format = (v) => v.toFixed(2), durationMs = 800 }) => {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const from = display;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = from + (value - from) * eased;
      setDisplay(next);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // intentionally not depending on `display` (it's the start frame)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, durationMs]);

  return <span className="tabular">{format(display)}</span>;
};

export default LiveNumber;
