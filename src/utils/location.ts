import * as Location from 'expo-location';
import { Platform } from 'react-native';

const LOCATION_TIMEOUT_MS = 20_000;

// What the screen can offer next: try again here, or send the user to the phone's settings
export type LocationAction = 'retry' | 'settings';

export class LocationError extends Error {
  constructor(
    message: string,
    readonly action: LocationAction
  ) {
    super(message);
  }
}

export const locationAction = (error: unknown): LocationAction | undefined =>
  error instanceof LocationError ? error.action : undefined;

const LOCATION_OFF = 'Location is off. Turn it on to see farms near you.';

// Android can switch location on from inside the app; iOS only from Settings
const ensureLocationServicesOn = async () => {
  if (await Location.hasServicesEnabledAsync()) return;

  if (Platform.OS !== 'android') {
    throw new LocationError(LOCATION_OFF, 'settings');
  }

  try {
    // Shows Google's "Turn on location?" dialog; rejects if the user says no
    await Location.enableNetworkProviderAsync();
  } catch {
    throw new LocationError(LOCATION_OFF, 'retry');
  }
};

// Rejects with a message that can be shown to the user as it is
export const getCurrentCoords = async () => {
  const { granted, canAskAgain } = await Location.requestForegroundPermissionsAsync();
  if (!granted) {
    // Android stops showing its prompt after a refusal, so settings is the only way back
    throw new LocationError(
      canAskAgain
        ? 'Location access was not allowed. Allow it to see farms near you.'
        : 'Location access is off. Allow it for this app in your phone settings.',
      canAskAgain ? 'retry' : 'settings'
    );
  }

  await ensureLocationServicesOn();

  try {
    const { coords } = await Promise.race([
      // Location is already on by now; this only stops a second prompt about Google Location Accuracy
      Location.getCurrentPositionAsync({ mayShowUserSettingsDialog: false }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Timed out')), LOCATION_TIMEOUT_MS)
      ),
    ]);
    return coords;
  } catch {
    throw new LocationError("Couldn't get your location. Try again in a moment.", 'retry');
  }
};
