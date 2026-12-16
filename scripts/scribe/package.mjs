// Publisher utility, never run by Review Room. See README.md for the staged inputs.
// Build from an exact upstream archive. Never package a user's installed executables or keys.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';

const here = path.dirname(fileURLToPath(import.meta.url));
const build = path.resolve(process.argv[2] || '.');
const repo = path.resolve(process.argv[3] || '.');
const source = path.join(build, 'scribe-src');
const ref = '2364346a0b5ca69e85e789806384e1fe16f8eb28';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const check = (name, hash) => {
	const buffer = fs.readFileSync(path.join(build, name));
	if (sha(buffer) !== hash) throw Error('Verify the pinned input ' + name);
	return buffer;
};
const run = (cwd, exe, args, env = process.env) => execFileSync(exe, args, {
	cwd, windowsHide: true, env, stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 8 << 20
});
if (!process.argv[3] || process.platform !== 'win32' || process.arch !== 'x64') {
	throw Error('Run on Windows x64 with a staging folder and a local push-on/scribe repository.');
}
if (fs.existsSync(source) || fs.existsSync(path.join(build, 'package'))) throw Error('Use a fresh staging folder.');
check('c-api.h', '584fab7e0a2e5efc2655fcf181f5949bf2fb506fbec0994c042cdf57b3ed277b');
const npm = 'sherpa-onnx-win-x64-2.0.4.tgz';
check(npm, 'c06fd841b2b3c62b2c4f31b47a5262c4924d30872c2f4b6ba415f8cc40e44cee');
const notices = [
	'Review Room Scribe add-on for Windows x64. Scribe 2.2.1, https://github.com/push-on/scribe/tree/' + ref,
	'Offline companion by Review Room, built with sherpa-onnx 2.0.4 (Apache 2.0), https://github.com/k2-fsa/sherpa-onnx',
	'ONNX Runtime 1.28.2, https://github.com/microsoft/onnxruntime',
	'NVIDIA Canary 180M Flash, https://huggingface.co/nvidia/canary-180m-flash (CC BY 4.0).',
	'The ONNX INT8 conversion is provided by the sherpa-onnx project, https://github.com/k2-fsa/sherpa-onnx/releases/tag/asr-models.',
	'https://creativecommons.org/licenses/by/4.0/',
	check('sherpa.LICENSE', 'cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30').toString(),
	check('onnx.LICENSE', '2f07c72751aed99790b8a4869cf2311df85a860b22ded05fa22803587a48922c').toString()
];
fs.mkdirSync(source);
run(repo, 'git', ['archive', '--format=tar', '--output=' + path.join(build, 'source.tar'), ref]);
run(build, 'tar', ['-xf', 'source.tar', '-C', source]);
run(build, 'tar', ['-xf', npm, 'package/sherpa-onnx-c-api.dll']);
const target = 'x86_64-pc-windows-gnu';
const rustflags = [[process.env.USERPROFILE, '/user'], [process.env.CARGO_HOME, '/cargo'],
	[source, '/scribe'], [process.env.RUSTUP_HOME, '/rust']].filter(([dir]) => dir)
	.map(([dir, alias]) => '--remap-path-prefix=' + dir + '=' + alias)
	.concat(['-C', 'link-arg=-Wl,--no-insert-timestamp']).join('\x1f');
const cargo = args => run(source, 'cargo', ['+stable-' + target, ...args], {
	...process.env, CARGO_ENCODED_RUSTFLAGS: rustflags, CARGO_BUILD_JOBS: '3'
});
cargo(['build', '--release', '--locked']);
const { packages } = JSON.parse(cargo(['metadata', '--format-version', '1', '--locked', '--filter-platform', target]));
const texts = new Map();
for (const pkg of packages) {
	const folder = path.dirname(pkg.manifest_path);
	const files = fs.readdirSync(folder).filter(name => /^(license|copying|notice)/i.test(name));
	if (!files.length) throw Error('Check licence for ' + pkg.name);
	for (const file of files) {
		const content = fs.readFileSync(path.join(folder, file), 'utf8').trim();
		if (!texts.has(content)) texts.set(content, []);
		texts.get(content).push(pkg.name + ' ' + pkg.version);
	}
}
for (const [body, names] of texts) notices.push(names.join(', '), body);
run(build, 'gcc', ['-O2', '-Wall', '-Wextra', '-Werror', '-s', '-Wl,--no-insert-timestamp',
	'-I.', path.join(here, 'canary.c'), 'package/sherpa-onnx-c-api.dll', '-o', 'scribe-local.exe']);
const files = {
	'scribe.exe': fs.readFileSync(path.join(source, 'target/release/scribe.exe')),
	'scribe-local.exe': fs.readFileSync(path.join(build, 'scribe-local.exe')),
	'NOTICES.txt': Buffer.from(notices.join('\n\n'))
};
for (const [name, data] of Object.entries(files)) {
	for (const value of [process.env.USERPROFILE, build, repo]) {
		if (data.includes(value) || data.includes(value, 0, 'utf16le')) throw Error('Found a local path in ' + name);
	}
	console.log(name, data.length, sha(data));
}
const archive = gzipSync(JSON.stringify(Object.fromEntries(Object.entries(files)
	.map(([name, data]) => [name, data.toString('base64')]))), { level: 9 });
fs.writeFileSync(path.join(here, 'windows-x64.gz'), archive);
console.log('windows-x64.gz', archive.length, sha(archive));
