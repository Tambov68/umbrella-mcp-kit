# Umbrella MCP Development Kit

> **Professional development toolkit for Umbrella Dota 2 scripting with AI-powered assistance**

[![Version](https://img.shields.io/badge/version-1.1.0-blue.svg)](https://github.com/Tambov68/umbrella-mcp-kit)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Umbrella%20%7C%20Dota%202-orange.svg)](https://umbrella.dev)
[![Language](https://img.shields.io/badge/language-Lua%205.4-purple.svg)](https://www.lua.org)
[![MCP](https://img.shields.io/badge/MCP-enabled-brightgreen.svg)](https://modelcontextprotocol.io)
[![API Docs](https://img.shields.io/badge/API%20docs-92%20pages-blue.svg)](docs/API)
[![Examples](https://img.shields.io/badge/examples-3%20scripts-yellow.svg)](docs/examples)

**Development kit for Umbrella Lua scripting with 92 API reference pages, 8 guides, 3 examples, and an MCP server for AI-assisted development with Claude Code.**

---

## 🚀 Features

- **📚 Bundled API Reference** - 92 checked-in pages, including the current API v2.0 reference and retained kit-specific pages
- **📖 Comprehensive Guides** - 8 guides for localization, menus, styling, game data, qMCP, and Windguild
- **💡 Working Examples** - 3 production-ready script examples (debug tool, auto phase boots, debugging)
- **🤖 AI-Powered Development** - MCP server for Claude Code integration with luatool.exe
- **🛠️ luatool.exe Integration** - Check scripts, get game data, create/migrate scripts
- **⚡ Automated Setup** - Installs the MCP server and optional references, then configures Claude Code
- **🎯 Claude Code Ready** - `.claude/SKILL.md` for instant AI assistance
- **🌐 Bilingual** - Full support for English and Russian

---

## 📦 What's Included

| Component | Description | Count |
|-----------|-------------|-------|
| **API Documentation** | 90 API v2.0 pages plus 2 kit-specific pages | 92 pages |
| **Guides** | Detailed how-to guides | 8 guides |
| **Examples** | Working script examples | 3 scripts |
| **MCP Server** | AI integration tools | 8 tools |
| **luatool.exe** | Umbrella development utility | 133 KB |
| **Total Documentation** | Lines of Markdown documentation | 18,000+ |

---

## 🎯 Why This Kit?

### ✅ Advantages Over Standard Documentation

| Feature | Standard Docs | Umbrella MCP Kit |
|---------|---------------|------------------|
| **API Coverage** | Scattered across forums | ✅ 92 reference pages organized |
| **Code Examples** | Minimal examples | ✅ 3 production-ready scripts |
| **AI Integration** | None | ✅ MCP server + Claude Code |
| **Auto Setup** | Manual configuration | ✅ Automated setup.ps1 |
| **Game Data Access** | Manual lookup | ✅ luatool.exe integration |
| **Syntax Checking** | In-game errors only | ✅ Pre-flight validation |
| **Localization** | Manual qLocalizer setup | ✅ Built-in with examples |
| **Bilingual Support** | English only | ✅ English + Russian |

---

## 🔧 Quick Start

### Prerequisites

- **Umbrella** - Umbrella cheat installed
- **Node.js** - v20+ for MCP server
- **Claude Code** - For AI-powered development (optional)

### Installation

#### Option 1: Automated Setup (Recommended)

```powershell
# Run setup script
.\setup.ps1
```

The script checks Node.js, optionally detects Umbrella, attempts to install the optional Windguild reference files, builds the MCP server, and configures Claude Code when its settings are present. It can also add `luatool.exe` to PATH after confirmation.

#### Option 2: Manual Setup

1. **Extract the kit**
   ```powershell
   # Extract the ZIP downloaded from GitHub
   Expand-Archive .\umbrella-mcp-kit-main.zip -DestinationPath C:\Dev\umbrella-kit
   ```

2. **Build MCP server**
   ```powershell
   cd MCP/server
   npm install
   npm run build
   ```

3. **Configure Claude Code**
   
   Add to your `.claude/settings.json`:
   ```json
   {
     "mcpServers": {
       "umbrella": {
         "command": "node",
         "args": ["C:/Dev/umbrella-kit/MCP/server/dist/index.js"]
       }
     }
   }
   ```

4. **Add luatool.exe to PATH** (optional)
   ```powershell
   # Add to your PATH environment variable
   $env:PATH += ";C:\Dev\umbrella-kit\MCP\runtime"
   ```

---

## 📖 Documentation

### API Documentation

The checked-in [`docs/API/`](docs/API) contains 92 Markdown reference pages:

> **Reference scope:** 90 pages are synchronized from Umbrella API v2.0; the kit-specific `GameCoordinator.md` and `Guide.md` are retained as well. `umbrella_get_api` serves only the checked-in snapshot, which may lag later upstream changes.

- **Core**: Entity, NPC, Hero, Player, Ability, Item, Modifier
- **Rendering**: Render, Renderer, Particle, MiniMap, Panorama
- **Game**: GameRules, Engine, GlobalVars, Input, GridNav
- **UI**: Menu and the individual `CMenu*` widget references
- **Math**: Vector, Vec2, Angle, Color, Vertex
- **Utilities**: Config, Log, Localizer, Humanizer, Chronos
- **Network**: HTTP, Chat, Steam, NetChannel
- **Additional**: game objects, collections, enums, and menu components

📚 [**Browse Full API Documentation →**](docs/API)

### Guides

8 guides in [`docs/guides/`](docs/guides):

1. **localization.md** - qLocalizer integration guide
2. **qlocalization-reference.md** - qLocalizer reference
3. **menu.md** - Menu system best practices
4. **style.md** - UI styling guidelines
5. **game-data.md** - Working with game data
6. **pill.md** - Creating pill UI elements
7. **qmcp-integration.md** - qMCP runtime bridge integration
8. **windguild.md** - Windguild annotations and optional client scan

📖 [**Browse All Guides →**](docs/guides)

### Examples

3 production-ready scripts in [`docs/examples/`](docs/examples):

1. **01-debug-script.lua** - Comprehensive debugging tool with menu
2. **02-example-script.lua** - Auto phase boots, custom radius, particles
3. **03-debugging.lua** - Simple debugging example

💡 [**Browse All Examples →**](docs/examples)

---

## 🤖 MCP Server Tools

The MCP server provides 8 tools for AI-powered development:

### 1. `umbrella_check`
Check Lua script for syntax errors, API usage, and localization issues.

```typescript
umbrella_check({
  file_path: "scripts/my_script.lua",
  with_log: true  // Include errors from debug.log
})
```

### 2. `umbrella_data`
Get game data (abilities, items, units) from Dota 2.

```typescript
umbrella_data({
  type: "ability",
  name: "pudge_meat_hook"
})
```

### 3. `umbrella_new`
Create new script with qLocalizer and menu template.

```typescript
umbrella_new({
  file_path: "scripts/new_script.lua",
  title: "My Script",
  prefix: "MS"
})
```

### 4. `umbrella_migrate`
Migrate old script to use qLocalizer and modern patterns.

```typescript
umbrella_migrate({
  file_path: "scripts/old_script.lua",
  prefix: "OLD"
})
```

### 5. `umbrella_version`
Get luatool.exe version and check for updates.

```typescript
umbrella_version()
```

### 6. `umbrella_get_api`
Get API documentation for a specific module.

```typescript
umbrella_get_api({
  module: "NPC"
})
```

### 7. `umbrella_windguild`
List Windguild annotations or read a module. These are reference declarations, not scripts to run.

```typescript
umbrella_windguild({
  module: "helpers/XHelpers/XNeutralCamps",
  start: 1
})
```

### 8. `umbrella_windguild_status`
Read results from a completed local Windguild scan. Set `UMBRELLA_DEBUG_LOG` before starting the MCP server.

```typescript
umbrella_windguild_status({
  phase: "game"
})
```

---


## Windguild annotations (v1.1)

Use `umbrella_get_api` for the public API. Call `umbrella_windguild({})` to list [150 annotation files](docs/windguild/INDEX.md) or pass `{ "module": "helpers/XHelpers/XNeutralCamps" }`. Check visibility with `umbrella_windguild_status({ "phase": "game" })` after the [optional client scan](docs/guides/windguild.md). Treat annotations as reference data only. Never run or import these stubs.

See the [installation and scan guide](docs/guides/windguild.md) for offline installation and log configuration.

## 🎓 Usage Examples

### With Claude Code

```
You: "Create a script that shows enemy positions within 1200 range"

Claude: [Uses umbrella_new to create script]
        [Uses umbrella_get_api to check NPC and Entity APIs]
        [Writes the script with proper localization]
        [Uses umbrella_check to validate]
```

### With luatool.exe

```powershell
# Check script
luatool.exe check "scripts/my_script.lua"

# Get ability data
luatool.exe data ability pudge_meat_hook

# Create new script
luatool.exe new "scripts/new_script.lua" --title "My Script" --prefix MS

# Migrate old script
luatool.exe migrate "scripts/old_script.lua" --prefix OLD
```

---

## 🔗 Integration with qMCP

This kit **complements** [qMCP](https://github.com/qfun/qMCP) (Lua↔MCP runtime bridge):

| Tool | Purpose | Usage |
|------|---------|-------|
| **qMCP** | Runtime bridge for AI inside game | Lua scripts communicate with AI during gameplay |
| **Umbrella MCP Kit** | Development tools for AI outside game | Claude Code helps write/debug scripts before deployment |

**Use together**: Write scripts with Umbrella MCP Kit in Claude Code, then deploy with qMCP runtime bridge for in-game AI assistance!

---

## 📁 Project Structure

```
umbrella-mcp-kit/
├── docs/
│   ├── API/              # 92 Markdown reference pages
│   │   ├── NPC.md
│   │   ├── Entity.md
│   │   ├── Render.md
│   │   └── ... (89 more)
│   ├── guides/           # 8 guides
│   │   ├── localization.md
│   │   ├── qlocalization-reference.md
│   │   ├── menu.md
│   │   ├── style.md
│   │   ├── game-data.md
│   │   ├── pill.md
│   │   ├── qmcp-integration.md
│   │   └── windguild.md
│   ├── examples/         # 3 working script examples
│   │   ├── 01-debug-script.lua
│   │   ├── 02-example-script.lua
│   │   └── 03-debugging.lua
│   ├── windguild/        # Index and checksums; annotation files are installed separately
│   │   ├── INDEX.md
│   │   └── sha256.json
│   └── README.md         # Documentation overview
├── MCP/
│   ├── server/           # MCP server for Claude Code
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── process-runner.ts
│   │   │   └── windguild.ts
│   │   ├── test/
│   │   │   ├── reference.test.mjs
│   │   │   └── process-runner.test.mjs
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── runtime/
│       └── luatool.exe   # Umbrella development utility (133 KB)
├── .claude/
│   └── SKILL.md          # Claude Code skill integration
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   └── pull_request_template.md
├── setup.ps1             # Automated installation script
├── install-windguild.ps1 # Optional pinned annotation installer
├── diagnostics/
│   └── WindguildCheck.lua
├── README.md             # This file
├── LICENSE               # MIT License
├── CONTRIBUTING.md       # Contribution guidelines
└── .gitignore            # Git exclusions
```

---

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

### How to Contribute

1. **Fork** this repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Umbrella Team** - For the amazing cheat platform
- **qfun** - For qLocalizer library
- **nie & co** - For qMCP runtime bridge
- **flatixxx** - For documentation structure inspiration
- **Community** - For feedback and contributions

---

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/Tambov68/umbrella-mcp-kit/issues)
- **Discussions**: [GitHub Discussions](https://github.com/Tambov68/umbrella-mcp-kit/discussions)
- **Discord**: [Umbrella Discord Server](https://umbrella.dev/discord)

---

## 🌟 Star History

If this kit helped you, please consider giving it a ⭐ on GitHub!

---

<div align="center">

**Made with ❤️ for the Umbrella scripting community**

[Documentation](docs/) • [Examples](docs/examples/) • [API Reference](docs/API/) • [MCP Server](MCP/server/)

</div>
