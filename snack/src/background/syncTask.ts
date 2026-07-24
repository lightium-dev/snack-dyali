import AsyncStorage from '@react-native-async-storage/async-storage';
import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';
import { syncPendingChanges } from '../api/plats';

export const BACKGROUND_SYNC_TASK = 'snack-background-sync';

export async function registerBackgroundSyncTask() {
  const isTaskRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_SYNC_TASK);
  if (isTaskRegistered) return;

  TaskManager.defineTask(BACKGROUND_SYNC_TASK, async () => {
    try {
      const count = await syncPendingChanges();
      await AsyncStorage.setItem('snack-offline', count > 0 ? 'false' : 'false');
      return BackgroundTask.BackgroundTaskResult.Success;
    } catch {
      return BackgroundTask.BackgroundTaskResult.Failed;
    }
  });

  await BackgroundTask.registerTaskAsync(BACKGROUND_SYNC_TASK);
}

export async function runBackgroundSyncIfAvailable() {
  try {
    await registerBackgroundSyncTask();
  } catch {
    // Expo Go does not support native background tasks; the UI fallback remains available.
  }
}
