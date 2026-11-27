"use client";

import React, { useState, useEffect } from "react";
import { AlarmState } from "../types/clock";
import { getRemainingTimeString } from "../utils/timeUtils";

interface AlarmControllerProps {
  alarm: AlarmState;
  onUpdateAlarm: (enabled: boolean, time: string) => Promise<void>;
  onStopAlarm: () => Promise<void>;
  isLoading: boolean;
}

/**
 * 알람 시간 설정, 켜기/끄기 토글 및 자동 종료를 제어하는 컴포넌트
 */
export default function AlarmController({
  alarm,
  onUpdateAlarm,
  onStopAlarm,
  isLoading,
}: AlarmControllerProps) {
  // 사용자가 편집 중인 시간 (기본값은 현재 알람 시간)
  const [selectedTime, setSelectedTime] = useState<string>(alarm.time || "07:30");
  const [remainingText, setRemainingText] = useState<string>("");

  // 외부 알람 상태 변경 시 선택 시간 동기화
  useEffect(() => {
    if (alarm.time) {
      setSelectedTime(alarm.time);
    }
  }, [alarm.time]);

  // 남은 시간 텍스트 주기적 갱신
  useEffect(() => {
    const updateRemaining = () => {
      setRemainingText(getRemainingTimeString(alarm.time, alarm.enabled));
    };

    updateRemaining();
    const timer = setInterval(updateRemaining, 1000);
    return () => clearInterval(timer);
  }, [alarm.time, alarm.enabled]);

  // 알람 토글 스위치 핸들러
  const handleToggle = async () => {
    await onUpdateAlarm(!alarm.enabled, selectedTime);
  };

  // 시간 변경 핸들러
  const handleTimeChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = e.target.value;
    setSelectedTime(newTime);
    // 이미 알람이 켜져 있는 상태라면 시간 변경 시 즉시 반영
    if (alarm.enabled) {
      await onUpdateAlarm(true, newTime);
    }
  };

  // 빠른 알람 시각 프리셋 버튼 (+10분, 아침 7시, 8시 등)
  const setQuickTime = async (timeStr: string) => {
    setSelectedTime(timeStr);
    await onUpdateAlarm(true, timeStr);
  };

  return (
    <div
      className={`rounded-3xl border transition-all duration-300 p-5 shadow-lg backdrop-blur-md relative overflow-hidden ${
        alarm.isRinging
          ? "bg-rose-950/70 border-rose-500 shadow-rose-900/40 animate-pulse"
          : alarm.enabled
          ? "bg-slate-900/90 border-amber-500/40 shadow-amber-950/20"
          : "bg-slate-900/80 border-slate-800 shadow-black/30"
      }`}
    >
      {/* 카드 상단 타이틀 및 상태 */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
              alarm.isRinging
                ? "bg-rose-500 text-white animate-bounce"
                : alarm.enabled
                ? "bg-amber-500/20 text-amber-400"
                : "bg-slate-800 text-slate-400"
            }`}
          >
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
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              스마트 알람 설정
              {alarm.isRinging && (
                <span className="text-[11px] font-extrabold text-rose-400 animate-pulse">
                  [부저 울림 중!]
                </span>
              )}
            </h3>
            <p className="text-[11px] text-slate-400">D7 패시브 부저 &bull; 자동 종료 연동</p>
          </div>
        </div>

        {/* 대형 토글 스위치 */}
        <button
          type="button"
          onClick={handleToggle}
          disabled={isLoading || alarm.isRinging}
          aria-label={alarm.enabled ? "알람 끄기" : "알람 켜기"}
          className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-slate-900 ${
            alarm.enabled ? "bg-amber-500" : "bg-slate-700"
          } ${isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          <span
            className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
              alarm.enabled ? "translate-x-6" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      {/* 알람 울림 중 경고 및 즉시 끄기 버튼 */}
      {alarm.isRinging && (
        <div className="mb-4 p-3.5 rounded-2xl bg-rose-900/60 border border-rose-500/50 flex flex-col items-center gap-2">
          <div className="text-center">
            <p className="text-sm font-black text-rose-200 animate-pulse">
              🔔 알람이 울리고 있습니다! (D7 부저)
            </p>
            <p className="text-[11px] text-rose-300">
              30초 후 자동으로 OFF 전환되거나, 아래 버튼을 눌러 즉시 끌 수 있습니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onStopAlarm}
            className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm shadow-lg shadow-rose-600/30 active:scale-98 transition flex items-center justify-center gap-2"
          >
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
            알람 지금 끄기
          </button>
        </div>
      )}

      {/* 알람 시간 선택 영역 */}
      <div className="flex items-center gap-3 bg-slate-800/60 p-3 rounded-2xl border border-slate-700/60">
        <div className="flex-1">
          <label htmlFor="alarm-time-input" className="block text-xs text-slate-400 mb-1">
            목표 시간 설정
          </label>
          <input
            id="alarm-time-input"
            type="time"
            value={selectedTime}
            onChange={handleTimeChange}
            disabled={isLoading || alarm.isRinging}
            className="w-full bg-slate-900 text-white font-mono text-2xl font-bold px-3 py-1.5 rounded-xl border border-slate-700 focus:outline-none focus:border-cyan-400 tracking-wider"
          />
        </div>
        <div className="flex flex-col justify-center text-right pr-1">
          <span className="text-[11px] text-slate-400">설정 상태</span>
          <span
            className={`text-xs font-bold mt-0.5 ${
              alarm.enabled ? "text-amber-400" : "text-slate-500"
            }`}
          >
            {alarm.enabled ? "활성화됨" : "비활성화"}
          </span>
        </div>
      </div>

      {/* 빠른 시간 프리셋 버튼 모음 */}
      <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="text-[11px] text-slate-500 shrink-0">빠른 설정:</span>
        {["07:00", "07:30", "08:00", "08:30"].map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => setQuickTime(preset)}
            disabled={isLoading || alarm.isRinging}
            className={`px-2.5 py-1 rounded-lg border font-mono transition text-xs ${
              selectedTime === preset && alarm.enabled
                ? "bg-amber-500/20 border-amber-500/50 text-amber-300 font-bold"
                : "bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700"
            }`}
          >
            {preset}
          </button>
        ))}
      </div>

      {/* 남은 시간 안내 문구 */}
      <div className="mt-3 flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/60">
        <span className="flex items-center gap-1.5">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              alarm.enabled ? "bg-amber-400" : "bg-slate-600"
            }`}
          />
          {remainingText}
        </span>
        <span className="text-[11px] text-slate-500">울린 후 자동 OFF</span>
      </div>
    </div>
  );
}
