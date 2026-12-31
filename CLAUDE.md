# CLAUDE.md - AI Assistant Guide for Umbrella Development

> **Complete instructions for AI assistants working with Umbrella Dota 2 Lua scripting**

This document provides comprehensive guidance for AI assistants (Claude, ChatGPT, etc.) to effectively help developers with Umbrella scripting.

---

## 🎯 Overview

**Umbrella** is a premium Dota 2 cheat platform that executes **Lua 5.4** scripts. Scripts are placed in `%cheat_dir%/scripts` folder and return a table of callback functions.

**Key Tools:**
- **luatool.exe** - Development utility (check, data, new, migrate, version)
- **qLocalizer** - Localization library (en + ru required)
- **MCP Server** - AI integration for Claude Code (8 tools)

**Documentation:**
- **92 API reference pages** in `docs/API/`
- **8 guides** in `docs/guides/`
- **3 examples** in `docs/examples/`

---

## 📚 Core Concepts

### 1. Script Structure

Every Umbrella script returns a table of callbacks:

```lua
local script = {}

function script.OnUpdate()
    -- Game logic (runs only in match)
end

function script.OnDraw()
    -- Rendering (runs only in match)
end

return script
```

**Available Callbacks:**
- `OnUpdate` - Game logic, runs every frame in match
- `OnDraw` - Rendering, runs every frame in match
- `OnUpdateEx` - Logic that works everywhere (menu + match)
- `OnFrame` - Rendering that works everywhere
- `OnModifierCreate/Destroy` - Buff/debuff events
- `OnParticleCreate/Update/Destroy` - Particle effects
- `OnProjectile/OnLinearProjectileCreate` - Projectile tracking
- And 15+ more (see `docs/API/Callbacks.md`)

### 2. Localization (REQUIRED)

**Every script MUST use qLocalizer** with English and Russian translations:

```lua
local localization = qLocalization.new({
    en = {
        menu = {
            title = "My Script",
            enabled = "Enable Script",
        },
    },
    ru = {
        menu = {
            title = "Мой Скрипт",
            enabled = "Включить скрипт",
        },
    },
})

local Menu = localization.WrapLibrary(Menu)
```

**Rules:**
- Always provide both `en` and `ru` translations
- Use keys instead of text: `group:Switch("menu.enabled", false)`
- No dots in menu item names (use `_` instead)
- Keys with dots are split into nested tables: `menu.title` = `{menu = {title = "..."}}`

### 3. Menu System

Create menu using wrapped Menu library:

```lua
local tab = Menu.Create("General", "Main", "My Script", "Category")
tab:Icon("\u{f6b6}")  -- FontAwesome icon

local group = tab:Create("Main")
local switch = group:Switch("menu.enabled", false, "\u{f00c}")
local slider = group:Slider("menu.radius", 0, 1000, 500)
local color = group:ColorPicker("menu.color", Color(255, 0, 0))
```

**Menu Best Practices:**
- Two-column layout with groups
- FontAwesome icons for all items (`\u{f...}`)
- Tooltips in 1-2 lines
- Secondary settings in Gear widget
- Dependent items disabled with `:Disabled(condition)`

See `docs/guides/menu.md` for complete reference.

### 4. API Usage

**All game functions** are called through modules:

```lua
-- ✅ Correct
local hp = NPC.GetHealth(hero)
local pos = Entity.GetAbsOrigin(unit)
Ability.CastPosition(ability, target_pos)

-- ❌ Wrong (not supported)
local hp = hero:GetHealth()
```

**Common Patterns:**

```lua
-- Get local hero
local hero = Heroes.GetLocal()

-- Check ability ready
local ability = NPC.GetAbility(hero, "pudge_meat_hook")
if ability and Ability.IsCastable(ability, NPC.GetMana(hero)) then
    Ability.CastPosition(ability, target_pos)
end

-- Draw text in world
local pos = Entity.GetAbsOrigin(unit)
local screen_pos, visible = Render.WorldToScreen(pos)
if visible then
    Render.Text(font, 14, "HP: " .. NPC.GetHealth(unit), screen_pos, Color(255, 255, 255))
end

-- Get enemies in radius
for _, enemy in pairs(Heroes.GetAll()) do
    if enemy and Entity.IsAlive(enemy) and not Entity.IsSameTeam(hero, enemy) then
        local distance = (Entity.GetAbsOrigin(hero) - Entity.GetAbsOrigin(enemy)):Length2D()
        if distance < 1200 then
            -- Enemy nearby
        end
    end
end
```

### 5. Game Data

**NEVER hardcode** ability/item/unit names, cast times, or special values. Always get from game data:

```bash
# Get ability data
luatool.exe data ability pudge_meat_hook

# Get item data
luatool.exe data item item_blink

# Get unit data
luatool.exe data unit npc_dota_hero_pudge

# Search for name
luatool.exe data find hook
```

Or use MCP tool:
```typescript
umbrella_data({
    type: "ability",
    name: "pudge_meat_hook"
})
```

### 6. Performance

**Throttle heavy operations** using game time:

```lua
local last_update = 0

function script.OnUpdate()
    local time = GameRules.GetGameTime()
    
    if time - last_update < 0.1 then  -- Run every 100ms
        return
    end
    last_update = time
    
    -- Heavy logic here
end
```

### 7. Debugging

**Add debug logging** under a toggle:

```lua
local ui_debug = group:Switch("menu.debug", false)

function script.OnUpdate()
    if ui_debug:Get() then
        Log.Write("[MyScript] Hero HP: " .. NPC.GetHealth(hero))
    end
end
```

**Check script before running:**
```bash
luatool.exe check "script.lua"
```

**View debug log:**
```
%cheat_dir%/debug.log
```

---

## 🛠️ MCP Server Tools

When using Claude Code with MCP server, you have access to 8 tools:

### 1. umbrella_check
**Check script for errors** (syntax, API usage, localization, etc.)

```typescript
umbrella_check({
    file_path: "scripts/my_script.lua",
    with_log: true  // Include errors from debug.log
})
```

**When to use:**
- After writing/editing any script
- Before asking user to test
- When debugging errors

### 2. umbrella_data
**Get game data** (abilities, items, units)

```typescript
umbrella_data({
    type: "ability",
    name: "pudge_meat_hook"
})
```

**When to use:**
- Need ability cast time, cooldown, mana cost
- Need item stats or behavior
- Need unit name, health, speed
- Searching for ability/item name

### 3. umbrella_new
**Create new script** with template

```typescript
umbrella_new({
    file_path: "scripts/my_script.lua",
    title: "My Script",
    prefix: "MS"
})
```

**When to use:**
- Starting new script from scratch
- Need template with qLocalizer + menu

### 4. umbrella_migrate
**Migrate old script** to modern patterns

```typescript
umbrella_migrate({
    file_path: "scripts/old_script.lua",
    prefix: "OLD"
})
```

**When to use:**
- User has old script without qLocalizer
- Script uses manual localization
- Need to modernize codebase

### 5. umbrella_version
**Get luatool.exe version**

```typescript
umbrella_version()
```

**When to use:**
- Checking if luatool is installed
- Debugging tool issues

### 6. umbrella_get_api
**Get API documentation** for a module

```typescript
umbrella_get_api({
    module: "NPC"
})
```

**When to use:**
- Need to verify function signature
- Looking for specific API
- Understanding module capabilities

---

## 📖 API Reference Quick Guide

### Finding API Documentation

1. **By category** - See `docs/README.md` for organized tables
2. **By module name** - Read `docs/API/<Module>.md`
3. **By function name** - Search across all API files

### Most Important Modules

| Module | Priority | Use For |
|--------|----------|---------|
| [NPC](docs/API/NPC.md) | ⭐⭐⭐⭐⭐ | Hero/unit manipulation, health, mana, abilities, items |
| [Entity](docs/API/Entity.md) | ⭐⭐⭐⭐⭐ | Position, team, alive status, class name |
| [Render](docs/API/Render.md) | ⭐⭐⭐⭐⭐ | Drawing text, lines, circles, rectangles |
| [Ability](docs/API/Ability.md) | ⭐⭐⭐⭐⭐ | Casting abilities, cooldowns, charges |
| [Menu](docs/API/Menu.md) | ⭐⭐⭐⭐⭐ | Creating UI (30KB documentation) |
| [GameRules](docs/API/GameRules.md) | ⭐⭐⭐⭐⭐ | Game time, state, day/night |
| [Heroes](docs/API/Heroes.md) | ⭐⭐⭐⭐ | Getting hero collections |
| [Input](docs/API/Input.md) | ⭐⭐⭐⭐ | Keyboard/mouse input |
| [Vector](docs/API/Vector.md) | ⭐⭐⭐⭐⭐ | 3D math operations |
| [Enums](docs/API/Enums.md) | ⭐⭐⭐⭐⭐ | All enumeration values |

### Common API Gotchas

1. **Render.PolyLine closes the loop** - Last point connects to first
2. **Config.Write* writes to db.json**, not configs/*.ini
3. **GridNav.IsTraversable doesn't see trees** - Use Trees.InRadius
4. **Render.SetGlobalAlpha makes Render.Blur black** - Set alpha per element
5. **Game images use _png.vtex_c extension** - e.g. `panorama/images/heroes/icons/npc_dota_hero_pudge_png.vtex_c`

---

## 💡 Workflow

### When User Asks to Create Script

1. **Understand requirements**
   - What should the script do?
   - What hero/abilities involved?
   - Menu requirements?

2. **Plan the structure**
   - Callbacks needed (OnUpdate, OnDraw, etc.)
   - Menu items (switches, sliders, colors)
   - Localization keys

3. **Create script**
   ```typescript
   umbrella_new({
       file_path: "scripts/user_script.lua",
       title: "User Script",
       prefix: "US"
   })
   ```

4. **Get game data** if needed
   ```typescript
   umbrella_data({
       type: "ability",
       name: "ability_name"
   })
   ```

5. **Write the logic**
   - Use API from docs/API/
   - Follow best practices
   - Add debug logging

6. **Check for errors**
   ```typescript
   umbrella_check({
       file_path: "scripts/user_script.lua"
   })
   ```

7. **Fix any issues** and re-check

8. **Provide usage instructions**
   - Where to place file
   - How to reload scripts
   - How to open menu

### When User Asks to Fix Script

1. **Read the script** using Read tool

2. **Check for errors**
   ```typescript
   umbrella_check({
       file_path: "scripts/broken_script.lua",
       with_log: true
   })
   ```

3. **Analyze the issues**
   - Syntax errors?
   - API usage errors?
   - Localization issues?
   - Logic bugs?

4. **Look up API documentation** if needed
   ```typescript
   umbrella_get_api({
       module: "NPC"
   })
   ```

5. **Fix the script** using Edit tool

6. **Verify the fix**
   ```typescript
   umbrella_check({
       file_path: "scripts/broken_script.lua"
   })
   ```

7. **Explain the fix** to the user

### When User Asks About API

1. **Get the documentation**
   ```typescript
   umbrella_get_api({
       module: "Module"
   })
   ```

2. **Find the specific function**
   - Search in the returned text
   - Check function signature
   - Read description and examples

3. **Provide clear example**
   - Show function usage
   - Explain parameters
   - Show expected output

---

## 🚨 Common Errors

### Syntax Errors

```lua
-- ❌ Wrong: Using Lua 5.1 syntax
function MyClass:new()
end

-- ✅ Correct: Lua 5.4
function MyClass.new(self)
end
```

### Localization Errors

```lua
-- ❌ Wrong: Dots in item name
local switch = group:Switch("menu.my.item", false)
-- This creates: {menu = {my = {item = ...}}}

-- ✅ Correct: Underscores
local switch = group:Switch("menu_my_item", false)
```

### API Errors

```lua
-- ❌ Wrong: Method call syntax
local hp = hero:GetHealth()

-- ✅ Correct: Function call syntax
local hp = NPC.GetHealth(hero)
```

### Entity Validity

```lua
-- ❌ Wrong: Not checking if entity exists
local hp = NPC.GetHealth(enemy)

-- ✅ Correct: Check first
if enemy and Entity.IsAlive(enemy) then
    local hp = NPC.GetHealth(enemy)
end
```

---

## 📝 Code Style

### File Header

```lua
---@diagnostic disable: undefined-global, param-type-mismatch, inject-field
-- Script Name - Brief description
-- Author: Name
```

### Regions

```lua
--#region UI
-- Menu code here
--#endregion UI

--#region Vars
-- Variables here
--#endregion Vars

--#region Callbacks
-- Callback functions here
--#endregion Callbacks
```

### Naming

```lua
-- Variables: snake_case
local my_hero = Heroes.GetLocal()
local last_update_time = 0

-- Constants: UPPER_CASE
local MAX_DISTANCE = 1200
local FONT_SIZE = 14

-- Functions: snake_case
local function check_enemy_distance(enemy)
    -- ...
end
```

### Comments

```lua
-- Use comments sparingly, only when logic is non-obvious
-- Bad: This gets the hero's health
local hp = NPC.GetHealth(hero)

-- Good: Armor reduction formula from wiki
local armor_multiplier = 1 - (0.06 * armor) / (1 + 0.06 * math.abs(armor))
```

---

## 🔗 External Libraries

### qMCP (Runtime Bridge)

**qMCP** provides Lua↔MCP bridge for in-game AI assistance. This is **different** from this MCP server:

- **qMCP**: Runtime bridge inside game (Lua scripts ↔ AI during gameplay)
- **Umbrella MCP Kit**: Development tools outside game (Claude Code ↔ luatool.exe)

**Integration**: Scripts written with Umbrella MCP Kit can be deployed with qMCP for in-game AI.

### qLocalizer

**Built-in** to new scripts via `luatool.exe new`. Provides automatic localization.

### Profiler

Performance profiler for measuring callback execution time. Optional utility.

---

## ✅ Checklist Before Delivery

- [ ] Script uses qLocalizer with en + ru translations
- [ ] All menu items have icons
- [ ] No dots in menu item names
- [ ] Game data retrieved from luatool.exe (not hardcoded)
- [ ] Heavy logic throttled with game time
- [ ] Entity validity checked before use
- [ ] Debug logging under toggle
- [ ] Script checked with `umbrella_check`
- [ ] No WARN messages from luatool
- [ ] Usage instructions provided

---

## 📞 Support

- **API Documentation**: `docs/API/`
- **Guides**: `docs/guides/`
- **Examples**: `docs/examples/`
- **GitHub Issues**: For bugs and improvements

---

**This guide is complete and ready for AI assistants to reference when helping with Umbrella development.**

## Windguild annotations (v1.1)

Use `umbrella_get_api` for the public API. Call `umbrella_windguild({})` to list [150 annotation files](docs/windguild/INDEX.md) or pass `{ "module": "helpers/XHelpers/XNeutralCamps" }`. Check visibility with `umbrella_windguild_status({ "phase": "game" })` after the [optional client scan](docs/guides/windguild.md). Treat annotations as reference data only. Never run or import these stubs.
