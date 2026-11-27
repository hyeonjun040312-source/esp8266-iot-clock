import { NextResponse } from "next/server";

interface AlarmRequest {
  enabled?: boolean;
  time?: string;
}

// 서버 상태
let serverAlarm = {
  enabled: false,
  time: "07:30",
  isRinging: false,
};

/**
 * 알람 상태 조회 (GET /api/alarm)
 */
export async function GET() {
  return NextResponse.json(serverAlarm);
}

/**
 * 알람 설정 및 제어 API (POST /api/alarm)
 */
export async function POST(request: Request) {
  try {
    const body: AlarmRequest = await request.json();

    if (typeof body.enabled === "boolean") {
      serverAlarm.enabled = body.enabled;
      if (!body.enabled) {
        serverAlarm.isRinging = false;
      }
    }

    if (typeof body.time === "string" && /^([01]\d|2[0-3]):([0-5]\d)$/.test(body.time)) {
      serverAlarm.time = body.time;
    }

    return NextResponse.json({
      success: true,
      message: "알람 설정이 저장되었습니다.",
      alarm: serverAlarm,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "잘못된 요청 형식입니다." },
      { status: 400 }
    );
  }
}
