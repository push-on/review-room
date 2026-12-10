declare global {
	namespace App {
		interface Locals {
			role: 'owner' | 'guest';
		}
	}
}

export {};
