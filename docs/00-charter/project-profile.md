# 프로젝트 프로파일 — 식권대장/제로페이 가맹점 랜덤 추천 앱
> 모든 에이전트는 작업 전 이 문서를 읽고 준수한다. 충돌 발견 시 NEEDS_DECISION.
> 승인: ms9648 / 2026-06-27 / 변경은 변경 요청 이슈로만.

## 1. 기술 스택
- Frontend: React Native + Expo SDK 53 (Managed Workflow) / JavaScript
- Backend: 없음 (클라이언트 전용 — 서버 구성 금지)
- External API: 공공데이터 포털 제로페이 가맹점 API (직접 호출)
- 상태관리: Zustand
- 지도: react-native-maps
- 기타: expo-location (GPS), expo-random (랜덤 추천)

## 2. 환경 제약
- 망: 개방망 (공공 API 외부 호출 필수)
- 배포 대상: Android 우선 (Google Play) / iOS 추후 (App Store)
- 빌드 서비스: EAS Build (Expo Application Services) — 신규 생성
- ⚠️ 공공 API 키: 미발급 — M2 착수 전 data.go.kr 에서 사람이 직접 신청 필요

## 3. 코드 규약
- 언어: JavaScript (TypeScript 도입 금지 — 빠른 배포 우선)
- 컴포넌트 명명: PascalCase (예: StoreCard.jsx)
- 린터/포매터: ESLint + Prettier (Expo 기본 설정 유지)
- 패키지 구조: skills/stack-react-native-expo 참조
- 기존 코드베이스: 없음 (신규)

## 4. 빌드/테스트 명령 (에이전트가 실행할 정확한 명령)
- 개발 서버: `npx expo start`
- Android 빌드: `eas build --platform android`
- iOS 빌드: `eas build --platform ios`
- 단위 테스트: `npx jest`
- 린트: `npx eslint .`
- 포맷: `npx prettier --write .`

## 5. Git 규약
- 브랜치: `feature/<이슈번호>-<슬러그>` (예: feature/5-distance-filter)
- 커밋: Conventional Commits — `<type>(#이슈번호): 요약` (예: feat(#3): 공공 API 연동)
- PR: 셀프 리뷰만

## 6. 산출물 요구
- 내부 docs만 (SI 표준 산출물 불필요)

## 7. 보안/품질 요구
- API 키: `.env` + `.gitignore` 등록 (하드코딩 절대 금지)
- GPS 위치: 기기 내 처리만, 외부 전송 금지
- 개인정보: 위치 외 수집 없음
- 커버리지: 목표 없음 — 거리 계산·필터링 유틸 단위 테스트만

## 8. 활성 스택 스킬
- `skills/stack-react-native-expo` — 목차:
  - Expo SDK 53 Managed Workflow 제약·주의사항
  - 빌드/테스트/린트 명령 (4절과 동일)
  - 파일 구조 및 Zustand 상태관리 패턴
  - react-native-maps 사용법
  - 공공 API 직접 호출 패턴 (fetch + .env 키 관리)
  - 안티패턴 (TypeScript 도입 금지, expo-maps 사용 금지)
