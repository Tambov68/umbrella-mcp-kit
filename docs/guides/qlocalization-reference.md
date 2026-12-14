# qLocalization - Menu Localization Library

> **Official localization library for Umbrella scripts - the only accepted way to build multilingual menus**

qLocalization (`!_qLocalizer.lua`) is a bundled library that provides automatic menu localization with language switching. It's vendored with both this kit and qMCP runtime bridge.

---

## 📋 Overview

**Author**: qfun (qfun_g9s)  
**Location**: `%cheat_dir%/scripts/!_qLocalizer.lua`  
**Compatibility**: Dota 2 and Deadlock (identical API)  
**Status**: Production-ready, do not modify

---

## 🎯 The Rule

**When a script needs a second language** (user asks for localization, Russian, translations, or language switch):

✅ **DO:**
- Wrap `Menu` with qLocalization
- Pass keys instead of visible text
- Provide `en` and `ru` translations

❌ **DON'T:**
- Write per-language `if` statements
- Index your own strings table
- Call `ForceLocalization` manually
- Hook the `Language` widget yourself

The library handles all of this automatically. Any custom scheme breaks automatic re-translation.

---

## 🚀 Quick Start

```lua
-- 1. Create localization instance with translations
local localization = qLocalization.new({
    en = {
        hero = {
            group = "Hero Actions",
            pick = "Pick Hero",
            pick_info = "Locks the hero in",
        },
    },
    
    ru = {
        hero = {
            group = "Действия с героем",
            pick = "Выбрать героя",
            pick_info = "Закрепляет героя",
        },
    },
})

-- 2. Wrap Menu library (shadow the global)
local Menu = localization.WrapLibrary(Menu)

-- 3. Use keys instead of text
local section = Menu.Create("Scripts", "Example", "Heroes", "Main") -- plain text, not localized
local group = section:Create("hero.group")  -- key: hero.group

local button = group:Button("hero.pick", function()
    -- code
end)

button:ToolTip("hero.pick_info")
```

---

## 📚 API Reference

### new

**Creates a localization instance**

```lua
local localization = qLocalization.new(translations)
```

**Parameters:**
- `translations` (**table<string, table>**) - Nested tables of text, one per language code

**Returns:** Localization instance

**Notes:**
- Language codes are matched against client's `Language` widget automatically
- `en` is the fallback and should always be present
- Languages the client offers and you translated start working automatically
- Languages you skipped fall back to `en`
- Custom language codes work as soon as the client knows them

**Example:**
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
```

---

### WrapLibrary

**Returns a proxy of Menu that handles localization automatically**

```lua
local Menu = localization.WrapLibrary(Menu)
```

**Parameters:**
- `library` (**table**) - The `Menu` global

**Returns:** Proxied Menu table

**Notes:**
- Every widget created through the proxy is tracked
- Every menu object it returns is also wrapped
- Whole tree below is localized without another call
- Shadow the global once, right after `new`

**Example:**
```lua
local Menu = localization.WrapLibrary(Menu)
-- Now all Menu.Create and group:Switch/Slider/etc use localization
```

---

### Wrap

**Wraps a single menu object that didn't come from the proxy**

```lua
local wrapped = localization.Wrap(object, bindSelf)
```

**Parameters:**
- `object` (**table | userdata**) - Menu object to proxy
- `bindSelf` (**boolean**) - `true` for objects whose methods are called with `:`

**Returns:** Wrapped object

**When to use:**
- Widget or group returned by `Menu.Find`
- Menu object obtained outside the proxy

**Example:**
```lua
local group = localization.Wrap(Menu.Find("Scripts", ...), true)
```

---

### Localize

**Resolves a key to text in current language**

```lua
local text = localization.Localize(key, languageIndex)
```

**Parameters:**
- `key` (**string**) - Dot-path into translations table (e.g., `"hero.pick"`)
- `languageIndex` (**number**) - Optional, defaults to client's selected language

**Returns:** Translated text (**string**)

**Resolution order:**
1. Current language
2. `en` fallback
3. The key itself (if not found)

**Notes:**
- Also exposed as `.Get` with same signature
- Plain strings that aren't keys pass through untouched
- Non-string arguments return unchanged

**When to use:**
- Text you render yourself (`Render.Text`)
- Notifications
- Item lists assembled at runtime
- **NOT for widget names** (proxy handles those)

**Example:**
```lua
local text = localization.Localize("hero.pick")
Render.Text(font, 14, text, pos, Color(255, 255, 255))
```

---

### GetLanguage

**Gets the current language code**

```lua
local lang = localization.GetLanguage(languageIndex)
```

**Parameters:**
- `languageIndex` (**number**) - Optional

**Returns:** Language code (**string**), e.g., `"en"` or `"ru"`

**Notes:**
- Returns `"en"` when selected language has no translations table

---

### Register

**Localizes a widget obtained outside the proxy**

```lua
localization.Register(object, key)
```

**Parameters:**
- `object` (**table | userdata**) - Widget to localize
- `key` (**string**) - Translation key

**Returns:** nil

**Notes:**
- Keeps widget in sync with language changes
- Does nothing if key is unknown or object has no `ForceLocalization`

---

### Update

**Re-applies all tracked names, tooltips, and item lists**

```lua
localization.Update(languageIndex)
```

**Parameters:**
- `languageIndex` (**number**) - Optional

**Returns:** nil

**Notes:**
- Library automatically calls this when user changes `Language`
- Only needed if you add translations after menu is built

---

## 🎨 What Gets Translated

| Element | Method | Example |
|---------|--------|---------|
| **Widget names** | `group:Switch/Bind/Slider/Button/etc(name, ...)` | `group:Switch("menu.enabled", false)` |
| **Group names** | `tab:Create(name)` or `Menu.Create(..., name)` | `section:Create("hero.group")` |
| **Tooltips** | `widget:ToolTip(key)` | `switch:ToolTip("menu.enabled_info")` |
| **Combo items** | `group:Combo(name, items, ...)` | `group:Combo("hero.select", {"hero.pudge", "hero.invoker"}, 0)` |

### Not Translated (By Design)

| Element | Why |
|---------|-----|
| **Tab path in Menu.Create** | Identifies widget in config, must stay stable |
| **Tab objects** | Have no `ForceLocalization` method |
| **MultiCombo/MultiSelect items** | Localize with `.Localize()` before passing |

---

## 💡 Best Practices

### 1. Translation Structure

```lua
-- ✅ Good: Nested structure with dot notation
local localization = qLocalization.new({
    en = {
        menu = {
            main = "Main Settings",
            enabled = "Enable Script",
        },
        hero = {
            pick = "Pick Hero",
        },
    },
    ru = {
        menu = {
            main = "Основные настройки",
            enabled = "Включить скрипт",
        },
        hero = {
            pick = "Выбрать героя",
        },
    },
})

-- ❌ Bad: Flat structure
local localization = qLocalization.new({
    en = {
        menu_main = "Main Settings",
        menu_enabled = "Enable Script",
    },
})
```

### 2. Key Naming

```lua
-- ✅ Good: Descriptive keys
"hero.pick"
"menu.enabled"
"ability.cast_range"

-- ❌ Bad: Generic keys
"btn1"
"text1"
"msg"
```

### 3. Always Provide Both Languages

```lua
-- ✅ Good: Both en and ru
local localization = qLocalization.new({
    en = { menu = { title = "My Script" } },
    ru = { menu = { title = "Мой Скрипт" } },
})

-- ❌ Bad: Only English
local localization = qLocalization.new({
    en = { menu = { title = "My Script" } },
})
```

### 4. Shadow Menu Global Once

```lua
-- ✅ Good: Shadow once at the top
local localization = qLocalization.new({...})
local Menu = localization.WrapLibrary(Menu)
-- Use Menu everywhere below

-- ❌ Bad: Multiple wraps or not shadowing
local wrappedMenu = localization.WrapLibrary(Menu)
-- Still using global Menu elsewhere
```

---

## 🚨 Common Errors

### Error: "attempt to index a nil value (global 'qLocalization')"

**Cause:** `!_qLocalizer.lua` file is not installed

**Fix:**
1. Download `!_qLocalizer.lua` from this kit's `MCP/runtime/` folder
2. Place it in `%cheat_dir%/scripts/`
3. Reload scripts

### Error: Translations not updating

**Cause:** Using custom localization alongside qLocalization

**Fix:** Remove all manual `ForceLocalization` calls and `Language` hooks

### Error: Widget names show as keys

**Cause:** 
- Key not found in translations
- Typo in key name
- Missing language fallback

**Fix:**
1. Check key exists in both `en` and `ru`
2. Verify spelling matches exactly
3. Ensure `en` is provided as fallback

---

## 🔗 Integration with luatool.exe

When using `luatool.exe new` or `luatool.exe migrate`, qLocalizer is automatically:
- Embedded in the script file (first ~318 lines)
- Configured with template structure
- Set up with `WrapLibrary(Menu)` call

**Check where script body starts:**
```
luatool.exe check "script.lua"
# Output includes: "BODY starts at line 319"
```

**Never edit the first ~318 lines** - this is the qLocalizer library itself.

---

## 📖 Examples

### Basic Switch with Localization

```lua
local localization = qLocalization.new({
    en = {
        script = {
            enabled = "Enable Script",
            enabled_info = "Turns the script on/off",
        },
    },
    ru = {
        script = {
            enabled = "Включить скрипт",
            enabled_info = "Включает/выключает скрипт",
        },
    },
})

local Menu = localization.WrapLibrary(Menu)

local tab = Menu.Create("General", "Main", "My Script")
local group = tab:Create("Main")

local switch = group:Switch("script.enabled", false)
switch:ToolTip("script.enabled_info")
```

### Combo Box with Localized Items

```lua
local localization = qLocalization.new({
    en = {
        hero = {
            select = "Select Hero",
            pudge = "Pudge",
            invoker = "Invoker",
            mirana = "Mirana",
        },
    },
    ru = {
        hero = {
            select = "Выбрать героя",
            pudge = "Пудж",
            invoker = "Инвокер",
            mirana = "Мирана",
        },
    },
})

local Menu = localization.WrapLibrary(Menu)

local tab = Menu.Create("General", "Main", "Hero Selector")
local group = tab:Create("Main")

local combo = group:Combo("hero.select", {
    "hero.pudge",
    "hero.invoker",
    "hero.mirana",
}, 0)
```

### Runtime Text Localization

```lua
local localization = qLocalization.new({
    en = {
        status = {
            ready = "Ready",
            cooldown = "On Cooldown",
        },
    },
    ru = {
        status = {
            ready = "Готово",
            cooldown = "Перезарядка",
        },
    },
})

local Menu = localization.WrapLibrary(Menu)

function script.OnDraw()
    local text = ability_ready 
        and localization.Localize("status.ready")
        or localization.Localize("status.cooldown")
    
    Render.Text(font, 14, text, pos, Color(255, 255, 255))
end
```

---

## 🔧 Troubleshooting

### Script fails to load after adding qLocalization

**Check:**
1. `!_qLocalizer.lua` is in `%cheat_dir%/scripts/`
2. No syntax errors in translations table
3. All quotes are properly closed
4. No trailing commas in Lua tables

### Language doesn't switch

**Check:**
1. Both languages provided in translations
2. `WrapLibrary` called on `Menu` global
3. No manual `ForceLocalization` calls interfering

### Some widgets don't translate

**Check:**
1. Widget created through wrapped Menu
2. Key exists in translations
3. Using keys, not plain text
4. For `Menu.Find` widgets, use `.Wrap()` or `.Register()`

---

## 📞 Support

- **Library Author**: qfun (qfun_g9s)
- **Included With**: This kit and qMCP runtime bridge
- **Documentation**: This file
- **Issues**: Check translations syntax and file installation

---

**qLocalization is the standard for Umbrella script localization - use it for every multilingual menu.**
