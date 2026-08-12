import { Injectable, Logger } from '@nestjs/common';
import sgMail from '@sendgrid/mail';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor() {
    sgMail.setApiKey(process.env.SENDGRID_API_KEY || '');
  }
  async saveDraft(candidateEmail: string, message: string): Promise<{ saved: true; preview: string }> {
    this.logger.log(`Draft saved for ${candidateEmail}`);
    return { saved: true, preview: message.slice(0, 200) };
  }

  async sendApprovedEmail(to: string, subject: string, message: string): Promise<void> {
    await sgMail.send({
      to,
      from: process.env.SENDGRID_FROM_EMAIL as string,
      subject,
      text: message,
    });
    this.logger.log(`Email sent to ${to}`);
  }
}