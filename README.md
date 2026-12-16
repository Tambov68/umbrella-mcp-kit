# Umbrella MCP Development Kit

> **Professional development toolkit for Umbrella Dota 2 scripting with AI-powered assistance**

[![Version](https://img.shields.io/badge/version-1.1.0-blue.svg)](https://github.com/Tambov68/umbrella-mcp-kit)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Umbrella%20%7C%20Dota%202-orange.svg)](https://umbrella.dev)
[![Language](https://img.shields.io/badge/language-Lua%205.4-purple.svg)](https://www.lua.org)
[![MCP](https://img.shields.io/badge/MCP-enabled-brightgreen.svg)](https://modelcontextprotocol.io)
[![API Docs](https://img.shields.io/badge/API%20docs-72%20modules-blue.svg)](docs/API)
[![Examples](https://img.shields.io/badge/examples-3%20scripts-yellow.svg)](docs/examples)

**Complete development kit for Umbrella Lua scripting with 72 API modules, 5 comprehensive guides, 3 working examples, and MCP server integration for AI-powered development with Claude Code.**

---

## 🚀 Features

- **📚 Complete API Documentation** - 72 modules covering all Umbrella APIs (NPC, Entity, Render, Menu, Abilities, Items, etc.)
- **📖 Comprehensive Guides** - 5 detailed guides (localization, menu, styling, game data, pills)
- **💡 Working Examples** - 3 production-ready script examples (debug tool, auto phase boots, debugging)
- **🤖 AI-Powered Development** - MCP server for Claude Code integration with luatool.exe
- **🛠️ luatool.exe Integration** - Check scripts, get game data, create/migrate scripts
- **⚡ One-Click Setup** - Automated installation script (setup.ps1)
- **🎯 Claude Code Ready** - `.claude/SKILL.md` for instant AI assistance
- **🌐 Bilingual** - Full support for English and Russian

---

## 📦 What's Included

| Component | Description | Count |
|-----------|-------------|-------|
| **API Documentation** | Complete Umbrella API reference | 72 modules |
| **Guides** | Detailed how-to guides | 5 guides |
| **Examples** | Working script examples | 3 scripts |
| **MCP Server** | AI integration tools | 8 tools |
| **luatool.exe** | Umbrella development utility | 133 KB |
| **Total Documentation** | Lines of documentation | 10,000+ |

---

## 🎯 Why This Kit?

### ✅ Advantages Over Standard Documentation

| Feature | Standard Docs | Umbrella MCP Kit |
|---------|---------------|------------------|
| **API Coverage** | Scattered across forums | ✅ 72 modules organized |
| **Code Examples** | Minimal examples | ✅ 3 production-ready scripts |
| **AI Integration** | None | ✅ MCP server + Claude Code |
| **Auto Setup** | Manual configuration | ✅ One-click setup.ps1 |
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

The script will:
1. ✅ Check for Umbrella installation
2. ✅ Verify Node.js installation
3. ✅ Build MCP server
4. ✅ Configure Claude Code
5. ✅ Copy luatool.exe to PATH

#### Option 2: Manual Setup

1. **Extract the kit**
   ```powershell
   # Extract to your preferred location
   Expand-Archive Umbrella-MCP-DevKit-v1.0.zip -DestinationPath C:\Dev\umbrella-kit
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

All 72 API modules are documented in [`docs/API/`](docs/API):

- **Core**: Entity, NPC, Hero, Player, Ability, Item, Modifier
- **Rendering**: Render, Renderer, Particle, MiniMap, Panorama
- **Game**: GameRules, Engine, GlobalVars, Input, GridNav
- **UI**: Menu (30KB documentation with all widgets)
- **Math**: Vector, Vec2, Angle, Color, Vertex
- **Utilities**: Config, Log, Localizer, Humanizer, Chronos
- **Network**: HTTP, Chat, Steam, NetChannel
- **And 50+ more modules**

📚 [**Browse Full API Documentation →**](docs/API)

### Guides

5 comprehensive guides in [`docs/guides/`](docs/guides):

1. **localization.md** - qLocalizer integration guide
2. **menu.md** - Menu system best practices
3. **style.md** - UI styling guidelines
4. **game-data.md** - Working with game data
5. **pill.md** - Creating pill UI elements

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
│   ├── API/              # 72 API documentation files
│   │   ├── NPC.md
│   │   ├── Entity.md
│   │   ├── Render.md
│   │   └── ... (69 more)
│   ├── guides/           # 5 comprehensive guides
│   │   ├── localization.md
│   │   ├── menu.md
│   │   ├── style.md
│   │   ├── game-data.md
│   │   └── pill.md
│   ├── examples/         # 3 working script examples
│   │   ├── 01-debug-script.lua
│   │   ├── 02-example-script.lua
│   │   └── 03-debugging.lua
│   └── README.md         # Documentation overview
├── MCP/
│   ├── server/           # MCP server for Claude Code
│   │   ├── src/
│   │   │   └── index.ts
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
