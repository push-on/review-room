type Question = { title: string; message: string; submit: string };
type Request = Question &
	(
		| { type: 'confirm'; tone?: 'danger' | 'primary' }
		| { type: 'text'; initial: string; readOnly?: boolean; limit?: number; multiline?: boolean }
	);
type Pending = Request & { resolve: (answer: string | null) => void };

// A single modal owns focus. Higher priority actions cannot silently accept an open question.
export const prompts = $state<{ current: Pending | null }>({ current: null });
function request(spec: Request) {
	if (prompts.current) return Promise.resolve(null);
	return new Promise<string | null>((resolve) => {
		prompts.current = { ...spec, resolve };
	});
}
export function answer(value: string | null) {
	const current = prompts.current;
	prompts.current = null;
	current?.resolve(value);
}
export const confirmAction = async (title: string, message: string, submit: string, tone: 'primary' | 'danger' = 'danger') =>
	(await request({ type: 'confirm', title, message, submit, tone })) !== null;

export const askText = (
	title: string,
	message: string,
	submit: string,
	initial = '',
	options?: { readOnly?: boolean; limit?: number; multiline?: boolean }
) => request({ type: 'text', title, message, submit, initial, ...options });
