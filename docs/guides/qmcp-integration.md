# qMCP Integration Guide

> **How to use qMCP runtime bridge with Umbrella MCP Development Kit for complete AI-powered workflow**

This guide explains how **qMCP runtime bridge** and **Umbrella MCP Development Kit** work together to provide end-to-end AI-assisted Dota 2 scripting.

---

## 🎯 Understanding the Difference

### Umbrella MCP Development Kit (This Kit)

**Purpose:** Development tools for writing scripts **outside the game**

**Features:**
- 72 API documentation modules
- luatool.exe integration (check, data, new, migrate)
- 3 working script examples
- MCP server for Claude Code
- Guides and references

**Use when:**
- Writing new scripts
- Learning Umbrella API
- Checking syntax and errors
- Getting game data (abilities, items, units)
- Asking AI for code help in Claude Code

**Architecture:**
```
Claude Code → MCP Server (Node.js) → luatool.exe → Scripts
```

---

### qMCP Runtime Bridge

**Purpose:** AI communication **inside the game** during gameplay

**Features:**
- Lua ↔ MCP bridge in-game
- Real-time tool registration
- Live logging from scripts
- HTTP-based communication
- Python MCP server

**Use when:**
- Testing scripts in-game
- Debugging live behavior
- Getting AI assistance during gameplay
- Registering custom tools from Lua
- Real-time logging and monitoring

**Architecture:**
```
Game (Lua scripts) → HTTP (localhost:4000) → Python Server → MCP → AI
```

---

## 🔄 Complete Workflow

### Phase 1: Development (Umbrella MCP Kit)

```
1. Ask Claude Code to create script
   ↓
2. Claude uses umbrella_new to generate template
   ↓
3. Claude uses umbrella_get_api to check API
   ↓
4. Claude writes script with proper structure
   ↓
5. Claude uses umbrella_check to validate
   ↓
6. Script is ready for deployment
```

### Phase 2: Runtime (qMCP Bridge)

```
1. Copy script to %cheat_dir%/scripts
   ↓
2. Start qMCP server (start.bat)
   ↓
3. Load game and reload scripts
   ↓
4. Scripts register tools via ai_bridge
   ↓
5. AI can call tools and receive logs
   ↓
6. Test, debug, and iterate in real-time
```

### Combined Power

**Development:**
- Write with Umbrella MCP Kit + Claude Code
- Get API documentation instantly
- Validate before testing
- Learn from examples

**Runtime:**
- Deploy to game
- Test with qMCP bridge
- Get AI help during gameplay
- Fix issues and iterate

---

## 📦 Installation

### Prerequisites

- **Umbrella** - Umbrella cheat installed
- **Node.js** - v20+ (for Umbrella MCP Kit)
- **Python** - 3.8+ (for qMCP server)
- **Claude Code** - For AI-powered development

### Step 1: Install Umbrella MCP Kit

```powershell
# Extract kit
Expand-Archive Umbrella-MCP-DevKit-v1.0.zip -DestinationPath C:\Dev\umbrella-kit

# Run automated setup
cd C:\Dev\umbrella-kit
.\setup.ps1
```

This sets up:
- MCP server for Claude Code
- luatool.exe in PATH
- API documentation locally

### Step 2: Install qMCP Runtime Bridge

**Files included in this kit:**
- `MCP/runtime/qmcp/!_qMCP_dota2.lua`
- `MCP/runtime/qmcp/!_qMCP_deadlock.lua`

**Installation:**

```powershell
# 1. Copy Lua bridge to Umbrella scripts folder
Copy-Item "C:\Dev\umbrella-kit\MCP\runtime\qmcp\!_qMCP_dota2.lua" -Destination "$env:USERPROFILE\Umbrella\scripts\"

# 2. Extract qMCP server (if you have the full qMCP.zip)
# Or use Python server included in qMCP package

# 3. Install Python dependencies
cd path\to\qmcp\server
pip install -r requirements.txt

# 4. Start qMCP server
.\start.bat
```

**Expected output:**
```
qMCP server starting on http://127.0.0.1:4000
Waiting for Lua bridge connection...
```

### Step 3: Configure Claude Code

Add both MCP servers to `.claude/settings.json`:

```json
{
  "mcpServers": {
    "umbrella-dev": {
      "command": "node",
      "args": ["C:/Dev/umbrella-kit/MCP/server/dist/index.js"]
    },
    "umbrella-runtime": {
      "command": "python",
      "args": ["C:/path/to/qmcp/server/main.py"],
      "env": {
        "PYTHONUNBUFFERED": "1"
      }
    }
  }
}
```

---

## 🚀 Usage Examples

### Example 1: Write Script with Dev Kit

**In Claude Code:**

```
You: "Create a script that shows enemy HP bars with percentage"

Claude: [Uses umbrella_new to create script]
        [Uses umbrella_get_api for Render and NPC modules]
        [Writes script with qLocalizer]
        [Uses umbrella_check to validate]
        
        Script created: enemy_hp_bars.lua
        Ready to deploy!
```

### Example 2: Test with qMCP Runtime

**Copy script to game:**

```powershell
Copy-Item "enemy_hp_bars.lua" -Destination "$env:USERPROFILE\Umbrella\scripts\"
```

**In game:**
1. Press reload scripts bind
2. Script loads and registers with qMCP
3. Opens menu automatically

**In Claude Code (connected to qMCP runtime):**

```
You: "Show me what the script logged"

Claude: [Uses consume_logs tool]
        
        Script logs:
        [info] enemy_hp_bars loaded
        [info] Found 10 heroes
        [info] HP bars rendering at 60 FPS
```

### Example 3: Debug in Real-Time

**Script with qMCP logging:**

```lua
local script = {}

function script.OnScriptsLoaded()
    ai_bridge.mcp_log("info", "Script loaded", {
        version = "1.0.0"
    })
end

function script.OnUpdate()
    local hero = Heroes.GetLocal()
    if not hero then return end
    
    local enemies = {}
    for _, enemy in pairs(Heroes.GetAll()) do
        if enemy and Entity.IsAlive(enemy) and not Entity.IsSameTeam(hero, enemy) then
            local distance = (Entity.GetAbsOrigin(hero) - Entity.GetAbsOrigin(enemy)):Length2D()
            if distance < 1200 then
                table.insert(enemies, {
                    name = NPC.GetUnitName(enemy),
                    hp = NPC.GetHealth(enemy),
                    distance = math.floor(distance)
                })
            end
        end
    end
    
    if #enemies > 0 then
        ai_bridge.mcp_log("debug", "Enemies nearby", {
            count = #enemies,
            enemies = enemies
        })
    end
end

return script
```

**In Claude Code:**

```
You: "Any enemies nearby?"

Claude: [Uses consume_logs]
        
        Yes! 2 enemies within 1200 range:
        - npc_dota_hero_pudge (HP: 850, distance: 980)
        - npc_dota_hero_invoker (HP: 620, distance: 1150)
```

---

## 🛠️ Advanced Integration

### Custom Tools from Lua

You can register custom tools that AI can call:

```lua
-- In your script
function script.OnScriptsLoaded()
    -- Register tool for AI to call
    ai_bridge.tool(
        "get_hero_items",
        "Returns list of items in hero's inventory",
        {
            hero_name = {
                type = "string",
                description = "Hero unit name (e.g., npc_dota_hero_pudge)"
            }
        },
        function(args)
            local heroes = Heroes.GetAll()
            for _, hero in pairs(heroes) do
                if NPC.GetUnitName(hero) == args.hero_name then
                    local items = {}
                    for i = 0, 20 do
                        local item = NPC.GetItemByIndex(hero, i)
                        if item then
                            table.insert(items, Ability.GetName(item))
                        end
                    end
                    return { items = items }
                end
            end
            return { error = "Hero not found" }
        end
    )
end

return script
```

**AI can now call this tool:**

```
You: "What items does Pudge have?"

Claude: [Calls get_hero_items tool]
        
        Pudge's items:
        - item_blink
        - item_phase_boots
        - item_heart
        - item_blade_mail
```

### Workflow Integration

**Step 1: Create with Dev Kit**

```
Claude Code (Umbrella MCP Kit):
- umbrella_new: Create script template
- umbrella_get_api: Check API signatures
- Write script code
- umbrella_check: Validate syntax
```

**Step 2: Deploy and Test**

```
Manual:
- Copy script to %cheat_dir%/scripts
- Reload in game
```

**Step 3: Debug with Runtime**

```
Claude Code (qMCP Runtime):
- consume_logs: Get script logs
- Call custom tools
- Fix issues
- Reload and test again
```

**Step 4: Iterate**

```
Claude Code (Umbrella MCP Kit):
- Edit script based on logs
- umbrella_check: Validate changes
- Repeat deployment
```

---

## 📊 Comparison Table

| Feature | Umbrella MCP Kit | qMCP Runtime |
|---------|-----------------|-------------|
| **Environment** | Outside game (Claude Code) | Inside game (live) |
| **Purpose** | Development & documentation | Testing & debugging |
| **Language** | Node.js/TypeScript | Python |
| **API Access** | Static documentation | Live game state |
| **Tools** | umbrella_check, umbrella_data, etc. | consume_logs, reload_scripts, custom tools |
| **Speed** | Instant (local files) | Network latency (~100ms) |
| **Requires Game** | No | Yes |
| **Use During** | Coding | Playing/Testing |

---

## 🎓 Best Practices

### 1. Develop Offline, Test Online

```
✅ Good workflow:
1. Write script in Claude Code (Umbrella MCP Kit)
2. Validate with umbrella_check
3. Deploy to game
4. Test with qMCP runtime
5. Fix issues back in Claude Code
6. Repeat

❌ Bad workflow:
1. Write code directly in qMCP runtime
2. No validation before testing
3. Debug syntax errors in-game
```

### 2. Use Both MCP Servers

```json
{
  "mcpServers": {
    "umbrella-dev": { /* Dev kit */ },
    "umbrella-runtime": { /* qMCP */ }
  }
}
```

Switch context in Claude Code:
- **Writing code?** Ask questions about API, examples, syntax
- **Testing in game?** Ask about logs, behavior, state

### 3. Logging Strategy

**Development (print/Log.Write):**
```lua
-- Use during development with Dev Kit
print("Debug: HP = " .. hp)
Log.Write("[Script] Loading...")
```

**Runtime (qMCP only):**
```lua
-- Use ONLY in qMCP runtime bridge
ai_bridge.mcp_log("info", "HP updated", { hp = hp })
```

**Never mix in production scripts** - qMCP requires exclusive ai_bridge.mcp_log usage.

### 4. Tool Registration

Register tools in `OnScriptsLoaded`, not at top level:

```lua
-- ✅ Good
function script.OnScriptsLoaded()
    ai_bridge.tool("my_tool", ...)
end

-- ❌ Bad (may fail)
ai_bridge.tool("my_tool", ...)  -- Top level, before bridge loads
```

---

## 🚨 Troubleshooting

### "lua not connected" error

**Cause:** Game closed or scripts unloaded

**Fix:**
1. Check game is running
2. Check qMCP server is running
3. Verify `!_qMCP_dota2.lua` in scripts folder
4. Reload scripts in game

### MCP tools not appearing

**Cause:** Wrong MCP server active

**Fix:**
- Use `umbrella-dev` server for development tools
- Use `umbrella-runtime` server for game tools
- Check `.claude/settings.json` configuration

### Scripts not reloading

**Cause:** Syntax error or qMCP bridge issue

**Fix:**
1. Use `umbrella_check` to validate syntax
2. Check debug.log: `%cheat_dir%/debug.log`
3. Restart qMCP server
4. Reload scripts in game

### Logs not appearing

**Cause:** Wrong logging method or bridge not connected

**Fix:**
1. Use `ai_bridge.mcp_log()` ONLY (not print/Log.Write)
2. Log in `OnScriptsLoaded` or later callbacks
3. Check qMCP server console for errors

---

## 📞 Support

**Umbrella MCP Development Kit:**
- GitHub Issues: [your-repo]/issues
- Documentation: `docs/`

**qMCP Runtime Bridge:**
- Authors: qfun, nie, oO
- Discord: Umbrella Discord Server

---

## 🌟 Summary

**Umbrella MCP Kit** = 📝 Write and validate scripts  
**qMCP Runtime** = 🎮 Test and debug in-game  
**Together** = 🚀 Complete AI-powered development workflow

Use both for maximum productivity:
1. **Write** with Dev Kit documentation and tools
2. **Validate** with luatool.exe before testing
3. **Deploy** to game scripts folder
4. **Test** with qMCP runtime bridge
5. **Debug** using real-time logs and tools
6. **Iterate** back to Dev Kit for fixes

---

**Combined, these tools provide the most comprehensive AI-assisted Dota 2 scripting experience available.**
