/**
 * ESP8266 디바이스 및 API 통신 클라이언트
 * - 로컬 Mock 모드 지원
 * - ESP8266 로컬 네트워크 직접 통신 (Direct Mode)
 * - Next.js API 라우트 프록시 통신 (Proxy Mode)
 */

import { SmartClockStatus, AlarmState } from "../types/clock";
import { getFormattedCurrentTime, getFormattedCurrentDate, generateLcdText } from "./timeUtils";

let mockTemp = 24.5;
let mockHum = 52.0;
let mockAlarmState: AlarmState = {
  enabled: false,
  time: "07:30",
  isRinging: false,
};
let mockAlarmRingingStartTime = 0;
let lastDisplayedSeconds: number | null = null;

function parseTimeToSeconds(timeStr: string): number | null {
  const parts = timeStr.split(":");
  if (parts.length !== 3) return null;
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  const s = Number(parts[2]);
  if ([h, m, s].some((v) => Number.isNaN(v))) return null;
  return h * 3600 + m * 60 + s;
}

function secondsToTimeString(totalSec: number): string {
  const normalized = ((totalSec % 86400) + 86400) % 86400;
  const h = Math.floor(normalized / 3600);
  const m = Math.floor((normalized % 3600) / 60);
  const s = normalized % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function updateMockSimulation(): SmartClockStatus {
  const now = new Date();
  const timeStr = getFormattedCurrentTime(now);
  const dateStr = getFormattedCurrentDate(now);
  const currentHM = timeStr.slice(0, 5);

  mockTemp += (Math.random() - 0.49) * 0.1;
  mockHum += (Math.random() - 0.49) * 0.2;
  mockTemp = Math.min(28, Math.max(19, mockTemp));
  mockHum = Math.min(75, Math.max(30, mockHum));

  if (mockAlarmState.enabled && !mockAlarmState.isRinging) {
    if (mockAlarmState.time === currentHM && now.getSeconds() === 0) {
      mockAlarmState.isRinging = true;
      mockAlarmRingingStartTime = Date.now();
    }
  }

  if (mockAlarmState.isRinging) {
    const elapsedSeconds = Math.floor((Date.now() - mockAlarmRingingStartTime) / 1000);
    if (elapsedSeconds >= 30) {
      mockAlarmState.isRinging = false;
      mockAlarmState.enabled = false;
    }
  }

  const lcd = generateLcdText(
    timeStr,
    mockTemp,
    mockHum,
    mockAlarmState.enabled,
    mockAlarmState.time,
    mockAlarmState.isRinging
  );

  return {
    currentTime: timeStr,
    currentDate: dateStr,
    sensor: {
      temperature: Math.round(mockTemp * 10) / 10,
      humidity: Math.round(mockHum * 10) / 10,
      lastUpdated: timeStr,
    },
    alarm: { ...mockAlarmState },
    device: {
      connected: true,
      ip: "192.168.0.123 (Mock)",
      rssi: -58,
      uptime: Math.floor(performance.now() / 1000),
      freeHeap: 28410,
    },
    lcdRow1: lcd.row1,
    lcdRow2: lcd.row2,
  };
}

export async function fetchClockStatus(
  mode: "mock" | "direct" | "proxy",
  espIp?: string
): Promise<SmartClockStatus> {
  if (mode === "mock") {
    return updateMockSimulation();
  }

  if (mode === "direct" && espIp) {
    const cleanIp = espIp.replace(/^https?:\/\//, "").replace(/\/$/, "");
    const response = await fetch(`http://${cleanIp}/api/status`, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(3500),
    });

    if (!response.ok) {
      throw new Error(`기기 응답 오류 (${response.status})`);
    }

    const data = await response.json();
    return formatDeviceData(data);
  }

  const res = await fetch("/api/status", {
    method: "GET",
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error("서버 API 오류");
  }
  const data = await res.json();
  return formatDeviceData(data);
}

export async function updateAlarmSettings(
  mode: "mock" | "direct" | "proxy",
  payload: { enabled: boolean; time: string },
  espIp?: string
): Promise<{ success: boolean; message: string }> {
  if (mode === "mock") {
    mockAlarmState.enabled = payload.enabled;
    mockAlarmState.time = payload.time;
    if (!payload.enabled) {
      mockAlarmState.isRinging = false;
    }
    return { success: true, message: "Mock 알람 설정이 변경되었습니다." };
  }

  const [hStr, mStr] = payload.time.split(":");
  const alarmHour = Number(hStr ?? 7);
  const alarmMinute = Number(mStr ?? 0);

  const bodyPayload = {
    enabled: payload.enabled,
    time: payload.time,
    alarmEnabled: payload.enabled,
    alarmHour,
    alarmMinute,
  };

  if (mode === "direct" && espIp) {
    const cleanIp = espIp.replace(/^https?:\/\//, "").replace(/\/$/, "");
    const response = await fetch(`http://${cleanIp}/api/alarm`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bodyPayload),
      signal: AbortSignal.timeout(4000),
    });

    if (!response.ok) {
      throw new Error(`기기 알람 설정 실패 (${response.status})`);
    }
    return { success: true, message: "알람 설정이 기기에 반영되었습니다." };
  }

  const res = await fetch("/api/alarm", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bodyPayload),
  });
  if (!res.ok) {
    throw new Error(`서버 알람 설정 실패 (${res.status})`);
  }
  return { success: true, message: "알람 설정이 저장되었습니다." };
}

export async function stopRingingAlarm(
  mode: "mock" | "direct" | "proxy",
  espIp?: string
): Promise<{ success: boolean; message: string }> {
  if (mode === "mock") {
    mockAlarmState.isRinging = false;
    mockAlarmState.enabled = false;
    return { success: true, message: "Mock 알람이 종료되었습니다." };
  }

  return updateAlarmSettings(mode, { enabled: false, time: mockAlarmState.time }, espIp);
}

function formatDeviceData(data: Record<string, unknown>): SmartClockStatus {
  const now = new Date();
  let timeStr = typeof data.time === "string" ? data.time : getFormattedCurrentTime(now);

  // 보드 NTP 재동기화로 수 초 뒤로 밀리는 역행 방지
  const incomingSec = parseTimeToSeconds(timeStr);
  if (incomingSec !== null && lastDisplayedSeconds !== null) {
    const diff = lastDisplayedSeconds - incomingSec;
    if (diff > 0 && diff <= 10) {
      timeStr = secondsToTimeString(lastDisplayedSeconds);
    }
  }
  const finalSec = parseTimeToSeconds(timeStr);
  if (finalSec !== null) {
    lastDisplayedSeconds = finalSec;
  }

  const dateStr = typeof data.date === "string" ? data.date : getFormattedCurrentDate(now);
  const temp = typeof data.temperature === "number" ? data.temperature : 25.0;
  const hum = typeof data.humidity === "number" ? data.humidity : 50.0;

  const alarmRaw = (data.alarm || {}) as Record<string, unknown>;
  const alarmEnabled =
    typeof data.alarmEnabled === "boolean"
      ? data.alarmEnabled
      : Boolean(alarmRaw.enabled);

  const hasHourMin =
    typeof data.alarmHour === "number" && typeof data.alarmMinute === "number";
  const alarmTime = hasHourMin
    ? `${String(data.alarmHour).padStart(2, "0")}:${String(data.alarmMinute).padStart(2, "0")}`
    : typeof alarmRaw.time === "string"
      ? alarmRaw.time
      : "07:30";

  const isRinging =
    typeof data.alarmRinging === "boolean"
      ? data.alarmRinging
      : Boolean(alarmRaw.isRinging);

  const deviceRaw = (data.device || {}) as Record<string, unknown>;
  const lcd = generateLcdText(timeStr, temp, hum, alarmEnabled, alarmTime, isRinging);

  return {
    currentTime: timeStr,
    currentDate: dateStr,
    sensor: {
      temperature: temp,
      humidity: hum,
      lastUpdated: timeStr,
    },
    alarm: {
      enabled: alarmEnabled,
      time: alarmTime,
      isRinging,
    },
    device: {
      connected: true,
      ip: typeof data.ip === "string" ? data.ip : (deviceRaw.ip as string) || "ESP8266",
      rssi: typeof deviceRaw.rssi === "number" ? deviceRaw.rssi : undefined,
      uptime: typeof deviceRaw.uptime === "number" ? deviceRaw.uptime : undefined,
      freeHeap: typeof deviceRaw.freeHeap === "number" ? deviceRaw.freeHeap : undefined,
    },
    lcdRow1: (data.lcdRow1 as string) || lcd.row1,
    lcdRow2: (data.lcdRow2 as string) || lcd.row2,
  };
}