import { isFresherToken } from '@piki/core';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

/**
 * NOTE: PiKi 앱과 Share Extension(iOS 앱 공유 바텀시트)에서 access, refresh token을 공유하기 위해 App Group 사용
 */
const IOS_ACCESS_GROUP = 'group.day.no30s.piki';

/** 잠금 중에도 접근하도록 AFTER_FIRST_UNLOCK. 기존 항목엔 적용되지 않아 별도 서비스에 저장 */
const getSecureStoreOptions = (): SecureStore.SecureStoreOptions =>
  Platform.OS === 'ios'
    ? {
        accessGroup: IOS_ACCESS_GROUP,
        keychainService: 'piki-auth',
        keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
      }
    : {};

/** 이전 버전이 저장한 토큰 — 새 서비스로 옮겨지기 전까지만 읽는다 */
const LEGACY_IOS_OPTIONS: SecureStore.SecureStoreOptions = { accessGroup: IOS_ACCESS_GROUP };

const getItem = async (key: string) => {
  const value = await SecureStore.getItemAsync(key, getSecureStoreOptions());
  if (value !== null || Platform.OS !== 'ios') return value;

  return SecureStore.getItemAsync(key, LEGACY_IOS_OPTIONS);
};

const deleteLegacyTokens = async () => {
  if (Platform.OS !== 'ios') return;

  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY, LEGACY_IOS_OPTIONS),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY, LEGACY_IOS_OPTIONS),
  ]);
};

export const TokenStorage = {
  /** 저장된 refresh 보다 최신일 때만 저장 */
  async setTokens(accessToken: string, refreshToken: string) {
    const storedRefreshToken = await TokenStorage.getRefreshToken();

    if (storedRefreshToken === refreshToken) return;
    if (storedRefreshToken && !isFresherToken(refreshToken, storedRefreshToken)) return;

    const options = getSecureStoreOptions();

    await Promise.all([
      SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken, options),
      SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken, options),
    ]);
    await deleteLegacyTokens();
  },

  async getAccessToken() {
    return getItem(ACCESS_TOKEN_KEY);
  },

  async getRefreshToken() {
    return getItem(REFRESH_TOKEN_KEY);
  },

  async clearTokens() {
    const options = getSecureStoreOptions();

    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY, options),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY, options),
      deleteLegacyTokens(),
    ]);
  },
};
