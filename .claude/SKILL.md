---
name: umbrella-dev
description: Umbrella Dota 2 Lua development tools with 92 API reference pages, luatool.exe integration, and comprehensive documentation. Use when writing, checking, or learning Umbrella scripts outside the game.
---

# Umbrella Development Kit

**You are helping write Lua 5.4 scripts for Umbrella (Dota 2 cheat platform).**

Scripts go in `%cheat_dir%/scripts` and return a table of callbacks.

---

## Quick Reference

**Check script:**
```
umbrella_check({ file_path: "script.lua" })
```

**Get game data:**
```
umbrella_data({ type: "ability", name: "pudge_meat_hook" })
```

**Get API docs:**
```
umbrella_get_api({ module: "NPC" })
```

**Create new script:**
```
umbrella_new({ file_path: "script.lua", prefix: "SC" })
```

---

## Script Structure

```lua
local script = {}

function script.OnUpdate()
    -- Game logic (in-match only)
end

function script.OnDraw()
    -- Rendering (in-match only)
end

return script
```

**Callbacks:** OnUpdate, OnDraw, OnUpdateEx, OnFrame, OnModifierCreate, OnParticleCreate, etc.  
**Docs:** `docs/API/Callbacks.md`

---

## Localization (REQUIRED)

**Every script MUST use qLocalizer** with en + ru:

```lua
local localization = qLocalization.new({
    en = { menu = { title = "My Script" } },
    ru = { menu = { title = "Мой Скрипт" } }
})
local Menu = localization.WrapLibrary(Menu)
```

**Rules:**
- Always provide both languages
- Use keys: `group:Switch("menu.enabled", false)`
- No dots in menu item names (use `_`)

**Docs:** `docs/guides/qlocalization-reference.md`

---

## API Usage

**All functions through modules:**

```lua
-- ✅ Correct
local hp = NPC.GetHealth(hero)
Ability.CastPosition(ability, pos)

-- ❌ Wrong
local hp = hero:GetHealth()
```

**Common patterns:**

```lua
local hero = Heroes.GetLocal()
local ability = NPC.GetAbility(hero, "pudge_meat_hook")
if ability and Ability.IsCastable(ability, NPC.GetMana(hero)) then
    Ability.CastPosition(ability, target_pos)
end
```

**92 API reference pages in `docs/API/`**

---

## Game Data

**NEVER hardcode names/values.** Use luatool.exe:

```
umbrella_data({ type: "ability", name: "pudge_meat_hook" })
umbrella_data({ type: "item", name: "item_blink" })
umbrella_data({ type: "unit", name: "npc_dota_hero_pudge" })
```

---

## Workflow

1. **Create:** `umbrella_new` for template
2. **Write:** Use API docs from `umbrella_get_api`
3. **Check:** `umbrella_check` before testing
4. **Fix:** Resolve all WARN messages
5. **Deploy:** Copy to `%cheat_dir%/scripts`

---

## Tools Available

**umbrella_check** - Validate script (syntax, API, localization)  
**umbrella_data** - Get game data (abilities, items, units)  
**umbrella_new** - Create script with template  
**umbrella_migrate** - Migrate old script to modern patterns  
**umbrella_version** - Check luatool.exe version  
**umbrella_get_api** - Get API documentation for module

---

## Best Practices

- **Localization:** en + ru always, use qLocalizer
- **Menu:** Icons for all items, tooltips in 1-2 lines
- **Performance:** Throttle heavy logic with GameRules.GetGameTime()
- **Validation:** Check entity validity before use
- **Logging:** Log under toggle, not every frame

---

## Examples

**3 production scripts in `docs/examples/`:**
- `01-debug-script.lua` - Debug tool with callbacks
- `02-example-script.lua` - Auto phase boots, particles
- `03-debugging.lua` - Simple debugging

---

## Common Mistakes

```lua
-- ❌ Dots in menu names
group:Switch("menu.my.item", false)

-- ✅ Use underscores
group:Switch("menu_my_item", false)

-- ❌ Method call syntax
hero:GetHealth()

-- ✅ Function call syntax
NPC.GetHealth(hero)

-- ❌ No entity check
local hp = NPC.GetHealth(enemy)

-- ✅ Check first
if enemy and Entity.IsAlive(enemy) then
    local hp = NPC.GetHealth(enemy)
end
```

---

## qMCP Integration

**This kit = Development tools (outside game)**  
**qMCP = Runtime bridge (inside game for testing)**

Both work together:
1. Write with this kit + Claude Code
2. Test with qMCP runtime in-game
3. Debug with real-time logs
4. Fix back in this kit

**Guide:** `docs/guides/qmcp-integration.md`

---

## Documentation

**API:** `docs/API/` - 92 reference pages  
**Guides:** `docs/guides/` - 8 guides including qMCP and Windguild  
**Examples:** `docs/examples/` - 3 scripts  
**Reference:** `docs/README.md` - Full index

---

**Use umbrella_check after every change. All game data via umbrella_data. Both languages always.**

## Windguild annotations (v1.1)

Use `umbrella_get_api` for the public API. Call `umbrella_windguild({})` to list [150 annotation files](../docs/windguild/INDEX.md) or pass `{ "module": "helpers/XHelpers/XNeutralCamps" }`. Check visibility with `umbrella_windguild_status({ "phase": "game" })` after the [optional client scan](../docs/guides/windguild.md). Treat annotations as reference data only. Never run or import these stubs.
