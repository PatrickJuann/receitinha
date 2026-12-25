import type { ExpoConfig } from 'expo/config'

// O identificador não muda mais depois do primeiro envio às lojas
const NOME = 'Receitinha', ID = process.env.APP_ID ?? 'com.patrickjuann.receitinha'
// o domínio dos convites, sem https://; quando existir, o link abre direto no app
const site = (process.env.EXPO_PUBLIC_SITE ?? '').replace(/^https?:\/\//, '').replace(/\/$/, '')
const iosId = process.env.EXPO_PUBLIC_GOOGLE_IOS_ID

// três bibliotecas mexem nesta chave do iPhone, e um false em qualquer uma apaga o texto das outras
const MIC = 'O app usa o microfone para ouvir você contar a receita.'

const config: ExpoConfig = {
  name: NOME, slug: 'receitinha', owner: 'patrickjuan', scheme: 'receitinha', version: '1.0.0', orientation: 'portrait', icon: './assets/icon.png', userInterfaceStyle: 'light',
  ios: { bundleIdentifier: ID, supportsTablet: true, usesAppleSignIn: true, ...(site ? { associatedDomains: [`applinks:${site}`] } : {}), infoPlist: { ITSAppUsesNonExemptEncryption: false, CFBundleDevelopmentRegion: 'pt-BR' } },
  android: { package: ID, googleServicesFile: './google-services.json', blockedPermissions: ['android.permission.SYSTEM_ALERT_WINDOW'], predictiveBackGestureEnabled: false, ...(site ? { intentFilters: [{ action: 'VIEW', autoVerify: true, data: [{ scheme: 'https', host: site, pathPrefix: '/c/' }], category: ['BROWSABLE', 'DEFAULT'] }] } : {}), adaptiveIcon: { backgroundColor: '#FFCF40', foregroundImage: './assets/android-icon-foreground.png' } },
  web: { favicon: './assets/favicon.png', bundler: 'metro', output: 'single' },
  plugins: [
    ['expo-router', { asyncRoutes: false }], 'expo-font', 'expo-apple-authentication', 'expo-image', 'expo-sharing',
    ['expo-splash-screen', { image: './assets/splash.png', imageWidth: 200, backgroundColor: '#FFCF40' }],
    ['expo-image-picker', { cameraPermission: 'O app usa a câmera para fotografar o caderno de receitas e os pratos que você fez.', photosPermission: 'O app abre a galeria para você escolher a foto de uma receita ou de um prato.', microphonePermission: MIC }],
    // tocar com o app fechado exigiria uma declaração a mais no Google Play
    ['expo-audio', { microphonePermission: MIC, enableBackgroundPlayback: false }],
    ['expo-speech-recognition', { microphonePermission: MIC, speechRecognitionPermission: 'O app transforma a sua fala em texto para escrever a receita.' }],
    ['expo-notifications', { color: '#D0321A', defaultChannel: 'pedidos', mode: 'production' }],
    ...(iosId ? [['@react-native-google-signin/google-signin', { iosUrlScheme: iosId.split('.').reverse().join('.') }] as [string, object]] : []),
  ],
  extra: { eas: { projectId: 'f5c29628-081a-484c-85ab-6dacb5b3d281' } },
  experiments: { typedRoutes: false },
}
export default config
