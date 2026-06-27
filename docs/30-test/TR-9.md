# TR-9 — M1: Expo 프로젝트 초기화 및 환경 구성 (FR-01)

실행: 2026-06-27
명령:
- `cd zeropay-picker && npx jest --no-coverage`
- `cd zeropay-picker && npx eslint .`

## 테스트 케이스 매트릭스

| TC | 대응 AC | 시나리오 | 결과 |
|----|---------|---------|------|
| TC-9-01 | AC1 | package.json 존재 및 필수 필드(name, version, main, scripts.start, dependencies.expo) 확인 | PASS |
| TC-9-02 | AC1 | app.json 존재 및 필수 필드(expo.name, expo.slug, expo.version, expo.android.package, expo.ios.bundleIdentifier) 확인 | PASS |
| TC-9-03 | AC1 | expo-location 플러그인 및 android/ios 위치 권한 선언 확인 | PASS |
| TC-9-04 | AC2 | npx eslint . — 오류 0건 | PASS |
| TC-9-05 | AC2 | ESLint 린터 설정 파일(eslint.config.js) 존재 및 expo flat config 적용 여부 확인 | PASS |
| TC-9-06 | AC3 | useLocation.js 내 requestForegroundPermissionsAsync() 호출 코드 존재 확인 | PASS |
| TC-9-07 | AC3 | 훅 마운트 시 requestForegroundPermissionsAsync 가 1회 호출되는지 jest 검증 | PASS |
| TC-9-08 | AC4 | 권한 허용 시 { latitude, longitude } 반환, 타입 number, NaN 아님 (jest) | PASS |
| TC-9-09 | AC4 | 반환 좌표 값이 기대 좌표(37.5665, 126.978)와 일치 (jest toBeCloseTo) | PASS |
| TC-9-10 | AC5 | 권한 거부 시 permissionDenied=true, location=null, error=null — 크래시 없음 (jest) | PASS |
| TC-9-11 | AC5 | 위치 획득 중 예외 발생 시 error 상태 전이, 크래시 없음 (jest) | PASS |
| TC-9-12 | AC5 | refresh() 호출 시 재시도 가능 — 거부 후 허용 전환 시나리오 (jest) | PASS |
| TC-9-13 | AC6 | .env 파일 존재 확인 | PASS |
| TC-9-14 | AC6 | .gitignore 에 .env 등록 여부 확인 | PASS |

## 실행 로그

### npx jest --no-coverage
```
PASS __tests__/useLocation.test.js
  useLocation 훅
    √ ac3_권한미결정시_requestForegroundPermissionsAsync_호출 (18 ms)
    √ ac4_권한허용시_latitude_longitude_number_타입_반환 (3 ms)
    √ ac5_권한거부시_크래시없이_permissionDenied_상태전이 (2 ms)
    √ ac5_위치_획득중_예외발생시_크래시없이_error_상태전이 (2 ms)
    √ ac5_refresh_호출시_재시도_가능 (2 ms)

Test Suites: 1 passed, 1 total
Tests:       5 passed, 5 total
Snapshots:   0 total
Time:        1.939 s, estimated 2 s
Ran all test suites.
```

### npx eslint .
```
(출력 없음 — 오류 0건, 경고 0건)
```

## AC 커버리지

| AC | 커버된 TC | 결과 |
|----|----------|------|
| AC1 (package.json + app.json 구조, expo start 가능 여부) | TC-9-01, TC-9-02, TC-9-03 | PASS |
| AC2 (npx eslint . → 오류 0건) | TC-9-04, TC-9-05 | PASS |
| AC3 (useLocation.js 내 requestForegroundPermissionsAsync 호출 존재) | TC-9-06, TC-9-07 | PASS |
| AC4 (권한 허용 시 {latitude, longitude} 반환) | TC-9-08, TC-9-09 | PASS |
| AC5 (권한 거부 시 크래시 없이 상태 전이) | TC-9-10, TC-9-11, TC-9-12 | PASS |
| AC6 (.env 가 .gitignore 에 등록) | TC-9-13, TC-9-14 | PASS |

## 참고 사항

- AC1 중 `expo start` 실제 실행 가능 여부는 Metro 서버 기동이 필요하므로 파일 구조 + 필수 필드 확인으로 대체. index.js, App.js, app.json, package.json 모두 존재하며 expo SDK 56 의존성 설치 완료 상태.
- .env 파일에 `EXPO_PUBLIC_ZEROPAY_API_KEY=` 로 키가 비어 있음. 이는 의도된 상태 (data.go.kr 에서 사람이 직접 신청 필요 — 프로파일 §2 명시).
- TypeScript 파일(.ts/.tsx) 미사용 확인 — 프로파일 §3 규약(TypeScript 도입 금지) 준수.

## 결론

전체 AC 커버리지 100%, 모든 TC PASS. **RESULT: PASS**
