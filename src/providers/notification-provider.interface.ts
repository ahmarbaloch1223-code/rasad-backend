export interface NotificationProvider {
  send(
    channel: 'PUSH' | 'SMS' | 'EMAIL' | 'WHATSAPP',
    recipient: string,
    title: string,
    body: string,
  ): Promise<{ delivered: boolean; providerReference?: string }>;
}
