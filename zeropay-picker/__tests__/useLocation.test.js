/**
 * useLocation 훅 단위 테스트
 * AC3: 권한 미결정 시 다이얼로그 노출 (requestForegroundPermissionsAsync 호출)
 * AC4: 권한 허용 시 {latitude, longitude} (number 타입, NaN 아님) 반환
 * AC5: 권한 거부 시 크래시 없이 permissionDenied 상태 전이
 */

import { renderHook, act, waitFor } from '@testing-library/react-native';
import * as Location from 'expo-location';
import { useLocation } from '../hooks/useLocation';

// expo-location 전체 모킹
jest.mock('expo-location');

describe('useLocation 훅', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('ac3_권한미결정시_requestForegroundPermissionsAsync_호출', async () => {
    // Given: 권한 미결정 → 허용으로 응답 (다이얼로그 노출 흐름)
    Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
    Location.getCurrentPositionAsync.mockResolvedValue({
      coords: { latitude: 37.5665, longitude: 126.978 },
    });

    // renderHook은 Promise를 반환하므로 await 필요
    await renderHook(() => useLocation());

    // When: 훅이 마운트되면
    await waitFor(() => {
      // Then: requestForegroundPermissionsAsync 가 호출됨 (다이얼로그 트리거)
      expect(Location.requestForegroundPermissionsAsync).toHaveBeenCalledTimes(1);
    });
  });

  it('ac4_권한허용시_latitude_longitude_number_타입_반환', async () => {
    // Given: 권한 허용
    Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
    Location.getCurrentPositionAsync.mockResolvedValue({
      coords: { latitude: 37.5665, longitude: 126.978 },
    });

    const { result } = await renderHook(() => useLocation());

    // When: 위치 요청 완료 대기
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Then: location 객체가 number 타입이고 NaN이 아님
    const { location } = result.current;
    expect(location).not.toBeNull();
    expect(typeof location.latitude).toBe('number');
    expect(typeof location.longitude).toBe('number');
    expect(isNaN(location.latitude)).toBe(false);
    expect(isNaN(location.longitude)).toBe(false);
    expect(location.latitude).toBeCloseTo(37.5665, 4);
    expect(location.longitude).toBeCloseTo(126.978, 3);
    expect(result.current.permissionDenied).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('ac5_권한거부시_크래시없이_permissionDenied_상태전이', async () => {
    // Given: 권한 거부
    Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'denied' });

    const { result } = await renderHook(() => useLocation());

    // When: 위치 요청 완료 대기
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Then: 크래시 없이 permissionDenied 상태 전이, location은 null
    expect(result.current.permissionDenied).toBe(true);
    expect(result.current.location).toBeNull();
    expect(result.current.error).toBeNull();
    // getCurrentPositionAsync는 호출되지 않아야 함 (권한 거부 후 조기 종료)
    expect(Location.getCurrentPositionAsync).not.toHaveBeenCalled();
  });

  it('ac5_위치_획득중_예외발생시_크래시없이_error_상태전이', async () => {
    // Given: 권한은 허용이지만 위치 획득 실패
    Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
    Location.getCurrentPositionAsync.mockRejectedValue(new Error('위치 서비스 비활성화'));

    const { result } = await renderHook(() => useLocation());

    // When: 위치 요청 완료 대기
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Then: 크래시 없이 error 상태 전이
    expect(result.current.error).toBe('위치 서비스 비활성화');
    expect(result.current.location).toBeNull();
    expect(result.current.permissionDenied).toBe(false);
  });

  it('ac5_refresh_호출시_재시도_가능', async () => {
    // Given: 첫 번째 호출은 권한 거부, 두 번째는 허용
    Location.requestForegroundPermissionsAsync
      .mockResolvedValueOnce({ status: 'denied' })
      .mockResolvedValueOnce({ status: 'granted' });
    Location.getCurrentPositionAsync.mockResolvedValue({
      coords: { latitude: 37.5665, longitude: 126.978 },
    });

    const { result } = await renderHook(() => useLocation());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    expect(result.current.permissionDenied).toBe(true);

    // When: refresh 호출
    await act(async () => {
      result.current.refresh();
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Then: 정상 위치 반환
    expect(result.current.permissionDenied).toBe(false);
    expect(result.current.location).not.toBeNull();
  });
});
