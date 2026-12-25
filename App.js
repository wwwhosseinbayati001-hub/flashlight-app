import { useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  StatusBar,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';

export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const [isOn, setIsOn] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);
  const cameraRef = useRef(null);

  // اگر اجازه داده نشده، یک بار درخواست اجازه می‌کنیم
  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission]);

  const toggle = () => {
    setError(null);
    setIsOn((prev) => !prev);
  };

  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#FFD60A" size="large" />
        <Text style={styles.hint}>در حال آماده‌سازی…</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <StatusBar barStyle="light-content" />
        <Text style={styles.title}>دسترسی به دوربین لازم است</Text>
        <Text style={styles.hint}>
          برای روشن کردن چراغ قوه، اجازه‌ی استفاده از دوربین را بده.
        </Text>
        {permission.canAskAgain ? (
          <Pressable style={styles.primaryBtn} onPress={requestPermission}>
            <Text style={styles.primaryBtnText}>اجازه دادن</Text>
          </Pressable>
        ) : (
          <Text style={styles.hint}>
            از تنظیمات گوشی، دسترسی دوربین این برنامه را فعال کن.
          </Text>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* دوربین فقط برای فعال شدن فلاش پشت گوشی لازم است و دیده نمی‌شود */}
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing="back"
        enableTorch={isOn}
        onCameraReady={() => setReady(true)}
        onMountError={(e) => setError('خطا در راه‌اندازی دوربین')}
      />

      <View style={styles.overlay}>
        <Text style={styles.stateText}>
          {isOn ? 'روشن' : 'خاموش'}
        </Text>

        <Pressable
          onPress={toggle}
          disabled={!ready}
          style={({ pressed }) => [
            styles.powerBtn,
            isOn && styles.powerBtnOn,
            pressed && { transform: [{ scale: 0.96 }] },
            !ready && { opacity: 0.4 },
          ]}
        >
          <Text style={[styles.powerIcon, isOn && styles.powerIconOn]}>
            ⏻
          </Text>
        </Pressable>

        <Text style={styles.hint}>
          {error
            ? error
            : ready
            ? 'برای روشن/خاموش کردن بزن'
            : 'در حال آماده‌شدن چراغ…'}
        </Text>

        {Platform.OS === 'ios' && (
          <Text style={styles.tinyHint}>
            توجه: در آیفون ممکن است فلاش با دوربین فعال محدود شود.
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  camera: { ...StyleSheet.absoluteFillObject, opacity: 0.01 },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 28,
  },
  center: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 16,
  },
  title: { color: '#fff', fontSize: 20, fontWeight: '700', textAlign: 'center' },
  stateText: { color: '#8E8E93', fontSize: 18 },
  hint: { color: '#8E8E93', fontSize: 14, textAlign: 'center' },
  tinyHint: { color: '#5A5A5E', fontSize: 12, textAlign: 'center' },
  powerBtn: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#1C1C1E',
    borderWidth: 3,
    borderColor: '#3A3A3C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  powerBtnOn: {
    backgroundColor: '#FFD60A',
    borderColor: '#FFF3B0',
    shadowColor: '#FFD60A',
    shadowOpacity: 0.8,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 0 },
    elevation: 12,
  },
  powerIcon: { color: '#8E8E93', fontSize: 72, fontWeight: '700' },
  powerIconOn: { color: '#1C1C1E' },
  primaryBtn: {
    backgroundColor: '#FFD60A',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 14,
  },
  primaryBtnText: { color: '#000', fontWeight: '800', fontSize: 16 },
});
