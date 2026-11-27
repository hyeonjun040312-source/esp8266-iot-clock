# Project Context: 할 일 관리 웹 애플리케이션

## 1. 프로젝트 개요 및 기술 스택 (Project Overview & Tech Stack)
- **프로젝트 목적**: 사용자별 할 일(To-Do) 등록, 수정, 완료 상태 관리 및 필터링 기능을 제공하는 웹 애플리케이션
- **프레임워크**: Next.js (App Router)
- **언어**: TypeScript
- **스타일링**: Tailwind CSS

## 2. 작업 컨벤션 및 구조 (Conventions & Structure)
- **디렉토리 구조**:
  - `src/app/`: 페이지 라우팅 및 레이아웃 구성
  - `src/components/`: 재사용 가능한 UI 컴포넌트 (모든 UI 컴포넌트는 반드시 이 디렉토리 하위에 생성)
  - `src/types/`: TypeScript 인터페이스 및 타입 정의
- **명명 규칙**:
  - 컴포넌트 파일명: 파스칼 케이스(`PascalCase.tsx`, 예: `TodoItem.tsx`) 사용
  - 유틸리티 및 훅 파일명: 카멜 케이스(`camelCase.ts`) 사용
- **작성 원칙**:
  - 모든 코드 주석과 설명은 한국어로 작성한다.
  - 컴포넌트는 단일 책임 원칙에 따라 간결하게 분리한다.

## 3. 실행 및 검증 명령어 (Execution & Verification)
- **개발 서버 실행**: `npm run dev`
- **프로덕션 빌드**: `npm run build`
- **정적 분석 및 검증**: `npm run lint` (코드 생성 및 수정 후 반드시 실행하여 문법 및 타입 오류를 자가 검증할 것)

## 4. 제약 및 금지 사항 (Guardrails - Do Not)
- 환경 변수 파일(`.env`, `.env.local` 등)은 절대 수정하거나 터미널에 내용을 출력하지 않는다.
- 보안을 위해 프로젝트 루트에 `.geminiignore` 파일을 생성하고 `.env*` 경로를 등록하여 접근을 차단한다.
- 명시되지 않은 외부 상태 관리 라이브러리나 CSS 프레임워크를 임의로 설치하지 않는다.