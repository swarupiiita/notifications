export interface AlertPreferenceState {
  markAsRead(): AlertPreferenceState;
  markAsUnread(): AlertPreferenceState;
  snooze(until: Date): AlertPreferenceState;
  unsnooze(): AlertPreferenceState;
  canReceiveReminder(): boolean;
  getStateName(): string;
}

export class UnreadState implements AlertPreferenceState {
  markAsRead(): AlertPreferenceState {
    return new ReadState();
  }

  markAsUnread(): AlertPreferenceState {
    return this;
  }

  snooze(until: Date): AlertPreferenceState {
    return new SnoozedState(until);
  }

  unsnooze(): AlertPreferenceState {
    return this;
  }

  canReceiveReminder(): boolean {
    return true;
  }

  getStateName(): string {
    return 'UNREAD';
  }
}

export class ReadState implements AlertPreferenceState {
  markAsRead(): AlertPreferenceState {
    return this;
  }

  markAsUnread(): AlertPreferenceState {
    return new UnreadState();
  }

  snooze(until: Date): AlertPreferenceState {
    return new SnoozedState(until);
  }

  unsnooze(): AlertPreferenceState {
    return this;
  }

  canReceiveReminder(): boolean {
    return true;
  }

  getStateName(): string {
    return 'READ';
  }
}

export class SnoozedState implements AlertPreferenceState {
  constructor(private snoozeUntil: Date) {}

  markAsRead(): AlertPreferenceState {
    return this;
  }

  markAsUnread(): AlertPreferenceState {
    return this;
  }

  snooze(until: Date): AlertPreferenceState {
    this.snoozeUntil = until;
    return this;
  }

  unsnooze(): AlertPreferenceState {
    return new UnreadState();
  }

  canReceiveReminder(): boolean {
    return new Date() >= this.snoozeUntil;
  }

  getStateName(): string {
    return 'SNOOZED';
  }

  getSnoozeUntil(): Date {
    return this.snoozeUntil;
  }
}

export class AlertPreferenceContext {
  private state: AlertPreferenceState;

  constructor(isRead: boolean, isSnoozed: boolean, snoozeUntil?: Date) {
    if (isSnoozed && snoozeUntil) {
      this.state = new SnoozedState(snoozeUntil);
    } else if (isRead) {
      this.state = new ReadState();
    } else {
      this.state = new UnreadState();
    }
  }

  markAsRead(): void {
    this.state = this.state.markAsRead();
  }

  markAsUnread(): void {
    this.state = this.state.markAsUnread();
  }

  snooze(until: Date): void {
    this.state = this.state.snooze(until);
  }

  unsnooze(): void {
    this.state = this.state.unsnooze();
  }

  canReceiveReminder(): boolean {
    return this.state.canReceiveReminder();
  }

  getState(): AlertPreferenceState {
    return this.state;
  }

  getStateName(): string {
    return this.state.getStateName();
  }
}
