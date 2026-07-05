import { Hono } from 'hono';
import type { CloudflareBindings } from '../types';
import { CloudflareStatusAPI } from '../services/cloudflare-api';

const status = new Hono<{ Bindings: CloudflareBindings }>();
const api = new CloudflareStatusAPI();

status.get('/status', async (c) => {
	try {
		const data = await api.getStatus();
		return c.json(data);
	} catch (error) {
		console.error('Status error:', error);
		return c.json({ error: 'Failed to fetch status' }, 500);
	}
});

status.get('/incidents', async (c) => {
	try {
		const data = await api.getAllIncidents();
		return c.json(data);
	} catch (error) {
		console.error('Incidents error:', error);
		return c.json({ error: 'Failed to fetch incidents' }, 500);
	}
});

status.get('/incidents/unresolved', async (c) => {
	try {
		const data = await api.getUnresolvedIncidents();
		return c.json(data);
	} catch (error) {
		console.error('Unresolved incidents error:', error);
		return c.json({ error: 'Failed to fetch unresolved incidents' }, 500);
	}
});

status.get('/maintenance/active', async (c) => {
	try {
		const data = await api.getActiveMaintenance();
		return c.json(data);
	} catch (error) {
		console.error('Active maintenance error:', error);
		return c.json({ error: 'Failed to fetch active maintenance' }, 500);
	}
});

status.get('/maintenance/upcoming', async (c) => {
	try {
		const data = await api.getUpcomingMaintenance();
		return c.json(data);
	} catch (error) {
		console.error('Upcoming maintenance error:', error);
		return c.json({ error: 'Failed to fetch upcoming maintenance' }, 500);
	}
});

status.get('/maintenance/all', async (c) => {
	try {
		const data = await api.getAllMaintenance();
		return c.json(data);
	} catch (error) {
		console.error('All maintenance error:', error);
		return c.json({ error: 'Failed to fetch maintenance' }, 500);
	}
});

status.get('/components', async (c) => {
	try {
		const data = await api.getComponents();
		return c.json(data);
	} catch (error) {
		console.error('Components error:', error);
		return c.json({ error: 'Failed to fetch components' }, 500);
	}
});

export default status;
