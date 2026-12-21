// Optional guest listener alongside the loopback owner server in a source checkout.
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { isIPv4 } from 'node:net';
import { networkInterfaces } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { current, enabled, installation } from '../bin/update.mjs';

export function phoneAddress(interfaces, requested) {
	const candidates = Object.entries(interfaces).flatMap(([name, addresses]) =>
		(addresses || []).filter(({ internal, address }) =>
			!internal && isIPv4(address) && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(address)
		).map(({ address }) => ({ name, address }))
	);
	if (!candidates.length) throw Error('Connect to a private network first.');
	if (requested) {
		if (!candidates.some(c => c.address === requested)) throw Error('Choose a private IPv4 address on this PC.');
		return requested;
	}
	const wifi = candidates.filter(c => /^(wi-?fi|wlan)( \d+)?$/i.test(c.name));
	if (wifi.length === 1) return wifi[0].address;
	if (candidates.length === 1) return candidates[0].address;
	throw Error('Choose your network with npm run phone -- <IP>\n' +
		candidates.map(c => c.name + '  ' + c.address).join('\n'));
}

async function start() {
	const host = phoneAddress(networkInterfaces(), process.argv[2]);
	const port = Number(process.env.PORT || 8765);
	if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Invalid port.');
	const install = fileURLToPath(new URL('../', import.meta.url));
	const root = path.resolve(install);
	const app = enabled(root) ? current(installation(root)).app : root;
	const entry = path.join(app, 'build', 'index.js');
	if (!existsSync(entry)) throw Error('Run npm run build first.');
	const data = path.resolve(process.env.REVIEWROOM_DATA || path.join(root, 'data'));
	const origin = 'http://' + host + ':' + port;
	for (const name of ['SOCKET_PATH', 'LISTEN_PID', 'LISTEN_FDS', 'ADDRESS_HEADER', 'HOST_HEADER', 'PROTOCOL_HEADER', 'PORT_HEADER'])
		delete process.env[name];
	Object.assign(process.env, {
		HOST: host, PORT: String(port), ORIGIN: origin, REVIEWROOM_SHARE: '1',
		REVIEWROOM_DATA: data, REVIEWROOM_INSTALL: root, REVIEWROOM_APP: app
	});
	const { server } = await import(pathToFileURL(entry).href);
	if (!server.listening) await once(server, 'listening');
	const { Store } = await import(pathToFileURL(path.join(app, 'src/lib/server/core.js')).href);
	const link = origin + '/?key=' + encodeURIComponent(new Store(data).key());
	console.log('Private guest link for the whole library. Open directly in Safari or Chrome.\n' + link);
	if (process.stdout.isTTY) {
		const { default: qr } = await import('qrcode-terminal');
		qr.generate(link, { small: true });
	}
	console.log('Ctrl+C stops phone access. The desktop server stays open.');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	start().catch(error => {
		console.error(error.code === 'EADDRINUSE' ? 'This address and port are already in use. Check the existing server.' : error.message);
		process.exit(1);
	});
}
