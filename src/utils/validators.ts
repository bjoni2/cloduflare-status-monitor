import type { NotificationPreferences } from '../types';

export function validateEmail(email: string): boolean {
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	return emailRegex.test(email);
}

export function validateWebhookUrl(url: string): boolean {
	try {
		const parsed = new URL(url);
		return parsed.protocol === 'https:';
	} catch {
		return false;
	}
}

export function validateNotificationPreferences(preferences: any): preferences is NotificationPreferences {
	if (!preferences || typeof preferences !== 'object') return false;

	const validIncidents = ['all', 'critical', 'major', 'none'];
	if (!validIncidents.includes(preferences.incidents)) return false;

	if (typeof preferences.maintenance !== 'boolean') return false;
	if (typeof preferences.upcoming_maintenance !== 'boolean') return false;

	if (!Array.isArray(preferences.components)) return false;

	return true;
}

export function hashObject(obj: any): string {
	const str = JSON.stringify(obj);
	let hash = 0;
	for (let i = 0; i < str.length; i++) {
		const char = str.charCodeAt(i);
		hash = (hash << 5) - hash + char;
		hash = hash & hash;
	}
	return hash.toString(36);
}
