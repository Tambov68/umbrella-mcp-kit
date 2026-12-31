[CmdletBinding()]
param([string]$ArchivePath)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$revision = 'b768e793e7038574dce91313f58283147c3fa3c8'
$root = Join-Path $PSScriptRoot 'docs/windguild'
$manifest = Get-Content -LiteralPath (Join-Path $root 'sha256.json') -Raw | ConvertFrom-Json
$names = @($manifest.PSObject.Properties.Name)
if ($names.Count -ne 150) { throw 'Expected 150 Windguild entries' }
$pending = foreach ($name in $names) {
    if ($name -cnotmatch '^(helpers|framework|runtime|integrations|types)/([a-zA-Z0-9_]+/)*[a-zA-Z0-9_]+\.lua$') { throw "Invalid entry $name" }
    $target = Join-Path $root $name
    if (!(Test-Path -LiteralPath $target)) { $name }
    elseif ((Get-FileHash -LiteralPath $target).Hash -ne $manifest.$name) { throw "Local file differs. Back up $name before reinstalling." }
}
if ($pending) {
    if (!$ArchivePath) {
        $ArchivePath = Join-Path ([IO.Path]::GetTempPath()) "Windguild-$revision-$([guid]::NewGuid()).zip"
        Invoke-WebRequest -UseBasicParsing "https://codeload.github.com/PirucaxD/Umbrella-API/zip/$revision" -OutFile $ArchivePath
    }
    $zip = [IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath $ArchivePath).Path)
    try {
        $prefix = ($zip.Entries[0].FullName -split '/')[0]
        foreach ($name in $pending) {
            $entry = $zip.GetEntry("$prefix/$name")
            if (!$entry -or $entry.Length -gt 2097152) { throw "Missing or invalid $name" }
            $stream = $entry.Open()
            try { $hash = (Get-FileHash -InputStream $stream).Hash } finally { $stream.Dispose() }
            if ($hash -ne $manifest.$name) { throw "Hash mismatch for $name" }
        }
        foreach ($name in $pending) {
            $target = Join-Path $root $name
            [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($target)) | Out-Null
            [IO.Compression.ZipFileExtensions]::ExtractToFile($zip.GetEntry("$prefix/$name"),$target,$false)
        }
    } finally { $zip.Dispose() }
}
Write-Output "Windguild $revision - 150 files verified."
