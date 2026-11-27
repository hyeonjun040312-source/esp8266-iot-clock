/**
 * 스마트 시계 시간 및 LCD 포맷팅 관련 유틸리티 함수 모음
 */

/**
 * 2자리 숫자로 패딩하는 함수 (예: 7 -> "07")
 */
export function padZero(num: number): string {
  return num.toString().padStart(2, "0");
}

/**
 * 현재 한국 표준시 기준 시각 문자열 반환 (HH:mm:ss)
 */
export function getFormattedCurrentTime(date: Date = new Date()): string {
  const hours = padZero(date.getHours());
  const minutes = padZero(date.getMinutes());
  const seconds = padZero(date.getSeconds());
  return `${hours}:${minutes}:${seconds}`;
}

/**
 * 현재 날짜 문자열 반환 (YYYY-MM-DD)
 */
export function getFormattedCurrentDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = padZero(date.getMonth() + 1);
  const day = padZero(date.getDate());
  return `${year}-${month}-${day}`;
}

/**
 * 현재 요일 반환 (월~일)
 */
export function getKoreanDayOfWeek(date: Date = new Date()): string {
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  return days[date.getDay()];
}

/**
 * 알람까지 남은 시간 텍스트 계산
 * @param alarmTime "HH:mm" 형태의 알람 시간 문자열
 * @param enabled 알람 활성화 여부
 */
export function getRemainingTimeString(alarmTime: string, enabled: boolean): string {
  if (!enabled || !alarmTime) {
    return "알람이 꺼져 있습니다";
  }

  const parts = alarmTime.split(":");
  if (parts.length !== 2) return "설정 오류";

  const targetHour = parseInt(parts[0], 10);
  const targetMinute = parseInt(parts[1], 10);

  const now = new Date();
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();
  const currentSecond = now.getSeconds();

  let targetDate = new Date(now);
  targetDate.setHours(targetHour, targetMinute, 0, 0);

  // 이미 오늘 지난 시간이면 다음 날로 계산
  if (targetDate.getTime() <= now.getTime()) {
    targetDate.setDate(targetDate.getDate() + 1);
  }

  const diffMs = targetDate.getTime() - now.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const hours = Math.floor(diffSec / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);

  if (hours === 0 && minutes === 0) {
    return "곧 알람이 울립니다!";
  }
  if (hours === 0) {
    return `${minutes}분 후 알람이 울립니다`;
  }
  return `${hours}시간 ${minutes}분 후 알람이 울립니다`;
}

/**
 * 16x2 LCD 문자열 생성기 (ESP8266 펌웨어 표시 로직과 100% 동일)
 * 
 * [규칙]
 * 1. 알람 OFF 상태:
 *    - Row 1: 표준시간 (HH:MM:SS)을 중앙 정렬하여 깔끔히 표시
 *    - Row 2: 온습도 (예: "T:24.5C  H:50% ") 표시 (알람 문구 없음)
 * 2. 알람 ON 상태:
 *    - Row 1: 표준시간 표시 ("    14:20:05    ")
 *    - Row 2: 알람 시각 표시 ("ALARM AT  07:30 ")
 * 3. 알람 울림 상태:
 *    - Row 1: "** WAKE UP! **  "
 *    - Row 2: "  ALARM RING!   "
 */
export function generateLcdText(
  timeStr: string,
  temperature: number,
  humidity: number,
  alarmEnabled: boolean,
  alarmTime: string,
  isRinging: boolean
): { row1: string; row2: string } {
  if (isRinging) {
    return {
      row1: "** WAKE UP! **  ",
      row2: "  ALARM RING!   ",
    };
  }

  // Row 1: 표준 시각 중앙 정렬 ("    HH:MM:SS    ")
  const paddedTime = `    ${timeStr}    `.slice(0, 16);

  let row2 = "";
  if (alarmEnabled && alarmTime) {
    // 알람 ON 상태: 알람 설정 시각 명시 ("ALARM AT  HH:MM ")
    row2 = `ALARM AT  ${alarmTime} `.padEnd(16, " ").slice(0, 16);
  } else {
    // 알람 OFF 상태: 온습도만 표시 ("T:24C    H:50%  ")
    const tempPart = `T:${Math.round(temperature)}C`;
    const humPart = `H:${Math.round(humidity)}%`;
    row2 = `${tempPart.padEnd(8, " ")}${humPart.padStart(8, " ")}`.slice(0, 16);
  }

  return {
    row1: paddedTime,
    row2: row2,
  };
}

/**
 * 온습도 상태에 따른 쾌적도 분석 반환
 */
export function getComfortStatus(
  temperature: number,
  humidity: number
): { status: string; color: string; description: string } {
  if (temperature < 18) {
    return { status: "쌀쌀함", color: "text-blue-400", description: "난방이 필요할 수 있습니다." };
  }
  if (temperature > 28) {
    return { status: "더움", color: "text-red-400", description: "냉방 또는 환기가 필요합니다." };
  }
  if (humidity < 35) {
    return { status: "건조함", color: "text-amber-400", description: "가습기 사용을 권장합니다." };
  }
  if (humidity > 65) {
    return { status: "다습함", color: "text-indigo-400", description: "제습 또는 환기를 권장합니다." };
  }
  return { status: "쾌적함", color: "text-emerald-400", description: "온도와 습도가 매우 적정합니다." };
}
