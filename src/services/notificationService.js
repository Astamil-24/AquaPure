import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true
  })
});

export const registerForPushNotifications = async () => {
  try {
    console.log('Starting notification registration...');

    if (!Device.isDevice) {
      console.log('ERROR: Not running on a physical device.');
      return null;
    }

    console.log('Physical device detected.');

    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();

    console.log('Existing permission:', existingStatus);

    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } =
        await Notifications.requestPermissionsAsync();

      finalStatus = status;
    }

    console.log('Final permission:', finalStatus);

    if (finalStatus !== 'granted') {
      console.log('ERROR: Notification permission denied.');
      return null;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#087EAD'
      });
    }

    const projectId =
      Constants.easConfig?.projectId ||
      Constants.expoConfig?.extra?.eas?.projectId;

    console.log('Expo Project ID:', projectId);

    if (!projectId) {
      console.log('ERROR: Expo project ID missing.');
      return null;
    }

    const token = await Notifications.getExpoPushTokenAsync({
      projectId
    });

    console.log('EXPO PUSH TOKEN:', token.data);

    return token.data;

  } catch (error) {
    console.log('NOTIFICATION ERROR:', error);
    return null;
  }
};