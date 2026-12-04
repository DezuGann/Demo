import { useEffect, useMemo, useState } from 'react';

const MILESTONES = [7, 14, 30, 60, 90, 180, 365];

export interface NoContactTimerState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
  nextMilestoneDays: number;
  progressPercent: number;
}

function computeTimerState(startTimestamp?: string | null, nowMs = Date.now()): NoContactTimerState {
  if (!startTimestamp) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalSeconds: 0,
      nextMilestoneDays: 7,
      progressPercent: 0,
    };
  }

  const startMs = new Date(startTimestamp).getTime();
  const diffMs = Math.max(0, nowMs - (Number.isNaN(startMs) ? nowMs : startMs));
  const totalSeconds = Math.floor(diffMs / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const nextMilestoneDays = MILESTONES.find((m) => days < m) ?? days + 30;
  const previousMilestoneDays =
    [...MILESTONES].reverse().find((m) => days >= m) ?? 0;

  const spanSeconds = Math.max(1, (nextMilestoneDays - previousMilestoneDays) * 86400);
  const elapsedInSpan = Math.max(0, totalSeconds - previousMilestoneDays * 86400);
  const progressPercent = Math.min(100, Math.round((elapsedInSpan / spanSeconds) * 100));

  return {
    days,
    hours,
    minutes,
    seconds,
    totalSeconds,
    nextMilestoneDays,
    progressPercent,
  };
}

export function useNoContactTimer(startTimestamp?: string | null): NoContactTimerState {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    setNowMs(Date.now());
    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, [startTimestamp]);

  return useMemo(() => computeTimerState(startTimestamp, nowMs), [startTimestamp, nowMs]);
}
