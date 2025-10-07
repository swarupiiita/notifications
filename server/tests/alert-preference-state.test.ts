import {
  AlertPreferenceContext,
  UnreadState,
  ReadState,
  SnoozedState,
} from '../models/alert-preference-state';

describe('Alert Preference State Pattern', () => {
  describe('UnreadState', () => {
    it('should transition to ReadState when marked as read', () => {
      const context = new AlertPreferenceContext(false, false);
      expect(context.getStateName()).toBe('UNREAD');

      context.markAsRead();
      expect(context.getStateName()).toBe('READ');
    });

    it('should allow receiving reminders', () => {
      const context = new AlertPreferenceContext(false, false);
      expect(context.canReceiveReminder()).toBe(true);
    });

    it('should transition to SnoozedState when snoozed', () => {
      const context = new AlertPreferenceContext(false, false);
      const snoozeUntil = new Date(Date.now() + 3600000);

      context.snooze(snoozeUntil);
      expect(context.getStateName()).toBe('SNOOZED');
    });
  });

  describe('ReadState', () => {
    it('should transition to UnreadState when marked as unread', () => {
      const context = new AlertPreferenceContext(true, false);
      expect(context.getStateName()).toBe('READ');

      context.markAsUnread();
      expect(context.getStateName()).toBe('UNREAD');
    });

    it('should allow receiving reminders', () => {
      const context = new AlertPreferenceContext(true, false);
      expect(context.canReceiveReminder()).toBe(true);
    });
  });

  describe('SnoozedState', () => {
    it('should not allow reminders until snooze expires', () => {
      const futureDate = new Date(Date.now() + 3600000);
      const context = new AlertPreferenceContext(false, true, futureDate);

      expect(context.getStateName()).toBe('SNOOZED');
      expect(context.canReceiveReminder()).toBe(false);
    });

    it('should allow reminders after snooze expires', () => {
      const pastDate = new Date(Date.now() - 3600000);
      const context = new AlertPreferenceContext(false, true, pastDate);

      expect(context.canReceiveReminder()).toBe(true);
    });

    it('should transition to UnreadState when unsnoozed', () => {
      const futureDate = new Date(Date.now() + 3600000);
      const context = new AlertPreferenceContext(false, true, futureDate);

      context.unsnooze();
      expect(context.getStateName()).toBe('UNREAD');
    });
  });
});
