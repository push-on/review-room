# Review Room agent quick reference

## Choose the correct library

Local Review Room is the default. Run `node bin/reviewroom.js mcp` against the same data root as the working server. Use `--data <absolute directory>` when the server has a custom root. The local server and MCP share the library, even while the browser is closed. The default browser address is http://127.0.0.1:8765. Test with a disposable root, never a working library.

Online is a separate private service. Use the authenticated `review-room-online` adapter only for an explicit online request. Local paths, comments, media and favourites never sync between services. Never upload credentials or unrequested material.

## Verify the connection

Start a fresh stdio connection and send one JSON object per line. Wait for each response before sending dependent calls. Check `isError` in tool results and JSON-RPC `error` at the top level.

```jsonl
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"review-check","version":"1"}}}
{"jsonrpc":"2.0","method":"notifications/initialized"}
{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}
{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"list_projects","arguments":{"structured":true}}}
```

Compare the local MCP server version from initialize to the working server's `GET /api/info`. If a long-running agent cached an older catalog, reconnect or use the same adapter over stdio. The Online Python adapter has an independent version and exposes `list_online` instead of `list_projects`.

## Local projects, folders and comparisons

For favourites start with `list_favorites` and `kind: "image"`. For other work read `list_projects` with `structured: true`. Supply an exact `project` ID to limit the response. Inspect `parent`, `folders`, the project `rev`, and each asset's `folder` and `versions`. An empty parent means root. A project has independent assets and feedback. A folder groups assets inside one project. IDs remain stable across moves. Use IDs to distinguish similar titles.

Each line below is an example argument object for **manage_library**. Substitute the returned IDs. Do only what the user requested.

```jsonl
{"action":"create_project","title":"Campaign"}
{"action":"create_project","parent":"campaign","title":"Winter"}
{"action":"rename_project","project":"winter","title":"Winter campaign"}
{"action":"move_project","project":"winter","parent":""}
{"action":"create_folder","project":"winter","title":"Print"}
{"action":"create_folder","project":"winter","title":"Finals","parent":"<print-folder-id>"}
{"action":"move_asset","project":"winter","asset":"hero","parent":"<finals-folder-id>"}
{"action":"rename_folder","project":"winter","folder":"<finals-folder-id>","title":"Approved"}
{"action":"move_folder","project":"winter","folder":"<finals-folder-id>","parent":""}
{"action":"remove_folder","project":"winter","folder":"<empty-folder-id>"}
```

- For a new asset, pass `folder` on `add_image`, `add_image_pair`, `add_video` or `add_audio`. Use stable absolute paths and the project's storage policy. For a revision pass the same project and asset IDs and omit folder. Verify the result before sharing a version URL.
- To compare, call `compare_versions` with `{"project":"winter","asset":"hero","left":2,"right":1}`. Join the returned path to the working server origin. Keep the review open on the intended version. Use `add_reference` for a persistent reference. A browser file dropped on the canvas exists only in that tab.
- Use `list_comments` with `structured: true`. Check each thread and pin. Use `get_frame` for visual feedback, review audio at the specified time and verify changes before resolving.
- For requested offline transcription, check `get_transcript` first and explicitly pass `provider: "local"` and `consent: true` on `generate_transcript`. Do not substitute a paid or cloud model.

## Local thumbnails and originals

A cover changes the grid thumbnail only. The latest version still opens by default. Use the active version in the picker to set the cover or clear it. Removing a pinned version clears the choice. A restore keeps the current choice.

Use `manage_library` with the current project revision to guard against concurrent edits. Read the new revision after each change.

```jsonl
{"action":"set_cover","project":"winter","asset":"hero","version":7,"rev":40}
{"action":"clear_cover","project":"winter","asset":"hero","rev":41}
```

Pass `summary` on the existing upload tools. The version picker displays it and searches it. Structured `list_projects` returns each version's `summary` and the asset's explicit `cover` number, or null for latest. For original paths use this local MCP request only when needed.

```json
{"project":"winter","structured":true,"include_paths":true}
```

The optional fields are `file` and, for a pair, `reference_file`. If the original or its paired reference cannot be verified, the version reports `unavailable: true`. Keep these paths local. They are absent by default.

## Remove only requested reviews

For a single rejected version, read the asset with `list_projects` and `structured: true`. Call `manage_library` with `action: "trash_version"`, `project`, `asset`, numeric `version` and current project `rev`. Keep the returned `trash_id` for restore. Refresh the revision before each request. This preserves version numbers and moves only the selected version and its feedback. Individual versions are restore-only. Protected versions, attached references, pending recovery copies and the last version cannot be moved this way. Never broaden a version request to an asset.

For multiple versions use explicit targets in one project. Preview first. In the version picker, Select rejected uses the visible rows. Changing a filter clears the selection. Hide rejected only filters the list.

```jsonl
{"action":"trash_versions","project":"winter","rev":42,"items":[{"asset":"hero","version":2},{"asset":"detail","version":5}],"dry_run":true}
{"action":"trash_versions","project":"winter","rev":42,"items":[{"asset":"hero","version":2},{"asset":"detail","version":5}]}
{"action":"restore","trash_id":"REPLACE_WITH_ONE_RETURNED_ID"}
```

Check `ok`, `targets` (comment IDs and reply counts), `blockers` and `rev` before committing the same items. A stale revision or blocked target prevents the entire batch. Refresh and review the selection again. Success returns one new project revision and `removed` entries with asset, version and independent `trash_id`. A recovery-required error identifies unfinished journals and whether the project commit succeeded. Let startup recovery finish before a new transfer, then check the current project and Trash. Never purge individual versions.

Read the current project `rev` first. Use `manage_library` with action `trash_asset`, `project`, `asset` and `rev` for one asset including all versions and replies. For an entire project use `trash_project`, `project` and `rev`. Subprojects stay separate. If the revision changed, re-read and check the target. Never turn a failed asset request into a project request.

Use `list_trash` and `restore` with the exact `trash_id`. Permanent purge needs explicit permission for that entry, action `purge`, its `trash_id` and `confirm: "permanently-delete"`. Automatic cleanup never purges manually trashed assets. Originals remain outside Review Room. Never purge a source file or clear the library during an upgrade.

## Online operations

Use `list_online` to find the project, then pass its ID to inspect assets. `upload_review` creates an online review or appends a version with `asset`. For a specifically authorized same-URL video replacement use `replace_review` with `project`, `asset`, `expected_version`, `expected_file` and an absolute `file`. Get the expected fields from the last online version. Stop on a stale check. Verify the deep link, version count and flagged timing feedback.

The online adapter uses `manage_review` for review changes. Read its current schema with `tools/list`. Use `get_review` before edits, prefer recoverable Trash and verify each operation. Never infer authorization to replace or permanently delete a review from a request to upload a revision.

The complete local tool reference and feedback workflow are in [AGENTS.md](../AGENTS.md).
