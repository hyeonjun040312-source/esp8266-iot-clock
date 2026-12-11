#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <ArduinoJson.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <DHT.h>
#include <time.h>

const char* WIFI_SSID = "403CLASS";
const char* WIFI_PASSWORD = "403CLASS";

#define DHT_PIN D6
#define DHT_TYPE DHT11
#define BUZZER_PIN D7
#define LCD_SDA_PIN D2
#define LCD_SCL_PIN D1
#define LCD_ADDR 0x27

LiquidCrystal_I2C lcd(LCD_ADDR, 16, 2);
DHT dht(DHT_PIN, DHT_TYPE);
ESP8266WebServer server(80);

float currentTemp = 24.5;
float currentHum = 50.0;

bool alarmEnabled = false;
int alarmHour = 7;
int alarmMinute = 30;
bool alarmRinging = false;
unsigned long alarmRingStartMs = 0;
const unsigned long ALARM_DURATION_MS = 30000;

int lastTriggeredMinute = -1;
unsigned long lastSensorReadMs = 0;
unsigned long lastLcdUpdateMs = 0;
unsigned long lastBuzzerToggleMs = 0;
bool buzzerToneState = false;

String currentTimeStr = "00:00:00";
String currentDateStr = "2026-11-26";
String lastRow1 = "";
String lastRow2 = "";

String twoDigits(int v) {
  if (v < 0) v = 0;
  return (v < 10 ? "0" : "") + String(v);
}

String getAlarmTimeStr() {
  return twoDigits(alarmHour) + ":" + twoDigits(alarmMinute);
}

void updateTimeFromNTP() {
  time_t now = time(nullptr);
  if (now < 1700000000) return;

  struct tm timeinfo;
  localtime_r(&now, &timeinfo);

  int year = timeinfo.tm_year + 1900;
  int month = timeinfo.tm_mon + 1;
  int day = timeinfo.tm_mday;
  int hour = timeinfo.tm_hour;
  int minute = timeinfo.tm_min;
  int second = timeinfo.tm_sec;

  currentDateStr = String(year) + "-" + twoDigits(month) + "-" + twoDigits(day);
  currentTimeStr = twoDigits(hour) + ":" + twoDigits(minute) + ":" + twoDigits(second);

  if (alarmEnabled && !alarmRinging) {
    if (hour == alarmHour && minute == alarmMinute && lastTriggeredMinute != minute) {
      alarmRinging = true;
      alarmRingStartMs = millis();
      lastTriggeredMinute = minute;
    }
  }

  if (minute != alarmMinute) {
    lastTriggeredMinute = -1;
  }

  if (alarmRinging && (millis() - alarmRingStartMs >= ALARM_DURATION_MS)) {
    alarmRinging = false;
    alarmEnabled = false;
    noTone(BUZZER_PIN);
  }
}

void buildLcdLines(String& row1, String& row2) {
  // 첫째 줄 가운데: 현재 시간만 표시
  String centeredTime = "    " + currentTimeStr + "    ";
  row1 = centeredTime.substring(0, 16);

  if (alarmRinging) {
    row1 = "** WAKE UP! **  ";
    String line2 = "ALARM  " + getAlarmTimeStr();
    while (line2.length() < 16) line2 += " ";
    row2 = line2.substring(0, 16);
    return;
  }

  // 둘째 줄: 알람 설정 시에만 알람 시간 표시, 평소/종료 후에는 공백
  if (alarmEnabled) {
    String line2 = "ALARM  " + getAlarmTimeStr();
    while (line2.length() < 16) line2 += " ";
    row2 = line2.substring(0, 16);
  } else {
    row2 = "                ";
  }
}

void refreshLcdIfNeeded() {
  if (millis() - lastLcdUpdateMs < 250) return;
  lastLcdUpdateMs = millis();

  String row1, row2;
  buildLcdLines(row1, row2);

  if (row1 != lastRow1) {
    lcd.setCursor(0, 0);
    lcd.print(row1);
    lastRow1 = row1;
  }
  if (row2 != lastRow2) {
    lcd.setCursor(0, 1);
    lcd.print(row2);
    lastRow2 = row2;
  }
}

void updateBuzzer() {
  if (!alarmRinging) {
    noTone(BUZZER_PIN);
    buzzerToneState = false;
    return;
  }

  if (millis() - lastBuzzerToggleMs >= 300) {
    lastBuzzerToggleMs = millis();
    buzzerToneState = !buzzerToneState;
    if (buzzerToneState) {
      tone(BUZZER_PIN, 1047);
    } else {
      noTone(BUZZER_PIN);
    }
  }
}

void readSensorIfNeeded() {
  if (millis() - lastSensorReadMs < 3000) return;
  lastSensorReadMs = millis();

  float h = dht.readHumidity();
  float t = dht.readTemperature();
  if (!isnan(h) && !isnan(t)) {
    currentHum = round(h * 10.0) / 10.0;
    currentTemp = round(t * 10.0) / 10.0;
  }
}

void setCorsHeaders() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  server.sendHeader("Access-Control-Allow-Headers", "Content-Type, Accept");
}

void handleOptions() {
  setCorsHeaders();
  server.send(204);
}

void handleGetStatus() {
  setCorsHeaders();
  updateTimeFromNTP();

  String row1, row2;
  buildLcdLines(row1, row2);

  StaticJsonDocument<512> doc;
  doc["time"] = currentTimeStr;
  doc["date"] = currentDateStr;
  doc["temperature"] = currentTemp;
  doc["humidity"] = currentHum;
  doc["alarmEnabled"] = alarmEnabled;
  doc["alarmHour"] = alarmHour;
  doc["alarmMinute"] = alarmMinute;
  doc["alarmRinging"] = alarmRinging;
  doc["ip"] = WiFi.localIP().toString();
  doc["lcdRow1"] = row1;
  doc["lcdRow2"] = row2;

  JsonObject sensorObj = doc.createNestedObject("sensor");
  sensorObj["temperature"] = currentTemp;
  sensorObj["humidity"] = currentHum;

  JsonObject alarmObj = doc.createNestedObject("alarm");
  alarmObj["enabled"] = alarmEnabled;
  alarmObj["time"] = getAlarmTimeStr();
  alarmObj["isRinging"] = alarmRinging;

  JsonObject devObj = doc.createNestedObject("device");
  devObj["connected"] = true;
  devObj["ip"] = WiFi.localIP().toString();
  devObj["rssi"] = WiFi.RSSI();
  devObj["uptime"] = millis() / 1000;
  devObj["freeHeap"] = ESP.getFreeHeap();

  String output;
  serializeJson(doc, output);
  server.send(200, "application/json", output);
}

void handlePostAlarm() {
  setCorsHeaders();

  if (!server.hasArg("plain")) {
    server.send(400, "application/json", "{\"error\":\"Empty body\"}");
    return;
  }

  StaticJsonDocument<256> doc;
  DeserializationError err = deserializeJson(doc, server.arg("plain"));
  if (err) {
    server.send(400, "application/json", "{\"error\":\"Invalid JSON\"}");
    return;
  }

  if (doc.containsKey("alarmEnabled")) {
    alarmEnabled = doc["alarmEnabled"].as<bool>();
  } else if (doc.containsKey("enabled")) {
    alarmEnabled = doc["enabled"].as<bool>();
  }

  if (doc.containsKey("alarmHour") && doc.containsKey("alarmMinute")) {
    alarmHour = constrain(doc["alarmHour"].as<int>(), 0, 23);
    alarmMinute = constrain(doc["alarmMinute"].as<int>(), 0, 59);
  } else if (doc.containsKey("time")) {
    String tStr = doc["time"].as<String>();
    int colonIdx = tStr.indexOf(':');
    if (colonIdx > 0) {
      alarmHour = constrain(tStr.substring(0, colonIdx).toInt(), 0, 23);
      alarmMinute = constrain(tStr.substring(colonIdx + 1, colonIdx + 3).toInt(), 0, 59);
    }
  }

  if (!alarmEnabled) {
    alarmRinging = false;
    noTone(BUZZER_PIN);
  }

  lastLcdUpdateMs = 0;
  refreshLcdIfNeeded();

  server.send(200, "application/json", "{\"ok\":true}");
}

void setup() {
  Serial.begin(115200);
  pinMode(BUZZER_PIN, OUTPUT);
  noTone(BUZZER_PIN);

  Wire.begin(LCD_SDA_PIN, LCD_SCL_PIN);
  lcd.init();
  lcd.backlight();
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("NEW LCD READY   ");
  delay(1000);

  dht.begin();

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println(WiFi.localIP());

  lcd.clear();
  lastRow1 = "";
  lastRow2 = "";

  configTime(9 * 3600, 0, "pool.ntp.org", "time.nist.gov");

  server.on("/api/status", HTTP_GET, handleGetStatus);
  server.on("/api/status", HTTP_OPTIONS, handleOptions);
  server.on("/api/alarm", HTTP_POST, handlePostAlarm);
  server.on("/api/alarm", HTTP_OPTIONS, handleOptions);
  server.onNotFound([]() {
    setCorsHeaders();
    if (server.method() == HTTP_OPTIONS) {
      server.send(204);
      return;
    }
    server.send(404, "application/json", "{\"error\":\"Not found\"}");
  });

  server.begin();
}

void loop() {
  server.handleClient();
  updateTimeFromNTP();
  readSensorIfNeeded();
  updateBuzzer();
  refreshLcdIfNeeded();
}
