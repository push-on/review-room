# Review Room Online MCP

Use this private service only for an explicit online request. The local working library remains the default. Do not move media or feedback between libraries automatically. Only send requested exports. Keep credentials in Windows Credential Manager and out of command arguments, logs, source and responses.

## Connect and verify

Start `python "$HOME/.codex/tools/review-room-online/mcp_upload.py"` over stdio. The Online adapter has its own version. The 1.3.0 catalog has four tools and 37 actions under `manage_review`. Inspect `tools/list` on a fresh connection when the schema changes. Send one JSON object per line. Check top-level `error` and `result.isError`. The tool's JSON is in `result.content[0].text`.

```jsonl
{"jsonrpc":"2.0","method":"initialize","id":1,"params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"review-client","version":"1"}}}
{"jsonrpc":"2.0","method":"notifications/initialized"}
{"jsonrpc":"2.0","method":"tools/list","id":2,"params":{}}
{"jsonrpc":"2.0","method":"tools/call","id":3,"params":{"name":"list_online","arguments":{}}}
```

## Prepare and verify a review

1. Call `list_online` without arguments to see projects, then with the exact project ID to see asset IDs, folders and versions. Use `manage_review` with `get_review` to read the full project, revision, folder IDs, reference IDs, comments and Trash entries.
2. `upload_review` accepts `project` and an absolute Windows `file`. For a new review, optionally specify the existing `folder` ID or a matching second image as `reference`. For a revision, supply the existing `asset` ID and omit `folder`. Video uploads create a lightweight WebM. Keep the original in place.
3. Use `replace_review` only for an explicit same-link video replacement. Read the current last version immediately before sending `project`, `asset`, `expected_version` (the number), `expected_file` (the stored file key), and `file` (the absolute new cut path). A stale check means stop, inspect the latest state and report the conflict. Never silently append or retry. Verify the URL, file, unchanged version count, preserved discussion and timing flags.
4. Verify the result with `list_online`. Give the direct URL for the exact uploaded version. Never publish a private review.

## Manage the selected project

Each line is an example argument object for `manage_review`. Replace sample IDs with returned IDs. A subproject has independent feedback. A folder groups assets inside a project. A blank parent means root.

```jsonl
{"action":"get_review","project":"PROJECT"}
{"action":"create_project","data":{"title":"Winter","parent":"PROJECT"}}
{"action":"move_project","project":"CHILD","data":{"parent":""}}
{"action":"create_folder","project":"PROJECT","data":{"title":"Cuts","parent":""}}
{"action":"rename_folder","project":"PROJECT","data":{"folder":"FOLDER","title":"Approved"}}
{"action":"move_folder","project":"PROJECT","data":{"folder":"FOLDER","parent":"DESTINATION"}}
{"action":"move_asset","project":"PROJECT","asset":"ASSET","data":{"parent":"FOLDER"}}
{"action":"remove_folder","project":"PROJECT","data":{"folder":"EMPTY_FOLDER"}}
{"action":"compare_versions","project":"PROJECT","asset":"ASSET","data":{"left":2,"right":1}}
{"action":"list_comments","project":"PROJECT","asset":"ASSET"}
{"action":"get_transcript","project":"PROJECT","asset":"ASSET","data":{"v":2}}
```

Read replies, pins, marks and time ranges before acting. Resolve only verified fixes. Use the live schema for replies, status, cuts, references, transcripts, favourites, protection and storage.

## Recoverable deletion

Delete only the item the user explicitly requested. Prefer Trash. Read `rev` from `get_review` before `delete_review`. Supply the asset and `data: {"rev":N}` for all its versions. Add `v` only for an explicitly requested single version. Use the returned `trash_id` and latest project revision with `restore_review`. For a whole project read the revision from `storage`, then use `delete_project` and `restore_project`. Subprojects remain independent.

`purge_review` and `purge_project` require separate, explicit permission for that specific item and `confirm: "permanently-delete"` in data. Never bypass protection, widen scope, or delete an original file. Re-read after an error before considering another write. A failed or ambiguous upload can already have a registered version.

## Testing

Run `python -B test_online.py` from the repository's `online/mcp` folder with the disposable loopback Worker described in the Online README. The test replaces credential lookup and transport only inside its own process. Never use production as a test destination.
