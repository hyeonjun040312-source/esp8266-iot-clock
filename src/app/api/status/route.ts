import { NextResponse } from "next/server";

// 서버 메모리 내 스마트 시계 상태 (ESP8266 미연결 시 기본 Mock 데이터로 작동)
const serverState = {
  temperature: 24.2,
  humidity: 51.5,
  alarm: {
    enabled: false,
    time: "07:30",
    isRinging: false,
  },
  device: {
    connected: true,
    ip: "192.168.0.50 (Server Mock)",
    uptime: 3600,
  },
};

/**
 * 스마트 시계 상태 조회 API (GET /api/status)
 */
export async function GET() {
  const now = new Date();
  const hours = now.getHours().toString().padStart(2, "0");
  const minutes = now.getMinutes().toString().padStart(2, "0");
  const seconds = now.getSeconds().toString().padStart(2, "0");
  const timeStr = `${hours}:${minutes}:${seconds}`;
  const dateStr = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, "0")}-${now.getDate().toString().padStart(2, "0")}`;

  // 온도 습도 약간의 랜덤 노이즈
  const tempFluctuation = (Math.random() - 0.5) * 0.2;
  const humFluctuation = (Math.random() - 0.5) * 0.4;
  serverState.temperature = Math.round((serverState.temperature + tempFluctuation) * 10) / 10;
  serverState.humidity = Math.round((serverState.humidity + humFluctuation) * 10) / 10;

  return NextResponse.json({
    time: timeStr,
    date: dateStr,
    temperature: serverState.temperature,
    humidity: serverState.humidity,
    alarm: serverState.alarm,
    device: serverState.device,
  });
}
