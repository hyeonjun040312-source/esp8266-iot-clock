# ESP8266 IoT Clock

ESP8266 NodeMCU 기반 스마트 시계 프로젝트입니다. 아두이노 펌웨어와 Next.js 웹 인터페이스를 연동해 시간, 온·습도 환경 데이터, 알람·할 일 및 기기 설정을 제어할 수 있습니다.

---

## 프로젝트 구성

* `ESP_8266_clock/ESP8266clock/ESP8266clock.ino` : ESP8266용 아두이노 펌웨어 소스 코드
* `src/` : Next.js(TypeScript) 기반 웹 애플리케이션 소스 코드
  * `src/app/api/alarm/route.ts`, `src/app/api/status/route.ts` : 알람 및 상태 API 라우트
  * `src/components/` : `DigitalClock`, `AlarmController`, `DeviceSettingModal`, `EnvironmentCard`, `LcdPreview`, `TodoItem`, `Header` 컴포넌트
  * `src/types/`, `src/utils/` : 시계·할 일 타입 정의 및 API/시간 유틸리티
* `package.json`, `package-lock.json`, `tsconfig.json`, `tailwind.config.js` : 웹 프로젝트 의존성 및 설정 파일
* `ESP_8266_clock.pdf` : 프로젝트 보고서

---

## 사전 준비물 (다운로드 및 설치)

### 1. 웹 애플리케이션 실행용
* **Node.js (LTS 버전 권장):** [https://nodejs.org](https://nodejs.org) 에서 다운로드 후 설치 (`npm` 자동 포함)
* **Git (선택 사항):** 터미널에서 `git clone`으로 받을 경우 [https://git-scm.com](https://git-scm.com) 에서 설치 (또는 GitHub 상단 `Code` → `Download ZIP`으로 다운로드 가능)

### 2. 아두이노 펌웨어 업로드용
* **Arduino IDE:** [https://www.arduino.cc/en/software](https://www.arduino.cc/en/software) 에서 다운로드 후 설치
* **ESP8266 보드 패키지 설정:**
  1. Arduino IDE 상단 메뉴 `파일(File)` → `환경설정(Preferences)` 열기
  2. `추가적인 보드 매니저 URL`에 아래 주소를 입력 후 확인
     ```text
     http://arduino.esp8266.com/stable/package_esp8266com_index.json
     ```
  3. `툴(Tools)` → `보드(Board)` → `보드 매니저(Boards Manager)`에서 `esp8266` 검색 후 설치
  4. `툴(Tools)` → `보드(Board)`에서 `NodeMCU 1.0 (ESP-12E Module)` 선택
* **필수 라이브러리 설치 (`스케치` → `라이브러리 포함하기` → `라이브러리 관리`에서 검색):**
  * `LiquidCrystal I2C` (I2C 1602 LCD 제어용)
  * `DHT sensor library` 및 `Adafruit Unified Sensor` (DHT11 온·습도 센서용)
  * `ArduinoJson` (웹 API JSON 데이터 파싱용, 사용 시)

---

## 실행 방법

### 1. 웹 애플리케이션 실행 (Next.js)
1. 프로젝트를 내려받고 프로젝트 폴더로 이동합니다.
   ```bash
   git clone https://github.com/hyeonjun040312-source/esp8266-iot-clock.git
   cd esp8266-iot-clock
   ```
2. 필요한 패키지를 설치합니다.
   ```bash
   npm install
   ```
3. 개발 서버를 실행합니다.
   ```bash
   npm run dev
   ```
4. 웹 브라우저 주소창에 `http://localhost:3000`을 입력해 접속합니다.

### 2. 아두이노 펌웨어 업로드 (ESP8266)
1. Arduino IDE에서 `ESP_8266_clock/ESP8266clock/ESP8266clock.ino` 파일을 엽니다.
2. 코드 상단의 Wi-Fi 이름(SSID), 비밀번호 및 웹 서버 주소를 본인 환경에 맞게 수정합니다.
3. PC와 ESP8266 보드를 USB 케이블로 연결한 뒤 포트(COM)를 선택하고 **업로드(→)** 버튼을 누릅니다.
