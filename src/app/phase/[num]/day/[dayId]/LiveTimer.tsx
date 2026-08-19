"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";

export default function LiveTimer({
  title,
  targetTime,
  onComplete,
  onCancel,
}: {
  title: string;
  targetTime: number; // in seconds
  onComplete: (drifts: number) => void;
  onCancel: () => void;
}) {
  const [timeLeft, setTimeLeft] = useState(targetTime);
  const [drifts, setDrifts] = useState(0);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((t) => t - 1);
      }, 1000);
    } else if (isActive && timeLeft <= 0) {
      setIsActive(false);
      onComplete(drifts);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, drifts, onComplete]);

  const handleDrift = () => {
    if (!isActive) return;
    setDrifts(d => d + 1);
  };

  const startTimer = () => setIsActive(true);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-white text-black flex flex-col items-center justify-center p-8">
      {!isActive && timeLeft === targetTime && (
        <button onClick={onCancel} className="absolute top-8 right-8 text-black hover:text-gray-500 transition-colors">
          <X size={32} />
        </button>
      )}

      <h1 className="text-2xl md:text-4xl font-extrabold tracking-widest uppercase mb-12 text-center">
        {title}
      </h1>

      <div className="text-[6rem] md:text-[10rem] font-bold tracking-tighter tabular-nums leading-none mb-12">
        {formatTime(timeLeft)}
      </div>

      {!isActive && timeLeft === targetTime ? (
        <button 
          onClick={startTimer}
          className="clinical-btn px-12 py-6 text-2xl font-bold tracking-widest uppercase hover:bg-black hover:text-white transition-colors"
        >
          BEGIN
        </button>
      ) : (
        <div className="flex flex-col items-center gap-6">
          <button 
            onClick={handleDrift}
            className="clinical-btn px-16 py-8 text-3xl font-bold tracking-widest uppercase bg-red-900 border-red-900 text-white hover:bg-red-800 transition-colors"
          >
            MIND DRIFTED
          </button>
          <div className="text-gray-500 font-bold tracking-widest uppercase mt-4">
            DRIFTS LOGGED: {drifts}
          </div>
        </div>
      )}
    </div>
  );
}
