export async function generateToken(email: string, secret: string): Promise<string> {
	const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
	const payload = btoa(JSON.stringify({ email, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })); // 7 days

	const signature = await signData(`${header}.${payload}`, secret);
	return `${header}.${payload}.${signature}`;
}

export async function verifyToken(token: string, secret: string): Promise<{ email: string } | null> {
	try {
		const [header, payload, signature] = token.split('.');
		const expectedSignature = await signData(`${header}.${payload}`, secret);

		if (signature !== expectedSignature) return null;

		const decoded = JSON.parse(atob(payload));
		if (decoded.exp < Date.now()) return null;

		return { email: decoded.email };
	} catch {
		return null;
	}
}

async function signData(data: string, secret: string): Promise<string> {
	const encoder = new TextEncoder();
	const key = await crypto.subtle.importKey(
		'raw',
		encoder.encode(secret),
		{ name: 'HMAC', hash: 'SHA-256' },
		false,
		['sign']
	);

	const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(data));
	return btoa(String.fromCharCode(...new Uint8Array(signature)));
}
