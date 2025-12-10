import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import sgMail from '@sendgrid/mail';

/**
 * Email Service - SendGrid Integration
 * 負責所有郵件發送功能
 */
@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly fromEmail: string;
  private readonly fromName: string;
  private isConfigured: boolean = false;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('SENDGRID_API_KEY');
    this.fromEmail =
      this.configService.get<string>('FROM_EMAIL') || 'sales@yourcompany.com';
    this.fromName =
      this.configService.get<string>('FROM_NAME') || 'Sales Team';

    if (apiKey) {
      sgMail.setApiKey(apiKey);
      this.isConfigured = true;
      this.logger.log('✅ SendGrid configured successfully');
    } else {
      this.logger.warn(
        '⚠️ SendGrid API key not found. Email sending will be mocked.',
      );
    }
  }

  /**
   * Send email with SendGrid
   * 使用 SendGrid 發送郵件
   */
  async send(params: {
    to: string;
    subject: string;
    text?: string;
    html?: string;
    replyTo?: string;
    cc?: string[];
    bcc?: string[];
  }): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      // If SendGrid not configured, return mock success
      if (!this.isConfigured) {
        this.logger.log(`[MOCK] Email would be sent to: ${params.to}`);
        this.logger.log(`[MOCK] Subject: ${params.subject}`);
        this.logger.log(`[MOCK] Body: ${params.text || params.html}`);

        return {
          success: true,
          messageId: `mock-${Date.now()}`,
        };
      }

      // Prepare email message
      const msg: any = {
        to: params.to,
        from: {
          email: this.fromEmail,
          name: this.fromName,
        },
        subject: params.subject,
        text: params.text,
        html: params.html || params.text,
        replyTo: params.replyTo,
        cc: params.cc,
        bcc: params.bcc,
      };

      // Send email via SendGrid
      const response = await sgMail.send(msg);

      this.logger.log(`✅ Email sent successfully to ${params.to}`);

      return {
        success: true,
        messageId: response[0].headers['x-message-id'],
      };
    } catch (error) {
      this.logger.error(`❌ Failed to send email: ${error.message}`, error);

      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Send bulk emails (for campaigns)
   * 批量發送郵件（用於活動）
   */
  async sendBulk(
    emails: Array<{
      to: string;
      subject: string;
      text?: string;
      html?: string;
      substitutions?: Record<string, string>;
    }>,
  ): Promise<{ sent: number; failed: number; errors: any[] }> {
    const results = {
      sent: 0,
      failed: 0,
      errors: [] as any[],
    };

    for (const email of emails) {
      // Apply substitutions (template variables)
      let content = email.html || email.text || '';
      if (email.substitutions) {
        Object.entries(email.substitutions).forEach(([key, value]) => {
          const regex = new RegExp(`{{${key}}}`, 'g');
          content = content.replace(regex, value);
        });
      }

      const result = await this.send({
        to: email.to,
        subject: email.subject,
        html: content,
        text: content,
      });

      if (result.success) {
        results.sent++;
      } else {
        results.failed++;
        results.errors.push({
          to: email.to,
          error: result.error,
        });
      }

      // Rate limiting: wait 100ms between emails to avoid hitting SendGrid limits
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    this.logger.log(
      `Bulk send complete: ${results.sent} sent, ${results.failed} failed`,
    );

    return results;
  }

  /**
   * Send AI response to prospect
   * 發送 AI 回覆給客戶
   */
  async sendAIResponse(params: {
    to: string;
    prospectName: string;
    aiResponse: string;
    conversationId: string;
    subject?: string;
  }): Promise<{ success: boolean; messageId?: string }> {
    const subject =
      params.subject || `Re: Your inquiry - ${params.prospectName}`;

    // Format AI response as professional email
    const emailBody = `
Dear ${params.prospectName},

${params.aiResponse}

Best regards,
Sales Team

---
Conversation ID: ${params.conversationId}
    `.trim();

    return this.send({
      to: params.to,
      subject,
      text: emailBody,
      html: emailBody.replace(/\n/g, '<br>'),
    });
  }

  /**
   * Send campaign email with template
   * 發送活動郵件（使用模板）
   */
  async sendCampaignEmail(params: {
    to: string;
    prospectName: string;
    companyName: string;
    template: string;
    subject: string;
  }): Promise<{ success: boolean; messageId?: string }> {
    // Replace template variables
    let emailContent = params.template;
    emailContent = emailContent.replace(/{{name}}/g, params.prospectName);
    emailContent = emailContent.replace(/{{company}}/g, params.companyName);

    return this.send({
      to: params.to,
      subject: params.subject,
      text: emailContent,
      html: emailContent.replace(/\n/g, '<br>'),
    });
  }

  /**
   * Check if SendGrid is configured
   * 檢查 SendGrid 是否已設定
   */
  isReady(): boolean {
    return this.isConfigured;
  }
}
