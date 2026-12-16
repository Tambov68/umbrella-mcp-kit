# Umbrella MCP Development Kit - Automated Setup Script
# Version: 1.1.0

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Umbrella MCP Development Kit Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Get script directory
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# Configuration
$MCPServerPath = Join-Path $ScriptDir "MCP\server"
$LuatoolPath = Join-Path $ScriptDir "MCP\runtime\luatool.exe"
$ClaudeSettingsPath = Join-Path $env:USERPROFILE ".claude\settings.json"

# Step 1: Check Node.js
Write-Host "[1/6] Checking Node.js..." -ForegroundColor Yellow

try {
    $nodeVersion = node --version
    Write-Host "  ✓ Node.js found: $nodeVersion" -ForegroundColor Green

    # Check version is 20+
    $versionNumber = [int]($nodeVersion -replace 'v(\d+)\..*', '$1')
    if ($versionNumber -lt 20) {
        Write-Host "  ⚠ Node.js v20+ recommended (you have $nodeVersion)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "  ✗ Node.js not found!" -ForegroundColor Red
    Write-Host "  Please install Node.js v20+ from: https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Step 2: Check Umbrella (optional)
Write-Host ""
Write-Host "[2/6] Checking Umbrella..." -ForegroundColor Yellow

$umbrellaPath = Join-Path $env:USERPROFILE "Umbrella"
if (Test-Path $umbrellaPath) {
    Write-Host "  ✓ Umbrella directory found: $umbrellaPath" -ForegroundColor Green
    $scriptsPath = Join-Path $umbrellaPath "scripts"
    if (Test-Path $scriptsPath) {
        Write-Host "  ✓ Scripts directory exists" -ForegroundColor Green
    } else {
        Write-Host "  ⚠ Scripts directory not found (will be created on first use)" -ForegroundColor Yellow
    }
} else {
    Write-Host "  ⚠ Umbrella directory not found (optional)" -ForegroundColor Yellow
    Write-Host "  Scripts will need to be placed in Umbrella installation directory" -ForegroundColor Gray
}

try {
    & (Join-Path $ScriptDir 'install-windguild.ps1')
} catch {
    Write-Warning "Windguild unavailable. Retry install-windguild.ps1 later. $_"
}

# Step 3: Install MCP Server Dependencies
Write-Host ""
Write-Host "[3/6] Installing MCP server dependencies..." -ForegroundColor Yellow

Push-Location $MCPServerPath
try {
    if (Test-Path "package-lock.json") {
        Remove-Item "package-lock.json" -Force
    }

    npm install --silent

    if ($LASTEXITCODE -eq 0) {
        Write-Host "  ✓ Dependencies installed successfully" -ForegroundColor Green
    } else {
        throw "npm install failed"
    }
} catch {
    Write-Host "  ✗ Failed to install dependencies: $_" -ForegroundColor Red
    Pop-Location
    exit 1
}
Pop-Location

# Step 4: Build MCP Server
Write-Host ""
Write-Host "[4/6] Building MCP server..." -ForegroundColor Yellow

Push-Location $MCPServerPath
try {
    npm run build --silent

    if ($LASTEXITCODE -eq 0) {
        Write-Host "  ✓ MCP server built successfully" -ForegroundColor Green
    } else {
        throw "npm run build failed"
    }
} catch {
    Write-Host "  ✗ Failed to build MCP server: $_" -ForegroundColor Red
    Pop-Location
    exit 1
}
Pop-Location

# Step 5: Configure Claude Code (optional)
Write-Host ""
Write-Host "[5/6] Configuring Claude Code..." -ForegroundColor Yellow

$indexPath = Join-Path $MCPServerPath "dist\index.js"
$indexPathEscaped = $indexPath -replace '\\', '/'

if (Test-Path $ClaudeSettingsPath) {
    try {
        $settings = Get-Content $ClaudeSettingsPath -Raw | ConvertFrom-Json

        # Check if mcpServers exists
        if (-not $settings.mcpServers) {
            $settings | Add-Member -MemberType NoteProperty -Name "mcpServers" -Value @{}
        }

        # Add or update umbrella server
        $umbrellaServer = @{
            command = "node"
            args = @($indexPathEscaped)
        }

        $settings.mcpServers | Add-Member -MemberType NoteProperty -Name "umbrella" -Value $umbrellaServer -Force

        # Save settings
        $settings | ConvertTo-Json -Depth 10 | Set-Content $ClaudeSettingsPath -Encoding UTF8

        Write-Host "  ✓ Claude Code configured successfully" -ForegroundColor Green
        Write-Host "  Server: umbrella" -ForegroundColor Gray
        Write-Host "  Path: $indexPathEscaped" -ForegroundColor Gray
    } catch {
        Write-Host "  ⚠ Failed to configure Claude Code: $_" -ForegroundColor Yellow
        Write-Host "  You can manually add to .claude/settings.json:" -ForegroundColor Gray
        Write-Host ""
        Write-Host '  "mcpServers": {' -ForegroundColor Gray
        Write-Host '    "umbrella": {' -ForegroundColor Gray
        Write-Host '      "command": "node",' -ForegroundColor Gray
        Write-Host "      `"args`": [`"$indexPathEscaped`"]" -ForegroundColor Gray
        Write-Host '    }' -ForegroundColor Gray
        Write-Host '  }' -ForegroundColor Gray
    }
} else {
    Write-Host "  ⚠ Claude Code settings not found (Claude Code not installed)" -ForegroundColor Yellow
    Write-Host "  Install Claude Code and run this script again, or manually configure:" -ForegroundColor Gray
    Write-Host ""
    Write-Host '  "mcpServers": {' -ForegroundColor Gray
    Write-Host '    "umbrella": {' -ForegroundColor Gray
    Write-Host '      "command": "node",' -ForegroundColor Gray
    Write-Host "      `"args`": [`"$indexPathEscaped`"]" -ForegroundColor Gray
    Write-Host '    }' -ForegroundColor Gray
    Write-Host '  }' -ForegroundColor Gray
}

# Step 6: Setup luatool.exe (optional)
Write-Host ""
Write-Host "[6/6] Setting up luatool.exe..." -ForegroundColor Yellow

if (Test-Path $LuatoolPath) {
    Write-Host "  ✓ luatool.exe found" -ForegroundColor Green

    # Ask if user wants to add to PATH
    $addToPath = Read-Host "  Add luatool.exe to PATH for easy access? (y/N)"

    if ($addToPath -eq "y" -or $addToPath -eq "Y") {
        try {
            $luatoolDir = Split-Path -Parent $LuatoolPath
            $currentPath = [Environment]::GetEnvironmentVariable("Path", "User")

            if ($currentPath -notlike "*$luatoolDir*") {
                [Environment]::SetEnvironmentVariable(
                    "Path",
                    "$currentPath;$luatoolDir",
                    "User"
                )
                Write-Host "  ✓ Added to PATH (restart terminal to use)" -ForegroundColor Green
            } else {
                Write-Host "  ✓ Already in PATH" -ForegroundColor Green
            }
        } catch {
            Write-Host "  ⚠ Failed to add to PATH: $_" -ForegroundColor Yellow
            Write-Host "  You can manually add: $luatoolDir" -ForegroundColor Gray
        }
    } else {
        Write-Host "  ⚠ Skipped PATH setup" -ForegroundColor Yellow
        Write-Host "  Run luatool.exe with full path: $LuatoolPath" -ForegroundColor Gray
    }
} else {
    Write-Host "  ✗ luatool.exe not found!" -ForegroundColor Red
}

# Summary
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Restart Claude Code (if running)" -ForegroundColor White
Write-Host "2. Use MCP tools in Claude Code:" -ForegroundColor White
Write-Host "   - umbrella_check" -ForegroundColor Gray
Write-Host "   - umbrella_data" -ForegroundColor Gray
Write-Host "   - umbrella_new" -ForegroundColor Gray
Write-Host "   - umbrella_get_api" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Browse documentation:" -ForegroundColor White
Write-Host "   - API: docs/API/" -ForegroundColor Gray
Write-Host "   - Guides: docs/guides/" -ForegroundColor Gray
Write-Host "   - Examples: docs/examples/" -ForegroundColor Gray
Write-Host ""
Write-Host "4. Optional: Install qMCP runtime bridge" -ForegroundColor White
Write-Host "   See: docs/guides/qmcp-integration.md" -ForegroundColor Gray
Write-Host ""

Write-Host "Documentation: README.md" -ForegroundColor Cyan
Write-Host "Support: GitHub Issues" -ForegroundColor Cyan
Write-Host ""
