---
name: stack-react-native-expo
description: >
  React Native + Expo SDK 56 (Managed Workflow, JavaScript) 스택 규약.
  이 프로젝트의 개발·빌드·테스트·공공 API 연동 패턴을 정의한다.
  에이전트는 작업 전 project-profile.md 와 함께 이 스킬을 필독한다.
---

## 1. 스택 개요

| 항목 | 값 |
|------|----|
| SDK | Expo SDK 56 |
| Workflow | Managed (Bare 전환 금지) |
| 언어 | JavaScript (TypeScript 금지) |
| 상태관리 | Zustand |
| 지도 | react-native-maps |
| 위치 | expo-location |
| 빌드 | EAS Build |

## 2. 빌드/테스트/린트 명령 (profile 4절과 동일)

```bash
npx expo start               # 개발 서버
eas build --platform android # Android 빌드
eas build --platform ios     # iOS 빌드 (추후)
npx jest                     # 단위 테스트
npx eslint .                 # 린트
npx prettier --write .       # 포맷
```

## 3. 파일 구조

```
app/                          # Expo Router 파일 기반 라우팅
  (tabs)/
    index.jsx                 # 홈 (랜덤 추천)
    map.jsx                   # 지도
  _layout.jsx
components/                   # 재사용 컴포넌트 (PascalCase)
  StoreCard.jsx
  MapView.jsx
hooks/                        # 커스텀 훅
  useLocation.js
  useStores.js
stores/                       # Zustand 스토어
  useStoreStore.js
utils/                        # 순수 유틸 함수 (단위 테스트 대상)
  distance.js                 # 거리 계산 (Haversine)
  filter.js                   # 2km 반경 필터링
services/                     # 외부 API 호출
  zeropayApi.js
constants/
  api.js                      # API 엔드포인트 상수
```

## 4. Zustand 상태관리 패턴

```javascript
// stores/useStoreStore.js
import { create } from 'zustand';

const useStoreStore = create((set) => ({
  stores: [],
  filtered: [],
  selected: null,
  setStores: (stores) => set({ stores }),
  setFiltered: (filtered) => set({ filtered }),
  setSelected: (selected) => set({ selected }),
}));

export default useStoreStore;
```

## 5. react-native-maps 사용법

- `expo install react-native-maps` 로 설치
- Android: `google_maps_api_key` 를 `app.json` 의 `expo.android.config` 에 설정
- iOS: 추후 적용 시 동일하게 iOS config 에 추가
- `MapView` 컴포넌트는 `flex: 1` 필수 (크기 지정 없으면 렌더 안 됨)

```jsx
import MapView, { Marker } from 'react-native-maps';

<MapView style={{ flex: 1 }} region={region}>
  {stores.map((s) => (
    <Marker key={s.id} coordinate={{ latitude: s.lat, longitude: s.lng }} title={s.name} />
  ))}
</MapView>
```

## 6. 공공 API 직접 호출 패턴

API 키는 `.env` 에 저장, `process.env.EXPO_PUBLIC_*` 접두어로 노출 (Expo 규칙).

```javascript
// .env (gitignore 등록 필수)
EXPO_PUBLIC_ZEROPAY_API_KEY=발급받은키

// services/zeropayApi.js
const API_KEY = process.env.EXPO_PUBLIC_ZEROPAY_API_KEY;
const BASE_URL = 'https://api.odcloud.kr/api'; // 실제 엔드포인트는 M2 확정

export async function fetchStores({ lat, lng, radius = 2000 }) {
  const url = `${BASE_URL}/...?serviceKey=${API_KEY}&...`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API 오류: ${res.status}`);
  return res.json();
}
```

- API 키를 코드에 하드코딩하면 즉시 NEEDS_DECISION — 커밋 전 반드시 확인
- `EXPO_PUBLIC_` 접두어 없는 키는 클라이언트 번들에 노출되지 않음 (주의)

## 7. 거리 계산 유틸 (단위 테스트 대상)

```javascript
// utils/distance.js — Haversine formula
export function getDistanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// utils/filter.js
import { getDistanceKm } from './distance';

export function filterByRadius(stores, userLat, userLng, radiusKm = 2) {
  return stores.filter(
    (s) => getDistanceKm(userLat, userLng, s.lat, s.lng) <= radiusKm
  );
}
```

## 8. Expo Managed Workflow 제약·주의사항

- **네이티브 모듈 직접 수정 불가** — `android/`, `ios/` 디렉터리 없음
- 네이티브 기능이 필요하면 Expo 공식 패키지(`expo-*`) 우선 사용
- `expo install` 로 패키지 설치 (npm install 대신 — SDK 호환 버전 자동 선택)
- `app.json` 의 `expo.plugins` 로 네이티브 설정 주입 (config plugin)
- EAS Build 없이는 실기기 테스트 시 Expo Go 앱 사용 (일부 네이티브 기능 제한)

## 9. 안티패턴 (금지)

| 금지 | 이유 |
|------|------|
| TypeScript 도입 | 프로파일 결정 — 빠른 배포 우선 |
| expo-maps 사용 | 실험적 불안정 — react-native-maps 사용 |
| API 키 하드코딩 | 보안 위반 — .env 필수 |
| 서버 구성 (Express 등) | 프로파일 결정 — 클라이언트 전용 |
| Bare Workflow 전환 | 프로파일 결정 — Managed 유지 |
| `npm install` 로 expo 패키지 설치 | 버전 불일치 위험 — `expo install` 사용 |
