import { useCallback, useEffect, useRef, useState } from "react";

// A clock that can run faster than real time, so the delivery simulation can be
// demoed in seconds. Speed is per page view; a refresh goes back to real time.
export function useSimClock({ stopAt } = {}) {
  const [speed, setSpeedState] = useState(1);
  const [now, setNow] = useState(() => Date.now());
  const anchor = useRef({ real: Date.now(), virt: Date.now() });
  const nowRef = useRef(now);
  nowRef.current = now;

  useEffect(() => {
    if (stopAt && nowRef.current >= stopAt) return;
    const id = setInterval(
      () => {
        const a = anchor.current;
        const next = a.virt + (Date.now() - a.real) * speed;
        setNow(next);
        if (stopAt && next >= stopAt) clearInterval(id); // nothing left to animate
      },
      speed > 1 ? 150 : 1000,
    );
    return () => clearInterval(id);
  }, [speed, stopAt]);

  const setSpeed = useCallback((s) => {
    anchor.current = { real: Date.now(), virt: nowRef.current };
    setSpeedState(s);
  }, []);

  return { now, speed, setSpeed };
}
