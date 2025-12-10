import { Controller, Post, Body, HttpCode } from '@nestjs/common';
import { WebhookService } from './webhook.service';

@Controller('api/webhooks')
export class WebhookController {
  constructor(private readonly webhookService: WebhookService) {}

  /**
   * POST /api/webhooks/email
   * Receive incoming email replies (from SendGrid/Mailgun webhook)
   *
   * Process:
   * 1. Parse incoming email
   * 2. Find or create conversation
   * 3. Save message to database
   * 4. If not human takeover → trigger AI agent via VAPI
   * 5. Send AI response back via email
   */
  @Post('email')
  @HttpCode(200)
  async handleEmailWebhook(@Body() emailData: any) {
    return this.webhookService.handleEmailWebhook(emailData);
  }

  /**
   * POST /api/webhooks/whatsapp
   * Receive incoming WhatsApp messages (from Twilio/WhatsApp Cloud API)
   *
   * Process:
   * 1. Parse WhatsApp message
   * 2. Find or create conversation
   * 3. Save message to database
   * 4. If not human takeover → trigger AI agent
   * 5. Send AI response back via WhatsApp
   */
  @Post('whatsapp')
  @HttpCode(200)
  async handleWhatsAppWebhook(@Body() whatsappData: any) {
    return this.webhookService.handleWhatsAppWebhook(whatsappData);
  }
}
