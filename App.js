import { useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  BackHandler,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import { WebView } from 'react-native-webview'
import { useCameraPermissions, useMicrophonePermissions } from 'expo-camera'

/* ============================================================
 *  ⚠️  CHANGE THIS to where your HaqqiAI web app is served.
 *  - On a phone, "localhost" is the PHONE, not your PC.
 *  - Use your computer's LAN IP + Vite port, e.g. http://10.205.144.208:5173
 *    (run the web app with:  npm run dev -- --host )
 *  - Or a deployed URL, e.g. https://haqqi.vercel.app
 * ============================================================ */
const WEB_APP_URL = 'http://10.205.144.208:5173'

const BRAND = '#0e5563'

export default function App() {
  const webviewRef = useRef(null)
  const [canGoBack, setCanGoBack] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)

  const [camPerm, requestCam] = useCameraPermissions()
  const [micPerm, requestMic] = useMicrophonePermissions()

  useEffect(() => {
    if (camPerm && !camPerm.granted) requestCam()
    if (micPerm && !micPerm.granted) requestMic()
  }, [camPerm?.granted, micPerm?.granted])

  useEffect(() => {
    const onBack = () => {
      if (canGoBack && webviewRef.current) {
        webviewRef.current.goBack()
        return true
      }
      return false
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', onBack)
    return () => sub.remove()
  }, [canGoBack])

  const reload = () => {
    setLoadFailed(false)
    webviewRef.current?.reload()
  }

  const onRefresh = () => {
    setRefreshing(true)
    reload()
    setTimeout(() => setRefreshing(false), 800)
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar style="light" backgroundColor={BRAND} />

      {loadFailed ? (
        <ScrollView
          contentContainerStyle={styles.errorBox}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          <Text style={styles.errorTitle}>تعذّر الاتصال بالخادم</Text>
          <Text style={styles.errorText}>
            تأكد أن الموقع يعمل وأن العنوان صحيح:{'\n'}
            {WEB_APP_URL}
          </Text>
          <TouchableOpacity style={styles.retryBtn} onPress={reload}>
            <Text style={styles.retryText}>إعادة المحاولة</Text>
          </TouchableOpacity>
        </ScrollView>
      ) : (
        <WebView
          ref={webviewRef}
          source={{ uri: WEB_APP_URL }}
          originWhitelist={['*']}
          javaScriptEnabled
          domStorageEnabled
          thirdPartyCookiesEnabled
          sharedCookiesEnabled
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          mediaCapturePermissionGrantType="grant"
          allowFileAccess
          allowFileAccessFromFileURLs
          allowUniversalAccessFromFileURLs
          setSupportMultipleWindows={false}
          allowsBackForwardNavigationGestures
          startInLoadingState
          renderLoading={() => (
            <View style={styles.loading}>
              <ActivityIndicator size="large" color={BRAND} />
              <Text style={styles.loadingText}>HaqqiAI</Text>
            </View>
          )}
          onNavigationStateChange={(nav) => setCanGoBack(nav.canGoBack)}
          onError={() => setLoadFailed(true)}
          onHttpError={() => {}}
          onContentProcessDidTerminate={reload}
          style={styles.webview}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BRAND },
  webview: { flex: 1, backgroundColor: '#eef5f6' },
  loading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eef5f6',
  },
  loadingText: { marginTop: 12, color: BRAND, fontSize: 18, fontWeight: '700' },
  errorBox: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#eef5f6',
  },
  errorTitle: { fontSize: 18, fontWeight: '800', color: BRAND, marginBottom: 8 },
  errorText: { textAlign: 'center', color: '#475569', lineHeight: 22, marginBottom: 20 },
  retryBtn: {
    backgroundColor: BRAND,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 14,
  },
  retryText: { color: '#fff', fontWeight: '700' },
})