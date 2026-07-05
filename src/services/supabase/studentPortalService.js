import { notificationService } from './notificationService.js';
import { profileService } from './profileService.js';
import { settingsService } from './settingsService.js';

export const studentPortalService = {
  defaultPreferences: settingsService.defaultPreferences,

  getStudentNotifications(options) {
    return notificationService.getStudentNotifications(options);
  },

  getStudentProfile(options) {
    return profileService.getStudentProfile(options);
  },

  getStudentSettings(options) {
    return settingsService.getStudentSettings(options);
  },

  requestPasswordReset(payload, options) {
    return settingsService.requestPasswordReset(payload, options);
  },

  updateStudentProfile(payload, options) {
    return profileService.updateStudentProfile(payload, options);
  },

  updateStudentSettings(payload, options) {
    return settingsService.updateStudentSettings(payload, options);
  },
};
