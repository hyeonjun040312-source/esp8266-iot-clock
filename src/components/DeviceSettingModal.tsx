"use client";

import React, { useState } from "react";
import { ConnectionMode, AppSettings } from "../types/clock";

interface DeviceSettingModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSaveSettings: (settings: AppSettings) => void;
  onTriggerTestAlarm?: () => void;
}

/**
 * ESP8266 연결 모드 및 기기 IP 주소를 설정하는 모달 컴포넌트
 */
export default function DeviceSettingModal({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  onTriggerTestAlarm,
}: DeviceSettingModalProps) {
  const [mode, setMode] = useState<ConnectionMode>(settings.mode);
  const [ip, setIp] = useState<string>(settings.espIp);
  const [interval, setIntervalVal] = useState<number>(settings.refreshInterval);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      mode,
      espIp: ip.trim(),
      refreshInterval: interval,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-700/80 p-5 shadow-2xl text-white">
        {/* 모달 상단 헤더 */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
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
                  d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                />
              </svg>
            </div>
            <h3 className="font-bold text-base">기기 및 연결 설정</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* 폼 설정 영역 */}
        <form onSubmit={handleSave} className="mt-4 space-y-4">
          {/* 연결 모드 선택 */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              통신 모드 선택
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setMode("mock")}
                className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition ${
                  mode === "mock"
                    ? "bg-purple-600/30 border-purple-500 text-purple-200"
                    : "bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-750"
                }`}
              >
                가상 Mock
              </button>
              <button
                type="button"
                onClick={() => setMode("direct")}
                className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition ${
                  mode === "direct"
                    ? "bg-emerald-600/30 border-emerald-500 text-emerald-200"
                    : "bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-750"
                }`}
              >
                ESP8266 직접
              </button>
              <button
                type="button"
                onClick={() => setMode("proxy")}
                className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition ${
                  mode === "proxy"
                    ? "bg-blue-600/30 border-blue-500 text-blue-200"
                    : "bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-750"
                }`}
              >
                Next 서버
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              {mode === "mock" && "• 하드웨어 없이 브라우저에서 실시간 시뮬레이션을 실행합니다."}
              {mode === "direct" && "• 스마트폰과 ESP8266이 같은 WiFi에 연결되어 있어야 합니다."}
              {mode === "proxy" && "• Next.js 웹 서버 백엔드 API를 통해 중계 통신합니다."}
            </p>
          </div>

          {/* ESP8266 IP 주소 입력창 (direct 모드 시) */}
          {mode === "direct" && (
            <div>
              <label htmlFor="esp-ip-input" className="block text-xs font-semibold text-slate-300 mb-1">
                ESP8266 IP 주소 (NodeMCU)
              </label>
              <input
                id="esp-ip-input"
                type="text"
                placeholder="예: 192.168.0.50"
                value={ip}
                onChange={(e) => setIp(e.target.value)}
                className="w-full bg-slate-800 text-white text-sm px-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-cyan-400 font-mono"
              />
              <span className="text-[10px] text-slate-500 mt-0.5 block">
                시리얼 모니터에 출력된 기기 IP 주소를 입력해주세요.
              </span>
            </div>
          )}

          {/* 데이터 갱신 주기 */}
          <div>
            <label htmlFor="refresh-interval-select" className="block text-xs font-semibold text-slate-300 mb-1">
              데이터 갱신 주기
            </label>
            <select
              id="refresh-interval-select"
              value={interval}
              onChange={(e) => setIntervalVal(Number(e.target.value))}
              className="w-full bg-slate-800 text-white text-xs px-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-cyan-400"
            >
              <option value={1000}>1초 (매우 빠름)</option>
              <option value={2000}>2초 (권장)</option>
              <option value={5000}>5초 (절전 모드)</option>
            </select>
          </div>

          {/* 핀 연결 정보 요약 가이드 */}
          <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/60 text-[11px] space-y-1">
            <span className="font-bold text-slate-300 block mb-1">하드웨어 핀 연결도:</span>
            <div className="grid grid-cols-2 gap-1 text-slate-400">
              <div>&bull; DHT11 DATA: <strong className="text-cyan-300">D6 (GPIO12)</strong></div>
              <div>&bull; 부저 (+): <strong className="text-rose-300">D7 (GPIO13)</strong></div>
              <div>&bull; I2C LCD SDA: <strong className="text-emerald-300">D2 (GPIO4)</strong></div>
              <div>&bull; I2C LCD SCL: <strong className="text-emerald-300">D1 (GPIO5)</strong></div>
            </div>
          </div>

          {/* 테스트 알람 트리거 버튼 */}
          {onTriggerTestAlarm && (
            <div className="pt-1">
              <button
                type="button"
                onClick={onTriggerTestAlarm}
                className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition flex items-center justify-center gap-1.5"
              >
                <svg
                  className="w-3.5 h-3.5 text-amber-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
                즉시 테스트 알람 울려보기
              </button>
            </div>
          )}

          {/* 저장 및 닫기 버튼 */}
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 transition"
            >
              취소
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-lg shadow-cyan-600/30 transition"
            >
              설정 저장
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
