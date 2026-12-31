# Windguild reference and optional client check

The checked-in API snapshot contains 92 pages: 90 from [Umbrella API v2.0](https://uczone.gitbook.io/api-v2.0) and the kit-specific `GameCoordinator.md` and `Guide.md`. The separate [Windguild index](../windguild/INDEX.md) lists 150 annotations from [PirucaxD/Umbrella-API at b768e79](https://github.com/PirucaxD/Umbrella-API/tree/b768e793e7038574dce91313f58283147c3fa3c8), whose files are verified against the checked-in SHA-256 manifest. They describe observed interfaces and may include inferred names. Keep these third-party annotations out of the client scripts directory.

## Installation

Run `./setup.ps1` on Windows or use `./install-windguild.ps1` from the kit root to install just the references. Offline users can pass `-ArchivePath` with a ZIP of the pinned revision. The installer checks all 150 SHA-256 values before extraction and leaves modified files untouched. If the optional download fails, the public API remains available.

From `MCP/server`, run `npm install` and `npm test` to build and check the API reference and Windguild index. To test all 150 annotation files as well, run `install-windguild.ps1` from the kit root first. Restart the MCP server after updating.

## Lookup

- `umbrella_get_api({ "module": "Camp" })` reads the public API.
- `umbrella_windguild({})` lists the reference files.
- `umbrella_windguild({ "module": "helpers/XHelpers/XNeutralCamps", "start": 1 })` reads up to 150 lines. Use the returned next line to continue.

## Optional visibility check

1. Copy only `diagnostics/WindguildCheck.lua` to the Umbrella scripts folder. Reload scripts, then enter a hero demo.
2. Set `UMBRELLA_DEBUG_LOG` in the MCP server environment to the absolute path of your Umbrella debug.log and restart the server. Keep local paths out of shared configuration.
3. Call `umbrella_windguild_status({ "phase": "loaded" })` and repeat with `"game"`. The default is `"latest"`. The server reads the last 4 MiB and returns only matching scan rows. An older complete report may remain if a later script fails before logging begins.
4. Remove the diagnostic script after testing if you no longer want a scan at each reload.

Each row contains a file, lookup name, observed type, visible function count over total declarations, and lookup error count. Variables counts visible names. A type definition may have no global object. Missing names can depend on client version, game state and loaded modules. The check reads fields without invoking the listed methods. It cannot confirm argument types or behavior.
