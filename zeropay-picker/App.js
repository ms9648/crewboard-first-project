import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useLocation } from './hooks/useLocation';

export default function App() {
  const { location, permissionDenied, loading, error, refresh } = useLocation();

  const renderContent = () => {
    // AC3: 권한 요청 중 (로딩 상태)
    if (loading) {
      return (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.statusText}>위치 권한을 요청하는 중...</Text>
        </View>
      );
    }

    // AC5: 권한 거부 — 크래시 없이 안내 상태
    if (permissionDenied) {
      return (
        <View style={styles.centered}>
          <Text style={styles.titleText}>위치 권한이 필요합니다</Text>
          <Text style={styles.bodyText}>
            제로페이 가맹점을 찾으려면 위치 접근 권한이 필요합니다.{'\n'}
            설정에서 위치 권한을 허용해 주세요.
          </Text>
          <TouchableOpacity style={styles.button} onPress={refresh}>
            <Text style={styles.buttonText}>다시 시도</Text>
          </TouchableOpacity>
        </View>
      );
    }

    // 오류 상태
    if (error) {
      return (
        <View style={styles.centered}>
          <Text style={styles.titleText}>오류가 발생했습니다</Text>
          <Text style={styles.bodyText}>{error}</Text>
          <TouchableOpacity style={styles.button} onPress={refresh}>
            <Text style={styles.buttonText}>다시 시도</Text>
          </TouchableOpacity>
        </View>
      );
    }

    // AC4: 권한 허용 후 좌표 표시
    if (location) {
      return (
        <View style={styles.centered}>
          <Text style={styles.titleText}>ZeroPay Picker</Text>
          <Text style={styles.bodyText}>현재 위치</Text>
          <View style={styles.coordBox}>
            <Text style={styles.coordText}>위도: {location.latitude.toFixed(6)}</Text>
            <Text style={styles.coordText}>경도: {location.longitude.toFixed(6)}</Text>
          </View>
          <TouchableOpacity style={styles.button} onPress={refresh}>
            <Text style={styles.buttonText}>위치 새로고침</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return null;
  };

  return (
    <View style={styles.container}>
      {renderContent()}
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  titleText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 12,
    textAlign: 'center',
  },
  bodyText: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  coordBox: {
    backgroundColor: '#f0f4f8',
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
    width: '100%',
  },
  coordText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 4,
  },
  statusText: {
    marginTop: 12,
    fontSize: 14,
    color: '#888',
  },
  button: {
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
