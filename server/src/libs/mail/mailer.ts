import configs from "@configs/config";
import { logger } from "@libs/logger";
import nodemailer, { type Transporter } from "nodemailer";

export interface MailMessage {
	to: string;
	subject: string;
	text: string;
	html?: string;
	replyTo?: string;
}

let transporter: Transporter | null = null;

//? with no MAIL_HOST the message is rendered to JSON and logged, so local and CI runs never need SMTP
function getTransporter(): Transporter {
	if (transporter) return transporter;
	transporter = configs.MAIL.host
		? nodemailer.createTransport({
				host: configs.MAIL.host,
				port: configs.MAIL.port,
				secure: configs.MAIL.secure,
				auth: configs.MAIL.username ? { user: configs.MAIL.username, pass: configs.MAIL.password } : undefined,
			})
		: nodemailer.createTransport({ jsonTransport: true });
	return transporter;
}

/**
 * Sends one email. Failures are logged and swallowed: a lost shop notification must never fail the customer's request.
 * @returns true when the transport accepted the message
 */
export async function sendMail(message: MailMessage): Promise<boolean> {
	try {
		await getTransporter().sendMail({
			from: { name: configs.MAIL.fromName, address: configs.MAIL.fromAddress },
			...message,
		});
		if (!configs.MAIL.host) logger.info({ subject: message.subject }, "mail logged (MAIL_HOST not set)");
		return true;
	} catch (err) {
		logger.error({ err, subject: message.subject }, "mail failed");
		return false;
	}
}

/** Notifies the shop inbox (SHOP_EMAIL) about a new submission. */
export const notifyShop = (subject: string, text: string, replyTo?: string): Promise<boolean> =>
	sendMail({ to: configs.SHOP_EMAIL, subject, text, replyTo });
