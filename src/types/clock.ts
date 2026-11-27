/**
 * ESP8266 스마트 시계 애플리케이션 타입 정의
 */

// 센서 측정 데이터 인터페이스
export interface SensorData {
  temperature: number; // 실내 온도 (°C)
  humidity: number;    // 실내 습도 (%)
  lastUpdated: string; // 마지막 업데이트 시각
}

// 알람 설정 및 상태 인터페이스
export interface AlarmState {
  enabled: boolean;    // 알람 활성화 여부
  time: string;        // 알람 설정 시각 (HH:mm)
  isRinging: boolean;  // 현재 알람 울림 중 여부
  autoOffSeconds?: number; // 알람 울린 후 자동 꺼짐까지 남은 초
}

// ESP8266 디바이스 상태 인터페이스
export interface DeviceInfo {
  connected: boolean;  // 기기 연결 여부
  ip: string;          // 기기 IP 주소
  rssi?: number;       // WiFi 신호 강도 (dBm)
  uptime?: number;     // 가동 시간 (초)
  freeHeap?: number;   // 잔여 힙 메모리 (bytes)
}

// 스마트 시계 전체 상태 인터페이스
export interface SmartClockStatus {
  currentTime: string; // 현재 표준 시각 (HH:mm:ss)
  currentDate: string; // 현재 날짜 (YYYY-MM-DD)
  sensor: SensorData;  // 온습도 센서 데이터
  alarm: AlarmState;   // 알람 상태
  device: DeviceInfo;  // 디바이스 정보
  lcdRow1: string;     // LCD 1행 표시 문자열 (16자)
  lcdRow2: string;     // LCD 2행 표시 문자열 (16자)
}

// 연결 모드 타입
export type ConnectionMode = 'mock' | 'direct' | 'proxy';

// 설정 저장 인터페이스
export interface AppSettings {
  mode: ConnectionMode;
  espIp: string;
  refreshInterval: number; // ms
}
