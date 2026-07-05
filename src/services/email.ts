export class EmailService {
	private apiKey: string;
	private fromEmail: string;
	private fromName: string;

	constructor(apiKey?: string, fromEmail: string = 'noreply@yourdomain.com', fromName: string = 'Cloudflare Status Monitor') {
		this.apiKey = apiKey || '';
		this.fromEmail = fromEmail;
		this.fromName = fromName;
	}

	async sendVerificationEmail(email: string, verificationUrl: string): Promise<boolean> {
		if (!this.apiKey) {
			console.log('Brevo not configured. Verification URL:', verificationUrl);
			return false;
		}

		try {
			const response = await fetch('https://api.brevo.com/v3/smtp/email', {
				method: 'POST',
				headers: {
					'api-key': this.apiKey,
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					sender: {
						email: this.fromEmail,
						name: this.fromName
					},
					to: [{
						email: email
					}],
					subject: 'Verify your Cloudflare Status Monitor subscription',
					htmlContent: this.getVerificationEmailTemplate(verificationUrl),
					textContent: `Thank you for subscribing to Cloudflare Status Monitor! Please verify your email by visiting: ${verificationUrl}`
				})
			});

			if (!response.ok) {
				const error = await response.json();
				console.error('Brevo API error:', JSON.stringify(error, null, 2));
				return false;
			}

			const result = await response.json();
			console.log('Brevo response:', JSON.stringify(result, null, 2));
			console.log('Verification email sent successfully to:', email);
			return true;
		} catch (error) {
			console.error('Failed to send verification email:', error);
			return false;
		}
	}

	async sendIncidentNotification(
		email: string,
		incidentName: string,
		incidentDescription: string,
		severity: string,
		statusUrl: string
	): Promise<boolean> {
		if (!this.apiKey) {
			console.log('Brevo not configured.');
			return false;
		}

		try {
			const response = await fetch('https://api.brevo.com/v3/smtp/email', {
				method: 'POST',
				headers: {
					'api-key': this.apiKey,
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					sender: {
						email: this.fromEmail,
						name: this.fromName
					},
					to: [{
						email: email
					}],
					subject: `[${severity.toUpperCase()}] ${incidentName}`,
					htmlContent: this.getIncidentEmailTemplate(incidentName, incidentDescription, severity, statusUrl),
					textContent: `${severity.toUpperCase()} INCIDENT: ${incidentName}\n\n${incidentDescription}\n\nView details: ${statusUrl}`
				})
			});

			if (!response.ok) {
				const error = await response.json();
				console.error('Brevo API error:', JSON.stringify(error, null, 2));
				return false;
			}

			console.log('Incident notification sent to:', email);
			return true;
		} catch (error) {
			console.error('Failed to send incident notification:', error);
			return false;
		}
	}

	async sendWelcomeEmail(email: string, currentStatus: string, statusIndicator: string): Promise<boolean> {
		if (!this.apiKey) {
			console.log('Brevo not configured. Skipping welcome email.');
			return false;
		}

		try {
			const response = await fetch('https://api.brevo.com/v3/smtp/email', {
				method: 'POST',
				headers: {
					'api-key': this.apiKey,
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					sender: {
						email: this.fromEmail,
						name: this.fromName
					},
					to: [{
						email: email
					}],
					subject: '🎉 Welcome to Cloudflare Status Monitor!',
					htmlContent: this.getWelcomeEmailTemplate(currentStatus, statusIndicator),
					textContent: `Welcome to Cloudflare Status Monitor!\n\nYou're now subscribed to receive notifications about Cloudflare service status.\n\nCurrent Status: ${currentStatus}\n\nHow it works:\n- We check Cloudflare's status every 5 minutes\n- You'll receive email notifications based on your preferences\n- Incidents and maintenance windows are tracked automatically\n\nVisit https://www.cloudflarestatus.com for real-time updates.`
				})
			});

			if (!response.ok) {
				const error = await response.json();
				console.error('Brevo API error:', JSON.stringify(error, null, 2));
				return false;
			}

			console.log('Welcome email sent successfully to:', email);
			return true;
		} catch (error) {
			console.error('Failed to send welcome email:', error);
			return false;
		}
	}

	private getVerificationEmailTemplate(verificationUrl: string): string {
		return `
<!DOCTYPE html>
<html>
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>Verify Your Email</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
	<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f4f4f4; padding: 40px 0;">
		<tr>
			<td align="center">
				<table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
					<tr>
						<td style="padding: 40px;">
							<h1 style="color: #333; font-size: 24px; margin: 0 0 20px 0;">
								🔔 Cloudflare Status Monitor
							</h1>
							<p style="color: #666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
								Thank you for subscribing to Cloudflare Status Monitor! Please verify your email address to start receiving notifications.
							</p>
							<table width="100%" cellpadding="0" cellspacing="0" border="0">
								<tr>
									<td align="center" style="padding: 20px 0;">
										<a href="${verificationUrl}" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">
											Verify Email Address
										</a>
									</td>
								</tr>
							</table>
							<p style="color: #999; font-size: 14px; line-height: 1.6; margin: 20px 0 0 0;">
								Or copy and paste this link into your browser:
								<br>
								<a href="${verificationUrl}" style="color: #667eea; word-break: break-all;">${verificationUrl}</a>
							</p>
							<hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
							<p style="color: #999; font-size: 12px; margin: 0;">
								If you didn't subscribe to Cloudflare Status Monitor, you can safely ignore this email.
							</p>
						</td>
					</tr>
				</table>
			</td>
		</tr>
	</table>
</body>
</html>
		`;
	}

	private getIncidentEmailTemplate(
		incidentName: string,
		incidentDescription: string,
		severity: string,
		statusUrl: string
	): string {
		const severityColor = severity === 'critical' ? '#ef4444' : severity === 'major' ? '#f59e0b' : '#10b981';
		
		return `
<!DOCTYPE html>
<html>
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>Cloudflare Status Alert</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
	<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f4f4f4; padding: 40px 0;">
		<tr>
			<td align="center">
				<table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
					<tr>
						<td style="padding: 40px;">
							<div style="background: ${severityColor}; color: white; padding: 12px; border-radius: 6px; margin-bottom: 20px; text-align: center; font-weight: 600; text-transform: uppercase;">
								${severity} INCIDENT
							</div>
							<h1 style="color: #333; font-size: 24px; margin: 0 0 20px 0;">
								${incidentName}
							</h1>
							<p style="color: #666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
								${incidentDescription}
							</p>
							<table width="100%" cellpadding="0" cellspacing="0" border="0">
								<tr>
									<td align="center" style="padding: 20px 0;">
										<a href="${statusUrl}" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">
											View Status Page
										</a>
									</td>
								</tr>
							</table>
							<hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
							<p style="color: #999; font-size: 12px; margin: 0;">
								You're receiving this because you subscribed to Cloudflare Status Monitor.
								<br>
								<a href="${statusUrl}/unsubscribe" style="color: #667eea;">Unsubscribe</a>
							</p>
						</td>
					</tr>
				</table>
			</td>
		</tr>
	</table>
</body>
</html>
		`;
	}

	private getWelcomeEmailTemplate(currentStatus: string, statusIndicator: string): string {
		const statusColor = statusIndicator === 'none' ? '#10b981' : 
			statusIndicator === 'minor' ? '#f59e0b' : 
			statusIndicator === 'major' ? '#f97316' : '#ef4444';
		
		return `
<!DOCTYPE html>
<html>
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>Welcome to Cloudflare Status Monitor</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
	<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f4f4f4; padding: 40px 0;">
		<tr>
			<td align="center">
				<table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
					<tr>
						<td style="padding: 40px;">
							<h1 style="color: #333; font-size: 24px; margin: 0 0 20px 0;">
								🎉 Welcome to Cloudflare Status Monitor!
							</h1>
							<p style="color: #666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
								Your subscription is now active! You'll receive notifications about Cloudflare service status based on your preferences.
							</p>
							
							<div style="background: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0;">
								<h2 style="color: #333; font-size: 18px; margin: 0 0 15px 0;">📊 Current Cloudflare Status</h2>
								<table cellpadding="0" cellspacing="0" border="0">
									<tr>
										<td style="width: 12px; height: 12px; border-radius: 50%; background: ${statusColor};"></td>
										<td style="padding-left: 10px; color: #333; font-size: 16px; font-weight: 600;">${currentStatus}</td>
									</tr>
								</table>
							</div>

							<div style="background: #e3f2fd; border-left: 4px solid #2196f3; padding: 15px; margin: 20px 0; border-radius: 4px;">
								<h3 style="color: #1976d2; font-size: 16px; margin: 0 0 10px 0;">📬 How It Works</h3>
								<table cellpadding="0" cellspacing="0" border="0" style="color: #0d47a1; font-size: 14px; line-height: 1.8;">
									<tr><td>• We check Cloudflare's status every 5 minutes</td></tr>
									<tr><td>• You'll receive instant notifications for incidents</td></tr>
									<tr><td>• Maintenance windows are tracked automatically</td></tr>
									<tr><td>• Customize your preferences anytime</td></tr>
								</table>
							</div>

							<div style="background: #f3e5f5; border-left: 4px solid #9c27b0; padding: 15px; margin: 20px 0; border-radius: 4px;">
								<h3 style="color: #7b1fa2; font-size: 16px; margin: 0 0 10px 0;">💡 Pro Tip: Add Slack or Teams</h3>
								<p style="color: #6a1b9a; font-size: 14px; line-height: 1.6; margin: 0;">
									Want notifications in Slack or Microsoft Teams? Visit our website to set up webhook integrations for your team channels!
								</p>
							</div>

							<table width="100%" cellpadding="0" cellspacing="0" border="0">
								<tr>
									<td align="center" style="padding: 20px 0;">
										<a href="https://www.cloudflarestatus.com" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">
											View Live Status Page
										</a>
									</td>
								</tr>
							</table>

							<hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
							<p style="color: #999; font-size: 12px; margin: 0; text-align: center;">
								You're receiving this because you subscribed to Cloudflare Status Monitor.
							</p>
						</td>
					</tr>
				</table>
			</td>
		</tr>
	</table>
</body>
</html>
		`;
	}
}
