"use client";

import React from "react";
import { getKoreanDayOfWeek } from "../utils/timeUtils";

interface DigitalClockProps {
  currentTime: string;
  currentDate: string;
  alarmEnabled: boolean;
  alarmTime: string;
}

/**
 * 실시간 표준 시계 및 날짜를 표시하는 메인 디지털 시계 컴포넌트
 */
export default function DigitalClock({
  currentTime,
  currentDate,
  alarmEnabled,
  alarmTime,
}: DigitalClockProps) {
  const dayOfWeek = getKoreanDayOfWeek();

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-slate-800/90 to-slate-900/90 border border-slate-700/60 p-6 text-center shadow-xl shadow-black/40 backdrop-blur-md">
      {/* 배경 은은한 빛 효과 */}
      <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-24 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* 상단 날짜 및 요일 */}
      <div className="flex items-center justify-center gap-2 text-xs md:text-sm font-medium text-slate-400 mb-2">
        <svg
          className="w-4 h-4 text-cyan-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        <span>{currentDate}</span>
        <span className="w-1 h-1 rounded-full bg-slate-600" />
        <span className="text-cyan-300 font-semibold">{dayOfWeek}요일</span>
      </div>

      {/* 대형 디지털 시간 디스플레이 */}
      <div className="py-2">
        <h2 className="text-5xl md:text-6xl font-black tracking-tight text-white font-mono drop-shadow-[0_4px_12px_rgba(6,182,212,0.25)]">
          {currentTime || "--:--:--"}
        </h2>
      </div>

      {/* 하단 알람 요약 뱃지 */}
      <div className="mt-3 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors duration-200 bg-slate-900/70 border-slate-700">
        <span
          className={`w-2 h-2 rounded-full ${
            alarmEnabled ? "bg-amber-400 animate-pulse" : "bg-slate-600"
          }`}
        />
        {alarmEnabled ? (
          <span className="text-amber-300">
            알람 켜짐: <strong className="font-mono text-white">{alarmTime}</strong>
          </span>
        ) : (
          <span className="text-slate-400">알람 꺼짐 (평상시 모드)</span>
        )}
      </div>
    </div>
  );
}
