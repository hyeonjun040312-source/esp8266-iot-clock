"use client";

import React from "react";
import { SensorData } from "../types/clock";
import { getComfortStatus } from "../utils/timeUtils";

interface EnvironmentCardProps {
  sensor: SensorData;
}

/**
 * DHT11 온습도 센서 측정값 및 쾌적도 모니터링 컴포넌트
 */
export default function EnvironmentCard({ sensor }: EnvironmentCardProps) {
  const comfort = getComfortStatus(sensor.temperature, sensor.humidity);

  // 온도 범위 기준 (0~40도 스케일)
  const tempPercent = Math.min(Math.max(((sensor.temperature - 10) / 30) * 100, 0), 100);
  // 습도 범위 기준 (0~100%)
  const humPercent = Math.min(Math.max(sensor.humidity, 0), 100);

  return (
    <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-5 shadow-lg shadow-black/30 backdrop-blur-md">
      {/* 카드 상단 타이틀 및 상태 */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 00-9.78 2.096A4.001 4.001 0 003 15z"
              />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">실내 온습도 모니터링</h3>
            <p className="text-[11px] text-slate-400">DHT11 센서 (DATA 핀: D6)</p>
          </div>
        </div>

        {/* 쾌적도 상태 뱃지 */}
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 ${comfort.color}`}
        >
          {comfort.status}
        </span>
      </div>

      {/* 온도 및 습도 그리드 */}
      <div className="grid grid-cols-2 gap-3.5">
        {/* 온도 카드 */}
        <div className="rounded-2xl bg-slate-800/60 border border-slate-700/50 p-4 relative overflow-hidden group">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span className="font-medium flex items-center gap-1">
              <svg
                className="w-3.5 h-3.5 text-rose-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
              실내 온도
            </span>
            <span className="text-[10px] text-slate-500">°C</span>
          </div>
          <div className="flex items-baseline gap-1 my-1">
            <span className="text-3xl font-extrabold text-white font-mono">
              {sensor.temperature.toFixed(1)}
            </span>
            <span className="text-sm font-semibold text-rose-400">°C</span>
          </div>

          {/* 프로그레스 바 */}
          <div className="w-full bg-slate-700/60 h-1.5 rounded-full overflow-hidden mt-3">
            <div
              className="bg-gradient-to-r from-blue-400 via-emerald-400 to-rose-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${tempPercent}%` }}
            />
          </div>
        </div>

        {/* 습도 카드 */}
        <div className="rounded-2xl bg-slate-800/60 border border-slate-700/50 p-4 relative overflow-hidden group">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span className="font-medium flex items-center gap-1">
              <svg
                className="w-3.5 h-3.5 text-cyan-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
                />
              </svg>
              실내 습도
            </span>
            <span className="text-[10px] text-slate-500">%</span>
          </div>
          <div className="flex items-baseline gap-1 my-1">
            <span className="text-3xl font-extrabold text-white font-mono">
              {sensor.humidity.toFixed(1)}
            </span>
            <span className="text-sm font-semibold text-cyan-400">%</span>
          </div>

          {/* 프로그레스 바 */}
          <div className="w-full bg-slate-700/60 h-1.5 rounded-full overflow-hidden mt-3">
            <div
              className="bg-gradient-to-r from-cyan-400 to-blue-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${humPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* 실시간 갱신 안내 캡션 */}
      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
        <span>{comfort.description}</span>
        <span>최근 갱신: {sensor.lastUpdated || "대기 중"}</span>
      </div>
    </div>
  );
}
