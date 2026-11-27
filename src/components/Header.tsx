"use client";

import React from "react";
import { ConnectionMode, DeviceInfo } from "../types/clock";

interface HeaderProps {
  device: DeviceInfo;
  mode: ConnectionMode;
  onOpenSettings: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
}

/**
 * 모바일 웹 앱 상단 헤더 컴포넌트
 */
export default function Header({
  device,
  mode,
  onOpenSettings,
  onRefresh,
  isRefreshing,
}: HeaderProps) {
  // 모드별 라벨 및 색상
  const getModeBadge = () => {
    switch (mode) {
      case "mock":
        return { text: "MOCK 시뮬레이션", bg: "bg-purple-500/20 text-purple-300 border-purple-500/30" };
      case "direct":
        return { text: "ESP8266 직접연결", bg: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" };
      case "proxy":
        return { text: "서버 프록시", bg: "bg-blue-500/20 text-blue-300 border-blue-500/30" };
      default:
        return { text: "미연결", bg: "bg-gray-500/20 text-gray-300 border-gray-500/30" };
    }
  };

  const badge = getModeBadge();

  return (
    <header className="sticky top-0 z-30 w-full backdrop-blur-md bg-slate-900/80 border-b border-slate-800 px-4 py-3">
      <div className="max-w-md mx-auto flex items-center justify-between">
        {/* 로고 및 서비스 타이틀 */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 text-white font-bold text-lg">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-white tracking-tight">ESP 스마트 시계</h1>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${badge.bg}`}
              >
                {badge.text}
              </span>
            </div>
            <p className="text-xs text-slate-400">NodeMCU &bull; DHT11 &bull; 1602 LCD</p>
          </div>
        </div>

        {/* 액션 버튼 영역 (새로고침, 설정) */}
        <div className="flex items-center gap-1.5">
          {/* 수동 새로고침 버튼 */}
          <button
            type="button"
            onClick={onRefresh}
            aria-label="데이터 새로고침"
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition active:scale-95"
            title="새로고침"
          >
            <svg
              className={`w-5 h-5 ${isRefreshing ? "animate-spin text-cyan-400" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </button>

          {/* 연결 설정 버튼 */}
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="연결 및 기기 설정"
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition active:scale-95 relative"
            title="기기 설정"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            {/* 연결 상태 펄스 점 */}
            <span
              className={`absolute top-2 right-2 w-2 h-2 rounded-full ${
                device.connected ? "bg-emerald-400 animate-pulse" : "bg-red-400"
              }`}
            />
          </button>
        </div>
      </div>
    </header>
  );
}
