import assert from 'node:assert/strict';
import { test } from 'node:test';
import { phoneAddress } from './phone.js';

const adapters = {
	Loopback: [{ internal: true, address: '127.0.0.1' }],
	Ethernet: [{ address: '169.254.5.5' }],
	Virtual: [{ address: '172.17.0.1' }],
	'Wi-Fi': [{ address: 'fe80::1' }, { address: '192.168.1.20' }]
};

test('phone sharing prefers a single Wi-Fi address over virtual and disconnected adapters', () => {
	assert.equal(phoneAddress(adapters), '192.168.1.20');
	assert.equal(phoneAddress(adapters, '172.17.0.1'), '172.17.0.1');
});

test('phone sharing rejects ambiguous networks, public IPs, wildcard and unassigned addresses', () => {
	assert.throws(() => phoneAddress({ ...adapters, WLAN: [{ address: '10.0.0.5' }] }), /Choose your network/);
	for (const address of ['127.0.0.1', '0.0.0.0', '192.168.1.99', '172.32.0.1', '169.254.5.5', '::'])
		assert.throws(() => phoneAddress(adapters, address), /private IPv4/);
	assert.throws(() => phoneAddress({ Ethernet: [{ address: '172.15.0.1' }] }), /private network/);
});
