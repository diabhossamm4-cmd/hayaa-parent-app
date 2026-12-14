/**
 * i18n Configuration
 * Internationalization setup for Arabic and English
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import { I18nManager, Alert, Platform, DevSettings } from 'react-native';
import * as Updates from 'expo-updates';
import ar from './ar.json';
import en from './en.json';
import { settingsStorage } from '../utils/storage';
import { LANGUAGES } from '../utils/constants';

// Language resources
const resources = {
  ar: { translation: ar },
  en: { translation: en },
};

// Get device language
const getDeviceLanguage = () => {
  const deviceLanguage = Localization.getLocales()[0]?.languageCode || 'ar';
  return deviceLanguage.startsWith('ar') ? LANGUAGES.AR : LANGUAGES.EN;
};

// Initialize i18n
i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: getDeviceLanguage(), // Will be overridden by stored language
    fallbackLng: LANGUAGES.AR,
    compatibilityJSON: 'v4',
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });

/**
 * Load saved language preference on app start
 */
export const loadLanguage = async () => {
  try {
    const savedLanguage = await settingsStorage.getLanguage();
    if (savedLanguage) {
      // Just change i18n language, don't trigger restart on app load
      await i18n.changeLanguage(savedLanguage);

      // Set RTL based on saved language
      const isRTL = savedLanguage === LANGUAGES.AR;
      I18nManager.allowRTL(isRTL);
      I18nManager.forceRTL(isRTL);
    }
  } catch (error) {
    console.error('Error loading language:', error);
  }
};

/**
 * Change language and update RTL with app reload
 * @param language - The language code to change to
 * @param showAlert - Whether to show confirmation alert (default: true)
 */
export const changeLanguage = async (
  language: string,
  showAlert: boolean = true
): Promise<boolean> => {
  try {
    const currentLanguage = i18n.language;

    // If same language, no need to change
    if (currentLanguage === language) {
      return true;
    }

    // Change i18n language
    await i18n.changeLanguage(language);

    // Update RTL
    const isRTL = language === LANGUAGES.AR;
    I18nManager.allowRTL(isRTL);
    I18nManager.forceRTL(isRTL);

    // Save preference
    await settingsStorage.setLanguage(language);

    const shouldReloadNative = !__DEV__ && Platform.OS !== 'web' && (Updates as any)?.isEnabled !== false;

    // Show alert and reload app if RTL changed
    if (I18nManager.isRTL !== isRTL && showAlert) {
      const alertTitle = language === LANGUAGES.AR ? 'تغيير اللغة' : 'Language Change';
      const alertMessage = language === LANGUAGES.AR
        ? 'سيتم إعادة تشغيل التطبيق لتطبيق اللغة الجديدة'
        : 'The app will restart to apply the new language';
      const buttonText = language === LANGUAGES.AR ? 'موافق' : 'OK';

      return new Promise((resolve) => {
        Alert.alert(
          alertTitle,
          alertMessage,
          [
            {
              text: buttonText,
              onPress: async () => {
                // Reload the app to apply RTL changes
                if (shouldReloadNative) {
                  try {
                    await Updates.reloadAsync();
                  } catch (error) {
                    console.error('Error reloading app:', error);
                    // Fallback: Just continue without reload
                  }
                } else if (__DEV__) {
                  DevSettings.reload();
                }
                resolve(true);
              },
            },
          ],
          { cancelable: false }
        );
      });
    }

    // If no RTL change, just reload anyway to be safe
    if (shouldReloadNative) {
      setTimeout(async () => {
        try {
          await Updates.reloadAsync();
        } catch (error) {
          console.error('Error reloading app:', error);
        }
      }, 300);
    } else if (__DEV__) {
      DevSettings.reload();
    }

    return true;
  } catch (error) {
    console.error('Error changing language:', error);
    return false;
  }
};

/**
 * Get current language
 */
export const getCurrentLanguage = () => {
  return i18n.language;
};

/**
 * Check if current language is RTL
 */
export const isRTL = () => {
  return i18n.language === LANGUAGES.AR;
};

export default i18n;
