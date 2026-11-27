"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Header from "../components/Header";
import DigitalClock from "../components/DigitalClock";
import EnvironmentCard from "../components/EnvironmentCard";
import AlarmController from "../components/AlarmController";
import DeviceSettingModal from "../components/DeviceSettingModal";
import { SmartClockStatus, AppSettings } from "../types/clock";
import {
  fetchClockStatus,
  updateAlarmSettings,
  stopRingingAlarm,
} from "../utils/apiClient";

const DEFAULT_ESP_IP = "192.168.45.145";

const initialStatus: SmartClockStatus = {
  currentTime: "00:00:00",
  currentDate: "2026-11-26",
  sensor: {
    temperature: 24.5,
    humidity: 50.0,
    lastUpdated: "--:--:--",
  },
  alarm: {
    enabled: false,
    time: "07:30",
    isRinging: false,
  },
  device: {
    connected: false,
    ip: DEFAULT_ESP_IP,
    uptime: 0,
    freeHeap: 0,
  },
  lcdRow1: "    00:00:00    ",
  lcdRow2: "                ",
};

export default function SmartClockPage() {
  const [settings, setSettings] = useState<AppSettings>({
    mode: "direct",
    espIp: DEFAULT_ESP_IP,
    refreshInterval: 2000,
  });

  const [status, setStatus] = useState<SmartClockStatus>(initialStatus);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const showToast = useCallback((msg: string) => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToastMessage(msg);
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("esp8266_smart_clock_settings");
      if (saved) {
        const parsed = JSON.parse(saved);
        setSettings((prev) => ({
          ...prev,
          ...parsed,
          espIp: parsed.espIp || DEFAULT_ESP_IP,
        }));
      }
    } catch {
      // 무시
    }
  }, []);

  const handleSaveSettings = (newSettings: AppSettings) => {
    const normalized: AppSettings = {
      ...newSettings,
      espIp: newSettings.espIp?.trim() || DEFAULT_ESP_IP,
    };
    setSettings(normalized);
    try {
      localStorage.setItem("esp8266_smart_clock_settings", JSON.stringify(normalized));
    } catch {
      // 무시
    }
    showToast(`통신 모드가 [${normalized.mode.toUpperCase()}]로 변경되었습니다.`);
  };

  const loadStatus = useCallback(async () => {
    try {
      const targetIp = settings.espIp?.trim() || DEFAULT_ESP_IP;
      const data = await fetchClockStatus(settings.mode, targetIp);
      setStatus((prev) => ({
        ...data,
        currentTime: data.currentTime || prev.currentTime,
        currentDate: data.currentDate || prev.currentDate,
      }));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "상태 조회 실패";
      setStatus((prev) => ({
        ...prev,
        device: { ...prev.device, connected: false },
      }));
      if (settings.mode !== "mock") {
        showToast(`기기 연결 오류: ${msg}`);
      }
    }
  }, [settings.mode, settings.espIp, showToast]);

  useEffect(() => {
    loadStatus();
    const interval = setInterval(() => {
      loadStatus();
    }, settings.refreshInterval);

    return () => clearInterval(interval);
  }, [loadStatus, settings.refreshInterval]);

  useEffect(() => {
    const tickTimer = setInterval(() => {
      setStatus((prev) => {
        let h: number;
        let m: number;
        let s: number;

        const parts = (prev.currentTime || "").split(":").map(Number);
        if (
          parts.length === 3 &&
          !parts.some(Number.isNaN) &&
          prev.currentTime !== "00:00:00"
        ) {
          [h, m, s] = parts;
          s += 1;
          if (s >= 60) {
            s = 0;
            m += 1;
          }
          if (m >= 60) {
            m = 0;
            h = (h + 1) % 24;
          }
        } else {
          const now = new Date();
          h = now.getHours();
          m = now.getMinutes();
          s = now.getSeconds();
        }

        const nextTime = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
        return {
          ...prev,
          currentTime: nextTime,
        };
      });
    }, 1000);

    return () => clearInterval(tickTimer);
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadStatus();
    setTimeout(() => setIsRefreshing(false), 500);
    showToast("최신 데이터를 갱신했습니다.");
  };

  const handleUpdateAlarm = async (enabled: boolean, time: string) => {
    setIsActionLoading(true);
    const targetIp = settings.espIp?.trim() || DEFAULT_ESP_IP;
    try {
      await updateAlarmSettings(settings.mode, { enabled, time }, targetIp);

      setStatus((prev) => ({
        ...prev,
        alarm: {
          ...prev.alarm,
          enabled,
          time,
          isRinging: false,
        },
      }));

      showToast(
        enabled
          ? `알람이 [${time}]에 설정되었습니다.`
          : "알람이 해제되었습니다."
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "알람 설정 실패";
      showToast(`오류: ${msg}`);
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleStopAlarm = async () => {
    setIsActionLoading(true);
    const targetIp = settings.espIp?.trim() || DEFAULT_ESP_IP;
    try {
      await stopRingingAlarm(settings.mode, targetIp);
      setStatus((prev) => ({
        ...prev,
        alarm: {
          ...prev.alarm,
          enabled: false,
          isRinging: false,
        },
      }));
      showToast("알람이 종료되었습니다.");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "알람 종료 실패";
      showToast(`오류: ${msg}`);
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleTriggerTestAlarm = async () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const testTime = `${hh}:${mm}`;
    await handleUpdateAlarm(true, testTime);
    showToast(`현재 시각(${testTime}) 기준 알람이 전송되었습니다.`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col pb-10">
      <Header
        device={status.device}
        mode={settings.mode}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      />

      <main className="flex-1 w-full max-w-md mx-auto px-4 pt-4 space-y-4">
        <DigitalClock
          currentTime={status.currentTime}
          currentDate={status.currentDate}
          alarmEnabled={status.alarm.enabled}
          alarmTime={status.alarm.time}
        />

        <EnvironmentCard sensor={status.sensor} />

        <AlarmController
          alarm={status.alarm}
          onUpdateAlarm={handleUpdateAlarm}
          onStopAlarm={handleStopAlarm}
          isLoading={isActionLoading}
        />
      </main>

      <DeviceSettingModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={handleSaveSettings}
        onTriggerTestAlarm={handleTriggerTestAlarm}
      />

      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-xs w-full px-4 animate-bounce">
          <div className="bg-slate-800/95 border border-slate-700 text-white text-xs py-2.5 px-4 rounded-2xl shadow-xl text-center backdrop-blur-md">
            {toastMessage}
          </div>
        </div>
      )}
    </div>
  );
}