import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { NotificationProvider } from './notification-provider.interface.js';

@Injectable()
export class ConsoleNotificationProvider implements NotificationProvider {
  private readonly logger = new Logger('Notifications');

  async send(
    channel: 'PUSH' | 'SMS' | 'EMAIL' | 'WHATSAPP',
    recipient: string,
    title: string,
    body: string,
  ) {
    this.logger.log(
      { channel, recipient, title, body },
      'Development notification',
    );
    return { delivered: true, providerReference: `dev_${randomUUID()}` };
  }
}
