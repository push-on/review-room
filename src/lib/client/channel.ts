import { dev } from '$app/env';

// Set by the experimental launcher, never by a user preference or a shared link.
export const lab = dev && import.meta.env.MODE === 'experimental';
export const badge = lab ? 'LAB' : dev ? 'DEV' : '';
export const channel = lab ? 'Experimental' : dev ? 'Development' : '';
export const titlePrefix = badge ? '[' + badge + '] ' : '';
