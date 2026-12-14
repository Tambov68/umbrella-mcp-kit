# Contributing to Umbrella MCP Development Kit

Thank you for your interest in contributing! This document provides guidelines for contributing to this project.

---

## 🎯 Ways to Contribute

### 📝 Documentation
- Improve API documentation clarity
- Add more code examples
- Fix typos and grammar
- Translate guides to other languages
- Add troubleshooting tips

### 💡 Examples
- Create new script examples
- Improve existing examples
- Add comments and explanations
- Demonstrate advanced patterns

### 🛠️ Tools
- Enhance MCP server functionality
- Add new MCP tools
- Improve error handling
- Optimize performance

### 🐛 Bug Reports
- Report documentation errors
- Report tool issues
- Suggest improvements
- Report compatibility issues

---

## 📋 Before Contributing

1. **Search existing issues** - Check if your issue/idea already exists
2. **Read documentation** - Familiarize yourself with the project structure
3. **Test your changes** - Ensure everything works before submitting

---

## 🚀 Getting Started

### 1. Fork and Clone

```bash
# Fork the repository on GitHub
# Then clone your fork
git clone https://github.com/YOUR_USERNAME/umbrella-mcp-kit.git
cd umbrella-mcp-kit
```

### 2. Set Up Development Environment

```powershell
# Run setup script
.\setup.ps1

# Install dependencies
cd MCP/server
npm install
```

### 3. Create a Branch

```bash
# Create a feature branch
git checkout -b feature/your-feature-name

# Or a bugfix branch
git checkout -b fix/issue-description
```

---

## 📝 Guidelines

### Documentation

**API Documentation:**
- Follow existing format in `docs/API/`
- Include function signatures with types
- Provide code examples
- Explain parameters and return values

**Guides:**
- Keep guides focused on single topic
- Use clear section headers
- Provide complete code examples
- Include troubleshooting section

**Examples:**
- Create self-contained scripts
- Add explanatory comments
- Follow Lua style guide
- Use qLocalization (en + ru)

### Code Style

**TypeScript (MCP Server):**
```typescript
// Use descriptive names
const handleCheck = async (args: CheckArgs) => {
  // Implementation
};

// Add JSDoc for public functions
/**
 * Checks Lua script for errors
 * @param args Script check arguments
 * @returns Check result
 */
```

**Lua (Examples):**
```lua
-- Use snake_case for variables
local my_variable = 10

-- Use PascalCase for modules
NPC.GetHealth(hero)

-- Add comments for non-obvious logic
-- Armor reduction formula from wiki
local armor_multiplier = 1 - (0.06 * armor) / (1 + 0.06 * math.abs(armor))
```

### Commit Messages

Follow conventional commits:

```
feat: add umbrella_migrate tool
fix: correct NPC.GetHealth documentation
docs: improve qMCP integration guide
chore: update dependencies
test: add MCP server tests
```

**Format:**
- Use present tense ("add" not "added")
- Use imperative mood ("move" not "moves")
- Keep first line under 72 characters
- Add detailed description if needed

---

## 🔍 Pull Request Process

### 1. Update Your Branch

```bash
# Fetch latest changes
git fetch upstream
git rebase upstream/main
```

### 2. Test Your Changes

```powershell
# Build MCP server
cd MCP/server
npm run build

# Check for errors
npm run check  # if available

# Test luatool.exe integration
.\MCP\runtime\luatool.exe version
```

### 3. Create Pull Request

**Title:** Clear and descriptive
```
Add umbrella_migrate MCP tool
Fix incorrect API signature in NPC.md
Improve qMCP integration guide
```

**Description:** Include:
- What changes were made
- Why the changes were needed
- How to test the changes
- Related issues (if any)

**Example:**
```markdown
## Changes
- Added umbrella_migrate tool to MCP server
- Updated documentation in CLAUDE.md
- Added example usage in README.md

## Why
Requested in #123, allows migrating old scripts to modern patterns

## Testing
1. Run setup.ps1
2. Test: umbrella_migrate({ file_path: "old_script.lua", prefix: "OLD" })
3. Verify migrated script has qLocalizer

Closes #123
```

### 4. Code Review

- Address all review comments
- Keep discussion professional and constructive
- Make requested changes in new commits
- Ask questions if requirements unclear

---

## 📚 Documentation Standards

### API Documentation Format

```markdown
# ModuleName

Brief module description.

## FunctionName

**Description**

function ModuleName.FunctionName(param1, param2)

**Parameters:**
- `param1` (**type**) - Description
- `param2` (**type**) - Description

**Returns:** type - Description

**Example:**
\`\`\`lua
local result = ModuleName.FunctionName(arg1, arg2)
\`\`\`
```

### Guide Format

```markdown
# Guide Title

> **Brief description of what this guide covers**

## 📋 Overview

What you'll learn...

## 🚀 Section 1

Content...

## 💡 Examples

Working examples...

## 🚨 Troubleshooting

Common issues and solutions...
```

---

## 🐛 Bug Reports

Good bug reports include:

1. **Clear title** - Summarize the issue
2. **Environment** - OS, Node.js version, etc.
3. **Steps to reproduce** - Minimal reproduction steps
4. **Expected behavior** - What should happen
5. **Actual behavior** - What actually happens
6. **Error messages** - Full error text
7. **Screenshots** - If applicable

**Template:**

```markdown
**Environment:**
- OS: Windows 11
- Node.js: v20.11.0
- Umbrella: v2.5.0

**Steps to Reproduce:**
1. Run setup.ps1
2. Call umbrella_check with invalid path
3. ...

**Expected:**
Clear error message about invalid path

**Actual:**
Server crashes with stack trace

**Error:**
\`\`\`
Error: ENOENT: no such file or directory
  at ...
\`\`\`
```

---

## 💡 Feature Requests

Good feature requests include:

1. **Clear description** - What feature you want
2. **Use case** - Why it's needed
3. **Proposed solution** - How it could work
4. **Alternatives** - Other approaches considered

**Template:**

```markdown
**Feature:**
Add ability to list all available game data

**Use Case:**
When writing scripts, I often need to browse what abilities/items exist
without knowing exact names

**Proposed Solution:**
Add umbrella_data_list tool:
- umbrella_data_list({ type: "abilities" })
- Returns list of all abilities

**Alternatives:**
- Could use umbrella_data with wildcard
- Could read game files directly
```

---

## 🌐 Localization

When adding/updating content that users see:

1. **Provide English first** - Required
2. **Add Russian if possible** - Recommended
3. **Mark untranslated content** - Use `<!-- TODO: Translate -->`

**Example:**

```lua
local localization = qLocalization.new({
    en = {
        menu = {
            title = "New Feature",
            description = "Description here",
        },
    },
    ru = {
        menu = {
            title = "Новая функция",
            description = "Описание здесь",
        },
    },
})
```

---

## ⚖️ License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

## 🙏 Recognition

Contributors will be:
- Listed in project README
- Credited in release notes
- Mentioned in documentation (for significant contributions)

---

## 📞 Questions?

- Open a discussion on GitHub
- Ask in Umbrella Discord
- Comment on related issues

---

**Thank you for contributing to Umbrella MCP Development Kit!**
