import type { CloudflareStatus, CloudflareIncident, CloudflareMaintenance, CloudflareComponent } from '../types';

const BASE_URL = 'https://www.cloudflarestatus.com/api/v2';

export class CloudflareStatusAPI {
	private async fetchAPI<T>(endpoint: string): Promise<T> {
		const response = await fetch(`${BASE_URL}${endpoint}`, {
			headers: {
				'User-Agent': 'CloudflareStatusMonitor/1.0',
			},
		});

		if (!response.ok) {
			throw new Error(`API request failed: ${response.status} ${response.statusText}`);
		}

		return response.json();
	}

	async getSummary(): Promise<CloudflareStatus> {
		return this.fetchAPI<CloudflareStatus>('/summary.json');
	}

	async getStatus(): Promise<CloudflareStatus> {
		return this.fetchAPI<CloudflareStatus>('/status.json');
	}

	async getComponents(): Promise<{ components: CloudflareComponent[] }> {
		return this.fetchAPI<{ components: CloudflareComponent[] }>('/components.json');
	}

	async getUnresolvedIncidents(): Promise<{ incidents: CloudflareIncident[] }> {
		return this.fetchAPI<{ incidents: CloudflareIncident[] }>('/incidents/unresolved.json');
	}

	async getAllIncidents(): Promise<{ incidents: CloudflareIncident[] }> {
		return this.fetchAPI<{ incidents: CloudflareIncident[] }>('/incidents.json');
	}

	async getUpcomingMaintenance(): Promise<{ scheduled_maintenances: CloudflareMaintenance[] }> {
		return this.fetchAPI<{ scheduled_maintenances: CloudflareMaintenance[] }>('/scheduled-maintenances/upcoming.json');
	}

	async getActiveMaintenance(): Promise<{ scheduled_maintenances: CloudflareMaintenance[] }> {
		return this.fetchAPI<{ scheduled_maintenances: CloudflareMaintenance[] }>('/scheduled-maintenances/active.json');
	}

	async getAllMaintenance(): Promise<{ scheduled_maintenances: CloudflareMaintenance[] }> {
		return this.fetchAPI<{ scheduled_maintenances: CloudflareMaintenance[] }>('/scheduled-maintenances.json');
	}
}
