import { useEffect, useRef, useState } from "react";

const HOLD_MS = 1200;

type HoldButtonProps = {
  label: string;
  onConfirm: () => void;
};

// A tap must not delete a player. The fill reaches the end only after a hold.
export function HoldButton({ label, onConfirm }: HoldButtonProps) {
  const [progress, setProgress] = useState(0);
  const frame = useRef(0);
  const started = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function stop() {
    cancelAnimationFrame(frame.current);
    setProgress(0);
  }

  function start() {
    stop();
    started.current = performance.now();
    const tick = (now: number) => {
      const next = Math.min(1, (now - started.current) / HOLD_MS);
      setProgress(next);
      if (next >= 1) {
        setProgress(0);
        onConfirm();
        return;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }

  return (
    <button
      type="button"
      className="hold"
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={(event) => {
        if ((event.key === "Enter" || event.key === " ") && !event.repeat) start();
      }}
      onKeyUp={(event) => {
        if (event.key === "Enter" || event.key === " ") stop();
      }}
    >
      <span className="hold-fill" style={{ transform: `scaleX(${progress})` }} />
      <span className="hold-label">{label}</span>
    </button>
  );
}
