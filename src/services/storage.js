import AsyncStorage from '@react-native-async-storage/async-storage';

// Saves the player's name and favourite opponent count on the phone.
const KEY = 'card502:settings';

/**
 * @returns {Promise<{playerName?: string, opponents?: number}>} saved settings ({} if none/error)
 */
export async function loadSettings() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {}; // storage problems must never stop the app
  }
}

/**
 * @param {{playerName: string, opponents: number}} settings
 */
export async function saveSettings(settings) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // ignore: losing a saved name is not worth an error message
  }
}
