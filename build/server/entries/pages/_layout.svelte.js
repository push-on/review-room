import { Gt as escape_html, It as clsx, a as bind_props, f as spread_props, i as await_block, l as head, m as unsubscribe_stores, o as derived, p as store_get, r as attributes, u as props_id } from "../../chunks/server2.js";
import { B as setIconContext, c as Text_selection_layer, h as Dismissible_layer, l as Focus_scope, m as Escape_layer, s as Scroll_lock, t as Input, v as Portal, x as noop$1 } from "../../chunks/input.js";
import { a as onNavigate, n as beforeNavigate } from "../../chunks/navigation.js";
import { t as navigateReview } from "../../chunks/review-motion.js";
import { t as titlePrefix } from "../../chunks/channel.js";
import { Ft as notice, Z as mergeProps, c as cn, dt as app, it as boxWith, n as buttonVariants, t as Button, v as createId } from "../../chunks/button.js";
import { t as Mode_watcher } from "../../chunks/dist.js";
import { t as Tooltip_provider } from "../../chunks/tooltip.js";
import { i as prompts, o as settingsPanel, t as answer } from "../../chunks/prompts.svelte.js";
import { a as Dialog_description$1, c as Dialog_overlay, d as DialogActionState, f as DialogContentState, i as Dialog_footer, l as Dialog_title, n as Dialog_title$1, o as Dialog_content, p as DialogRootState, r as Dialog_header, s as Dialog_description, t as Dialog, u as AlertDialogCancelState } from "../../chunks/dialog.js";
import { t as Textarea } from "../../chunks/textarea.js";
import { t as afterSleep } from "../../chunks/after-sleep.js";
// node_modules/phosphor-svelte/lib/IconContext.svelte
function IconContext($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { children, values } = $$props;
		setIconContext(values);
		children?.($$renderer);
		$$renderer.push(`<!---->`);
	});
}
// node_modules/bits-ui/dist/bits/alert-dialog/components/alert-dialog.svelte
function Alert_dialog$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { open = false, onOpenChange = noop$1, onOpenChangeComplete = noop$1, children } = $$props;
		DialogRootState.create({
			variant: boxWith(() => "alert-dialog"),
			open: boxWith(() => open, (v) => {
				open = v;
				onOpenChange(v);
			}),
			onOpenChangeComplete: boxWith(() => onOpenChangeComplete)
		});
		children?.($$renderer);
		$$renderer.push(`<!---->`);
		bind_props($$props, { open });
	});
}
// node_modules/bits-ui/dist/bits/alert-dialog/components/alert-dialog-action.svelte
function Alert_dialog_action$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { children, child, id = createId(uid), ref = null, $$slots, $$events, ...restProps } = $$props;
		const actionState = DialogActionState.create({
			id: boxWith(() => id),
			ref: boxWith(() => ref, (v) => ref = v)
		});
		const mergedProps = derived(() => mergeProps(restProps, actionState.props));
		if (child) {
			$$renderer.push("<!--[0-->");
			child($$renderer, { props: mergedProps() });
			$$renderer.push(`<!---->`);
		} else {
			$$renderer.push(`<!--[-1--><button${attributes({ ...mergedProps() })}>`);
			children?.($$renderer);
			$$renderer.push(`<!----></button>`);
		}
		$$renderer.push(`<!--]-->`);
		bind_props($$props, { ref });
	});
}
// node_modules/bits-ui/dist/bits/alert-dialog/components/alert-dialog-cancel.svelte
function Alert_dialog_cancel$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { id = createId(uid), ref = null, children, child, disabled = false, $$slots, $$events, ...restProps } = $$props;
		const cancelState = AlertDialogCancelState.create({
			id: boxWith(() => id),
			ref: boxWith(() => ref, (v) => ref = v),
			disabled: boxWith(() => Boolean(disabled))
		});
		const mergedProps = derived(() => mergeProps(restProps, cancelState.props));
		if (child) {
			$$renderer.push("<!--[0-->");
			child($$renderer, { props: mergedProps() });
			$$renderer.push(`<!---->`);
		} else {
			$$renderer.push(`<!--[-1--><button${attributes({ ...mergedProps() })}>`);
			children?.($$renderer);
			$$renderer.push(`<!----></button>`);
		}
		$$renderer.push(`<!--]-->`);
		bind_props($$props, { ref });
	});
}
// node_modules/bits-ui/dist/bits/alert-dialog/components/alert-dialog-content.svelte
function Alert_dialog_content$1($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const uid = props_id($$renderer);
		let { id = createId(uid), children, child, ref = null, forceMount = false, interactOutsideBehavior = "ignore", onCloseAutoFocus = noop$1, onEscapeKeydown = noop$1, onOpenAutoFocus = noop$1, onInteractOutside = noop$1, preventScroll = true, preventOverflowTextSelection = true, trapFocus = true, restoreScrollDelay = null, preventBodyPointerEvents = true, $$slots, $$events, ...restProps } = $$props;
		const contentState = DialogContentState.create({
			id: boxWith(() => id),
			ref: boxWith(() => ref, (v) => ref = v)
		});
		const blockPointer = () => preventBodyPointerEvents || !contentState.root.overlayNode;
		const mergedProps = derived(() => mergeProps(restProps, contentState.props));
		if (contentState.shouldRender || forceMount) {
			$$renderer.push("<!--[0-->");
			{
				function focusScope($$renderer, { props: focusScopeProps }) {
					Escape_layer($$renderer, spread_props([mergedProps(), {
						enabled: contentState.root.opts.open.current,
						ref: contentState.opts.ref,
						onEscapeKeydown: (e) => {
							onEscapeKeydown(e);
							if (e.defaultPrevented) return;
							contentState.root.handleClose();
						},
						children: ($$renderer) => {
							Dismissible_layer($$renderer, spread_props([mergedProps(), {
								ref: contentState.opts.ref,
								enabled: contentState.root.opts.open.current,
								interactOutsideBehavior,
								onInteractOutside: (e) => {
									onInteractOutside(e);
									if (e.defaultPrevented) return;
									contentState.root.handleClose();
								},
								children: ($$renderer) => {
									Text_selection_layer($$renderer, spread_props([mergedProps(), {
										preventOverflowTextSelection,
										ref: contentState.opts.ref,
										enabled: contentState.root.opts.open.current,
										children: ($$renderer) => {
											if (child) {
												$$renderer.push("<!--[0-->");
												if (contentState.root.opts.open.current) {
													$$renderer.push("<!--[0-->");
													Scroll_lock($$renderer, {
														preventScroll,
														restoreScrollDelay,
														blockPointer
													});
												} else $$renderer.push("<!--[-1-->");
												$$renderer.push(`<!--]--> `);
												child($$renderer, {
													props: mergeProps(mergedProps(), focusScopeProps),
													...contentState.snippetProps
												});
												$$renderer.push(`<!---->`);
											} else {
												$$renderer.push("<!--[-1-->");
												Scroll_lock($$renderer, {
													preventScroll,
													blockPointer
												});
												$$renderer.push(`<!----> <div${attributes({ ...mergeProps(mergedProps(), focusScopeProps) })}>`);
												children?.($$renderer);
												$$renderer.push(`<!----></div>`);
											}
											$$renderer.push(`<!--]-->`);
										},
										$$slots: { default: true }
									}]));
								},
								$$slots: { default: true }
							}]));
						},
						$$slots: { default: true }
					}]));
				}
				Focus_scope($$renderer, {
					ref: contentState.opts.ref,
					loop: true,
					trapFocus,
					enabled: contentState.root.opts.open.current,
					onCloseAutoFocus,
					onOpenAutoFocus: (e) => {
						onOpenAutoFocus(e);
						if (e.defaultPrevented) return;
						e.preventDefault();
						const node = contentState.opts.ref.current;
						afterSleep(0, () => {
							if (node?.isConnected) node.focus();
						});
					},
					focusScope,
					$$slots: { focusScope: true }
				});
			}
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		bind_props($$props, { ref });
	});
}
// src/lib/components/ui/alert-dialog/alert-dialog-action.svelte
function Alert_dialog_action($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, variant = "default", size = "default", $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Alert_dialog_action$1) {
				$$renderer.push("<!--[-->");
				Alert_dialog_action$1($$renderer, spread_props([
					{
						"data-slot": "alert-dialog-action",
						class: cn(buttonVariants({
							variant,
							size
						}), "", className)
					},
					restProps,
					{
						get ref() {
							return ref;
						},
						set ref($$value) {
							ref = $$value;
							$$settled = false;
						}
					}
				]));
				$$renderer.push("<!--]-->");
			} else {
				$$renderer.push("<!--[!-->");
				$$renderer.push("<!--]-->");
			}
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
		bind_props($$props, { ref });
	});
}
// src/lib/components/ui/alert-dialog/alert-dialog-cancel.svelte
function Alert_dialog_cancel($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, variant = "outline", size = "default", $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Alert_dialog_cancel$1) {
				$$renderer.push("<!--[-->");
				Alert_dialog_cancel$1($$renderer, spread_props([
					{
						"data-slot": "alert-dialog-cancel",
						class: cn(buttonVariants({
							variant,
							size
						}), "", className)
					},
					restProps,
					{
						get ref() {
							return ref;
						},
						set ref($$value) {
							ref = $$value;
							$$settled = false;
						}
					}
				]));
				$$renderer.push("<!--]-->");
			} else {
				$$renderer.push("<!--[!-->");
				$$renderer.push("<!--]-->");
			}
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
		bind_props($$props, { ref });
	});
}
// src/lib/components/ui/alert-dialog/alert-dialog-overlay.svelte
function Alert_dialog_overlay($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Dialog_overlay) {
				$$renderer.push("<!--[-->");
				Dialog_overlay($$renderer, spread_props([
					{
						"data-slot": "alert-dialog-overlay",
						class: cn("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 z-50", className)
					},
					restProps,
					{
						get ref() {
							return ref;
						},
						set ref($$value) {
							ref = $$value;
							$$settled = false;
						}
					}
				]));
				$$renderer.push("<!--]-->");
			} else {
				$$renderer.push("<!--[!-->");
				$$renderer.push("<!--]-->");
			}
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
		bind_props($$props, { ref });
	});
}
// src/lib/components/ui/alert-dialog/alert-dialog-portal.svelte
function Alert_dialog_portal($$renderer, $$props) {
	let { $$slots, $$events, ...restProps } = $$props;
	if (Portal) {
		$$renderer.push("<!--[-->");
		Portal($$renderer, spread_props([restProps]));
		$$renderer.push("<!--]-->");
	} else {
		$$renderer.push("<!--[!-->");
		$$renderer.push("<!--]-->");
	}
}
// src/lib/components/ui/alert-dialog/alert-dialog-content.svelte
function Alert_dialog_content($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, size = "default", portalProps, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			Alert_dialog_portal($$renderer, spread_props([portalProps, {
				children: ($$renderer) => {
					Alert_dialog_overlay($$renderer, {});
					$$renderer.push(`<!----> `);
					if (Alert_dialog_content$1) {
						$$renderer.push("<!--[-->");
						Alert_dialog_content$1($$renderer, spread_props([
							{
								"data-slot": "alert-dialog-content",
								"data-size": size,
								class: cn("data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 bg-popover text-popover-foreground ring-foreground/10 gap-6 rounded-xl p-6 ring-1 duration-100 data-[size=default]:max-w-xs data-[size=sm]:max-w-xs data-[size=default]:sm:max-w-lg group/alert-dialog-content fixed top-1/2 left-1/2 z-50 grid w-full -translate-x-1/2 -translate-y-1/2 outline-none", className)
							},
							restProps,
							{
								get ref() {
									return ref;
								},
								set ref($$value) {
									ref = $$value;
									$$settled = false;
								}
							}
						]));
						$$renderer.push("<!--]-->");
					} else {
						$$renderer.push("<!--[!-->");
						$$renderer.push("<!--]-->");
					}
				},
				$$slots: { default: true }
			}]));
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
		bind_props($$props, { ref });
	});
}
// src/lib/components/ui/alert-dialog/alert-dialog-description.svelte
function Alert_dialog_description($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Dialog_description) {
				$$renderer.push("<!--[-->");
				Dialog_description($$renderer, spread_props([
					{
						"data-slot": "alert-dialog-description",
						class: cn("text-muted-foreground *:[a]:hover:text-foreground text-sm text-balance md:text-pretty *:[a]:underline *:[a]:underline-offset-3", className)
					},
					restProps,
					{
						get ref() {
							return ref;
						},
						set ref($$value) {
							ref = $$value;
							$$settled = false;
						}
					}
				]));
				$$renderer.push("<!--]-->");
			} else {
				$$renderer.push("<!--[!-->");
				$$renderer.push("<!--]-->");
			}
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
		bind_props($$props, { ref });
	});
}
// src/lib/components/ui/alert-dialog/alert-dialog-footer.svelte
function Alert_dialog_footer($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, children, $$slots, $$events, ...restProps } = $$props;
		$$renderer.push(`<div${attributes({
			"data-slot": "alert-dialog-footer",
			class: clsx(cn("flex flex-col-reverse gap-2 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2 sm:flex-row sm:justify-end", className)),
			...restProps
		})}>`);
		children?.($$renderer);
		$$renderer.push(`<!----></div>`);
		bind_props($$props, { ref });
	});
}
// src/lib/components/ui/alert-dialog/alert-dialog-header.svelte
function Alert_dialog_header($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, children, $$slots, $$events, ...restProps } = $$props;
		$$renderer.push(`<div${attributes({
			"data-slot": "alert-dialog-header",
			class: clsx(cn("grid grid-rows-[auto_1fr] place-items-center gap-1.5 text-center has-data-[slot=alert-dialog-media]:grid-rows-[auto_auto_1fr] has-data-[slot=alert-dialog-media]:gap-x-6 sm:group-data-[size=default]/alert-dialog-content:place-items-start sm:group-data-[size=default]/alert-dialog-content:text-left sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-rows-[auto_1fr]", className)),
			...restProps
		})}>`);
		children?.($$renderer);
		$$renderer.push(`<!----></div>`);
		bind_props($$props, { ref });
	});
}
// src/lib/components/ui/alert-dialog/alert-dialog-title.svelte
function Alert_dialog_title($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Dialog_title) {
				$$renderer.push("<!--[-->");
				Dialog_title($$renderer, spread_props([
					{
						"data-slot": "alert-dialog-title",
						class: cn("text-lg font-medium sm:group-data-[size=default]/alert-dialog-content:group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2", className)
					},
					restProps,
					{
						get ref() {
							return ref;
						},
						set ref($$value) {
							ref = $$value;
							$$settled = false;
						}
					}
				]));
				$$renderer.push("<!--]-->");
			} else {
				$$renderer.push("<!--[!-->");
				$$renderer.push("<!--]-->");
			}
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
		bind_props($$props, { ref });
	});
}
// src/lib/components/ui/alert-dialog/alert-dialog.svelte
function Alert_dialog($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { open = false, $$slots, $$events, ...restProps } = $$props;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Alert_dialog$1) {
				$$renderer.push("<!--[-->");
				Alert_dialog$1($$renderer, spread_props([restProps, {
					get open() {
						return open;
					},
					set open($$value) {
						open = $$value;
						$$settled = false;
					}
				}]));
				$$renderer.push("<!--]-->");
			} else {
				$$renderer.push("<!--[!-->");
				$$renderer.push("<!--]-->");
			}
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
		bind_props($$props, { open });
	});
}
// src/lib/components/app/Prompts.svelte
function Prompts($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const pending = derived(() => prompts.current);
		let value = "";
		let field = null;
		beforeNavigate(() => answer(null));
		function cancel(open) {
			if (!open) answer(null);
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (pending()?.type === "confirm") {
				$$renderer.push("<!--[0-->");
				if (Alert_dialog) {
					$$renderer.push("<!--[-->");
					Alert_dialog($$renderer, {
						open: true,
						onOpenChange: cancel,
						children: ($$renderer) => {
							if (Alert_dialog_content) {
								$$renderer.push("<!--[-->");
								Alert_dialog_content($$renderer, {
									class: "room-question",
									children: ($$renderer) => {
										if (Alert_dialog_header) {
											$$renderer.push("<!--[-->");
											Alert_dialog_header($$renderer, {
												children: ($$renderer) => {
													if (Alert_dialog_title) {
														$$renderer.push("<!--[-->");
														Alert_dialog_title($$renderer, {
															children: ($$renderer) => {
																$$renderer.push(`<!---->${escape_html(pending().title)}`);
															},
															$$slots: { default: true }
														});
														$$renderer.push("<!--]-->");
													} else {
														$$renderer.push("<!--[!-->");
														$$renderer.push("<!--]-->");
													}
													$$renderer.push(` `);
													if (Alert_dialog_description) {
														$$renderer.push("<!--[-->");
														Alert_dialog_description($$renderer, {
															children: ($$renderer) => {
																$$renderer.push(`<!---->${escape_html(pending().message)}`);
															},
															$$slots: { default: true }
														});
														$$renderer.push("<!--]-->");
													} else {
														$$renderer.push("<!--[!-->");
														$$renderer.push("<!--]-->");
													}
												},
												$$slots: { default: true }
											});
											$$renderer.push("<!--]-->");
										} else {
											$$renderer.push("<!--[!-->");
											$$renderer.push("<!--]-->");
										}
										$$renderer.push(` `);
										if (Alert_dialog_footer) {
											$$renderer.push("<!--[-->");
											Alert_dialog_footer($$renderer, {
												children: ($$renderer) => {
													if (Alert_dialog_cancel) {
														$$renderer.push("<!--[-->");
														Alert_dialog_cancel($$renderer, {
															class: "btn",
															children: ($$renderer) => {
																$$renderer.push(`<!---->Cancel`);
															},
															$$slots: { default: true }
														});
														$$renderer.push("<!--]-->");
													} else {
														$$renderer.push("<!--[!-->");
														$$renderer.push("<!--]-->");
													}
													$$renderer.push(` `);
													if (Alert_dialog_action) {
														$$renderer.push("<!--[-->");
														Alert_dialog_action($$renderer, {
															class: pending().tone === "primary" ? "action" : "action danger",
															onclick: () => answer("yes"),
															children: ($$renderer) => {
																$$renderer.push(`<!---->${escape_html(pending().submit)}`);
															},
															$$slots: { default: true }
														});
														$$renderer.push("<!--]-->");
													} else {
														$$renderer.push("<!--[!-->");
														$$renderer.push("<!--]-->");
													}
												},
												$$slots: { default: true }
											});
											$$renderer.push("<!--]-->");
										} else {
											$$renderer.push("<!--[!-->");
											$$renderer.push("<!--]-->");
										}
									},
									$$slots: { default: true }
								});
								$$renderer.push("<!--]-->");
							} else {
								$$renderer.push("<!--[!-->");
								$$renderer.push("<!--]-->");
							}
						},
						$$slots: { default: true }
					});
					$$renderer.push("<!--]-->");
				} else {
					$$renderer.push("<!--[!-->");
					$$renderer.push("<!--]-->");
				}
			} else if (pending()?.type === "text") {
				$$renderer.push("<!--[1-->");
				if (Dialog) {
					$$renderer.push("<!--[-->");
					Dialog($$renderer, {
						open: true,
						onOpenChange: cancel,
						children: ($$renderer) => {
							if (Dialog_content) {
								$$renderer.push("<!--[-->");
								Dialog_content($$renderer, {
									class: "room-question",
									showCloseButton: false,
									onOpenAutoFocus: (e) => {
										if (field) {
											e.preventDefault();
											field.select();
										}
									},
									children: ($$renderer) => {
										if (Dialog_header) {
											$$renderer.push("<!--[-->");
											Dialog_header($$renderer, {
												children: ($$renderer) => {
													if (Dialog_title$1) {
														$$renderer.push("<!--[-->");
														Dialog_title$1($$renderer, {
															children: ($$renderer) => {
																$$renderer.push(`<!---->${escape_html(pending().title)}`);
															},
															$$slots: { default: true }
														});
														$$renderer.push("<!--]-->");
													} else {
														$$renderer.push("<!--[!-->");
														$$renderer.push("<!--]-->");
													}
													$$renderer.push(` `);
													if (Dialog_description$1) {
														$$renderer.push("<!--[-->");
														Dialog_description$1($$renderer, {
															children: ($$renderer) => {
																$$renderer.push(`<!---->${escape_html(pending().message)}`);
															},
															$$slots: { default: true }
														});
														$$renderer.push("<!--]-->");
													} else {
														$$renderer.push("<!--[!-->");
														$$renderer.push("<!--]-->");
													}
												},
												$$slots: { default: true }
											});
											$$renderer.push("<!--]-->");
										} else {
											$$renderer.push("<!--[!-->");
											$$renderer.push("<!--]-->");
										}
										$$renderer.push(` <form class="space-y-5">`);
										if (pending().multiline) {
											$$renderer.push("<!--[0-->");
											Textarea($$renderer, {
												class: "field w-full",
												rows: 3,
												"aria-label": pending().title,
												maxlength: pending().limit,
												get value() {
													return value;
												},
												set value($$value) {
													value = $$value;
													$$settled = false;
												}
											});
										} else {
											$$renderer.push("<!--[-1-->");
											Input($$renderer, {
												class: "field w-full",
												type: "text",
												"aria-label": pending().title,
												readonly: pending().readOnly,
												maxlength: pending().limit,
												get ref() {
													return field;
												},
												set ref($$value) {
													field = $$value;
													$$settled = false;
												},
												get value() {
													return value;
												},
												set value($$value) {
													value = $$value;
													$$settled = false;
												}
											});
										}
										$$renderer.push(`<!--]--> `);
										if (Dialog_footer) {
											$$renderer.push("<!--[-->");
											Dialog_footer($$renderer, {
												children: ($$renderer) => {
													if (!pending().readOnly) {
														$$renderer.push("<!--[0-->");
														Button($$renderer, {
															type: "button",
															class: "btn",
															variant: "secondary",
															onclick: () => answer(null),
															children: ($$renderer) => {
																$$renderer.push(`<!---->Cancel`);
															},
															$$slots: { default: true }
														});
													} else $$renderer.push("<!--[-1-->");
													$$renderer.push(`<!--]--> `);
													Button($$renderer, {
														type: "submit",
														class: "action",
														disabled: !value.trim(),
														children: ($$renderer) => {
															$$renderer.push(`<!---->${escape_html(pending().submit)}`);
														},
														$$slots: { default: true }
													});
													$$renderer.push(`<!---->`);
												},
												$$slots: { default: true }
											});
											$$renderer.push("<!--]-->");
										} else {
											$$renderer.push("<!--[!-->");
											$$renderer.push("<!--]-->");
										}
										$$renderer.push(`</form>`);
									},
									$$slots: { default: true }
								});
								$$renderer.push("<!--]-->");
							} else {
								$$renderer.push("<!--[!-->");
								$$renderer.push("<!--]-->");
							}
						},
						$$slots: { default: true }
					});
					$$renderer.push("<!--]-->");
				} else {
					$$renderer.push("<!--[!-->");
					$$renderer.push("<!--]-->");
				}
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
	});
}
// src/routes/+layout.svelte
function _layout($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		var $$store_subs;
		let { children, data } = $$props;
		onNavigate(navigateReview);
		head("12qhfyh", $$renderer, ($$renderer) => {
			$$renderer.push(`<link rel="icon" href="/icon.svg"/> <link rel="manifest" href="/manifest.webmanifest"/> <meta name="theme-color" content="#141414"/>`);
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>${escape_html(titlePrefix)}Review Room</title>`);
			});
		});
		Mode_watcher($$renderer, { defaultMode: "dark" });
		$$renderer.push(`<!----> <span class="sr-only" role="status" aria-live="polite" aria-atomic="true">`);
		if (store_get($$store_subs ??= {}, "$notice", notice)) $$renderer.push(`<!--[0-->${escape_html(store_get($$store_subs ??= {}, "$notice", notice).message)} ${escape_html(store_get($$store_subs ??= {}, "$notice", notice).description || "")} ${escape_html(store_get($$store_subs ??= {}, "$notice", notice).action?.label || "")}`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></span> `);
		IconContext($$renderer, {
			values: {
				weight: "fill",
				size: 16
			},
			children: ($$renderer) => {
				if (Tooltip_provider) {
					$$renderer.push("<!--[-->");
					Tooltip_provider($$renderer, {
						delayDuration: 300,
						children: ($$renderer) => {
							children($$renderer);
							$$renderer.push(`<!----> `);
							if (app.dialog) {
								$$renderer.push("<!--[0-->");
								await_block($$renderer, settingsPanel(), () => {}, ({ default: Settings }) => {
									if (Settings) {
										$$renderer.push("<!--[-->");
										Settings($$renderer, {
											owner: data.role === "owner",
											version: data.version
										});
										$$renderer.push("<!--]-->");
									} else {
										$$renderer.push("<!--[!-->");
										$$renderer.push("<!--]-->");
									}
								});
								$$renderer.push(`<!--]-->`);
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--> `);
							if (data.role === "owner" && app.localRequest) {
								$$renderer.push("<!--[0-->");
								await_block($$renderer, import("../../chunks/LocalMedia.js"), () => {}, ({ default: LocalMedia }) => {
									if (LocalMedia) {
										$$renderer.push("<!--[-->");
										LocalMedia($$renderer, { request: app.localRequest });
										$$renderer.push("<!--]-->");
									} else {
										$$renderer.push("<!--[!-->");
										$$renderer.push("<!--]-->");
									}
								});
								$$renderer.push(`<!--]-->`);
							} else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--> `);
							Prompts($$renderer, {});
							$$renderer.push(`<!---->`);
						},
						$$slots: { default: true }
					});
					$$renderer.push("<!--]-->");
				} else {
					$$renderer.push("<!--[!-->");
					$$renderer.push("<!--]-->");
				}
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!---->`);
		if ($$store_subs) unsubscribe_stores($$store_subs);
	});
}
export { _layout as default };

