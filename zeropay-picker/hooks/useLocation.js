import { useState, useEffect, useCallback } from 'react';
import * as Location from 'expo-location';

/**
 * 위치 권한 요청 및 현재 좌표를 획득하는 커스텀 훅.
 *
 * AC3: 권한이 미결정 상태일 때 requestForegroundPermissionsAsync() 가
 *      OS 다이얼로그를 노출한다.
 * AC4: 권한 허용 시 { latitude: number, longitude: number } 반환.
 * AC5: 권한 거부 시 크래시 없이 permissionDenied 상태로 전이.
 *
 * @returns {{
 *   location: { latitude: number, longitude: number } | null,
 *   permissionDenied: boolean,
 *   loading: boolean,
 *   error: string | null,
 *   refresh: () => void,
 * }}
 */
export function useLocation() {
  const [location, setLocation] = useState(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const requestAndFetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    setPermissionDenied(false);

    try {
      // AC3: 권한 미결정 시 OS 다이얼로그 노출
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        // AC5: 권한 거부 — 크래시 없이 permissionDenied 상태로 전이
        setPermissionDenied(true);
        setLoading(false);
        return;
      }

      // AC4: 권한 허용 시 좌표 획득
      const result = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = result.coords;
      setLocation({ latitude, longitude });
    } catch (err) {
      // AC5: 예외 발생 시도 크래시 없이 에러 상태 전이
      setError(err.message ?? '위치를 가져오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    requestAndFetch();
  }, [requestAndFetch]);

  return {
    location,
    permissionDenied,
    loading,
    error,
    refresh: requestAndFetch,
  };
}

export default useLocation;
