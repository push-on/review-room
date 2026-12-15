// Publisher only. The signing key is never copied into the package or the release.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createPrivateKey, generateKeyPairSync, sign } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import {
	authenticate,
	bundleName,
	manifestName,
	sha,
	signatureInput,
	stage,
	treeBytes
} from '../bin/update.mjs';
import { probeRelease } from '../bin/supervisor.mjs';

export function signBundle(dir, version, privateKey) {
	const raw = treeBytes(dir);
	const bytes = gzipSync(raw, { level: 9 });
	const meta = { format: 1, version, bytes: bytes.length, digest: sha(bytes), tree: sha(raw) };
	meta.signature = sign(null, signatureInput(meta), privateKey).toString('base64');
	return { meta, bytes };
}

export async function packageUpdate(staging, dir, install, pkg, dry) {
	const keys = dry
		? generateKeyPairSync('ed25519')
		: {
				privateKey: createPrivateKey(
					fs.readFileSync(
						process.env.REVIEWROOM_SIGNING_KEY || path.join(os.homedir(), '.review-room', 'release-signing.pem')
					)
				)
			};
	const { meta, bytes } = signBundle(dir, pkg.version, keys.privateKey);
	authenticate(meta, keys.publicKey);
	const manifest = path.join(staging, manifestName);
	const bundle = path.join(staging, bundleName(pkg.version));
	fs.writeFileSync(manifest, JSON.stringify(meta) + '\n');
	fs.writeFileSync(bundle, bytes);
	const host = {
		install,
		version: '0.0.0',
		dependencies: pkg.dependencies,
		cache: path.join(staging, 'update-test')
	};
	const selected = stage(host, JSON.parse(fs.readFileSync(manifest)), fs.readFileSync(bundle), keys.publicKey);
	await probeRelease(host, selected);
	console.log('Verified signed update, isolated launch and library (' + bytes.length + ' bytes).');
	return { bundle, manifest };
}
