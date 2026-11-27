"use client";

import React from "react";

interface LcdPreviewProps {
  row1: string;
  row2: string;
  alarmEnabled: boolean;
  isRinging: boolean;
}

/**
 * ESP8266에 연결된 I2C 1602 LCD의 실제 화면을 실시간 시뮬레이션하는 컴포넌트
 * (SDA=D2, SCL=D1 연동)
 */
export default function LcdPreview({
  row1,
  row2,
  alarmEnabled,
  isRinging,
}: LcdPreviewProps) {
  // 16글자로 채우기
  const format16 = (str: string) => (str || "").padEnd(16, " ").slice(0, 16);
  const displayRow1 = format16(row1);
  const displayRow2 = format16(row2);

  return (
    <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-5 shadow-lg shadow-black/30 backdrop-blur-md">
      {/* 상단 타이틀 */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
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
                d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">I2C 1602 LCD 실시간 미러링</h3>
            <p className="text-[11px] text-slate-400">SDA: D2 (GPIO4) &bull; SCL: D1 (GPIO5)</p>
          </div>
        </div>

        {/* 현재 LCD 표시 상태 뱃지 */}
        <span
          className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
            isRinging
              ? "bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse"
              : alarmEnabled
              ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
              : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
          }`}
        >
          {isRinging ? "알람 울림 표기" : alarmEnabled ? "알람 표시 모드" : "표준시간 모드"}
        </span>
      </div>

      {/* 1602 LCD 베젤 하우징 프레임 */}
      <div className="p-3 bg-zinc-950 rounded-2xl border-4 border-zinc-800 shadow-inner">
        {/* LCD 디스플레이 화면 (블루/시안 백라이트 도트 매트릭스 테마) */}
        <div
          className={`relative p-3.5 rounded-lg font-mono font-bold tracking-widest text-base md:text-lg select-none transition-colors duration-300 overflow-hidden shadow-inner ${
            isRinging
              ? "bg-rose-900 text-rose-100 shadow-rose-950/80 animate-pulse"
              : "bg-[#0b2447] text-[#58d7ff] shadow-[#04101e]"
          }`}
          style={{
            textShadow: isRinging
              ? "0 0 8px rgba(254, 205, 211, 0.9)"
              : "0 0 8px rgba(88, 215, 255, 0.8)",
          }}
        >
          {/* LCD 글래스 반사 효과 */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent pointer-events-none" />

          {/* 1행 (Row 1: 16자) */}
          <div className="whitespace-pre flex justify-between border-b border-white/10 pb-1">
            {displayRow1}
          </div>

          {/* 2행 (Row 2: 16자) */}
          <div className="whitespace-pre flex justify-between pt-1">
            {displayRow2}
          </div>
        </div>
      </div>

      {/* LCD 표시 규칙 가이드 설명 */}
      <div className="mt-3 text-[11px] text-slate-400 space-y-1 bg-slate-800/40 p-2.5 rounded-xl border border-slate-700/40">
        <div className="flex items-center gap-1.5 text-slate-300 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
          <span>LCD 동작 규칙 안내:</span>
        </div>
        <p className="pl-3 text-slate-400">
          &bull; <strong>평상시(알람 OFF)</strong>: 표준시간과 온습도만 표시되며 알람 문구가 완전히 숨겨집니다.
        </p>
        <p className="pl-3 text-slate-400">
          &bull; <strong>알람 설정(알람 ON)</strong>: 2행에 알람 시각(<code className="text-amber-300 font-mono">ALARM AT 07:30</code>)이 표시됩니다.
        </p>
        <p className="pl-3 text-slate-400">
          &bull; <strong>알람 종료 후</strong>: 30초 후 자동으로 OFF 전환되며 알람 문구가 사라집니다.
        </p>
      </div>
    </div>
  );
}
