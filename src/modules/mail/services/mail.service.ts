import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, type Transporter } from 'nodemailer';

/** Wraps a generic SMTP transporter (works with any provider, including a
 * free Gmail account + App Password). If SMTP credentials aren't configured
 * yet, every method below is a silent no-op — the app keeps working, it
 * just can't email anyone until the env vars are set. */
@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger(MailService.name);
  private transporter: Transporter | null = null;
  private from = 'PetSpace <no-reply@petspace.app>';

  constructor(private readonly config: ConfigService) {}

  onModuleInit(): void {
    const host = this.config.get<string>('SMTP_HOST');
    const port = this.config.get<string>('SMTP_PORT');
    const user = this.config.get<string>('SMTP_USER');
    const pass = this.config.get<string>('SMTP_PASS');

    if (!host || !port || !user || !pass) {
      this.logger.warn(
        'SMTP credentials are not fully configured — emails are disabled',
      );
      return;
    }

    this.from = this.config.get<string>('SMTP_FROM') ?? `PetSpace <${user}>`;

    try {
      this.transporter = createTransport({
        host,
        port: Number(port),
        secure: Number(port) === 465,
        auth: { user, pass },
      });
    } catch (error) {
      this.logger.error(
        'SMTP credentials are invalid — emails are disabled',
        error as Error,
      );
    }
  }

  async sendPasswordResetCode(to: string, code: string): Promise<void> {
    if (!this.transporter) {
      this.logger.warn(`email disabled — reset code for ${to} was: ${code}`);
      return;
    }

    try {
      await this.transporter.sendMail({
        from: this.from,
        to,
        subject: 'Código para recuperar tu contraseña — PetSpace',
        text: `Tu código para restablecer la contraseña es: ${code}\n\nEste código vence en 15 minutos. Si no lo solicitaste, ignora este mensaje.`,
        html: `<p>Tu código para restablecer la contraseña es:</p><p style="font-size:28px;font-weight:700;letter-spacing:4px">${code}</p><p>Este código vence en 15 minutos. Si no lo solicitaste, ignora este mensaje.</p>`,
      });
    } catch (error) {
      this.logger.error(`failed to send email to ${to}`, error as Error);
    }
  }
}
