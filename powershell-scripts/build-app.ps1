param(
    [string]$Version
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$root = Split-Path -Parent $PSScriptRoot
foreach ($scriptName in @('release-version.mjs', 'release.test.mjs', 'release-assets.mjs')) {
    $scriptPath = Join-Path $root "scripts\$scriptName"
    if (-not (Test-Path -LiteralPath $scriptPath -PathType Leaf)) {
        throw "Required build script is missing: $scriptPath. Restore the repository's scripts folder before building."
    }
}
& (Join-Path $PSScriptRoot 'prerequisites.ps1') -Build

if (-not $Version) {
    $current = (Get-Content -LiteralPath (Join-Path $root 'src-tauri\tauri.conf.json') -Raw | ConvertFrom-Json).version
    $Version = Read-Host "Version (major.minor.patch; current $current)"
    if (-not $Version) { $Version = $current }
}

if ($env:CARGO_TARGET_DIR) {
    throw 'Unset CARGO_TARGET_DIR before building; the release collector requires the workspace target directory.'
}

$previousVersion = $env:RELEASE_VERSION
$previousPlatform = $env:RELEASE_PLATFORM
Push-Location -LiteralPath $root
try {
    Write-Host "Synchronizing project versions to $Version..."
    & node.exe scripts\release-version.mjs $Version
    if ($LASTEXITCODE -ne 0) { throw "Version synchronization failed with exit code $LASTEXITCODE." }

    & node.exe --test scripts\release.test.mjs
    if ($LASTEXITCODE -ne 0) { throw "Release script tests failed with exit code $LASTEXITCODE." }
    & npm.cmd run wasm:build
    if ($LASTEXITCODE -ne 0) { throw "WASM build failed with exit code $LASTEXITCODE." }
    & npm.cmd test
    if ($LASTEXITCODE -ne 0) { throw "Frontend tests failed with exit code $LASTEXITCODE." }
    & cargo.exe test --workspace --locked
    if ($LASTEXITCODE -ne 0) { throw "Rust tests failed with exit code $LASTEXITCODE." }

    Write-Host 'Building Windows installers...'
    $buildStarted = [DateTime]::UtcNow
    & npm.cmd run tauri build -- --bundles 'nsis,msi'
    if ($LASTEXITCODE -ne 0) { throw "Windows packaging failed with exit code $LASTEXITCODE." }

    $bundle = Join-Path $root 'target\release\bundle'
    $wix = Join-Path $root 'target\release\wix'
    $freshFiles = @()
    foreach ($extension in @('.exe', '.msi', '.wixpdb')) {
        $directory = if ($extension -eq '.wixpdb') { $wix } else { $bundle }
        if (-not (Test-Path -LiteralPath $directory -PathType Container)) {
            throw "Build output directory not found: $directory"
        }
        $matches = @(Get-ChildItem -LiteralPath $directory -File -Recurse | Where-Object {
            $_.Extension -eq $extension -and $_.LastWriteTimeUtc -ge $buildStarted -and
            ($extension -eq '.wixpdb' -or $_.Name.Contains("_${Version}_"))
        })
        if ($matches.Count -ne 1) {
            throw "Expected exactly one freshly built $extension file for $Version; found $($matches.Count)."
        }
        $freshFiles += $matches[0]
    }

    $stage = Join-Path ([IO.Path]::GetTempPath()) ("borno-build-" + [guid]::NewGuid())
    New-Item -ItemType Directory -Path $stage | Out-Null
    try {
        $stageBundle = Join-Path $stage 'target\release\bundle'
        $stageWix = Join-Path $stage 'target\release\wix'
        New-Item -ItemType Directory -Path $stageBundle, $stageWix -Force | Out-Null
        foreach ($file in $freshFiles) {
            $destination = if ($file.Extension -eq '.wixpdb') { $stageWix } else { $stageBundle }
            Copy-Item -LiteralPath $file.FullName -Destination $destination
        }
        Copy-Item -LiteralPath (Join-Path $root 'target\release\borno.exe') -Destination (Join-Path $stage 'target\release\borno.exe')

        $env:RELEASE_VERSION = $Version
        $env:RELEASE_PLATFORM = 'windows-x64'
        Push-Location -LiteralPath $stage
        try {
            & node.exe (Join-Path $root 'scripts\release-assets.mjs')
            if ($LASTEXITCODE -ne 0) { throw "Asset collection failed with exit code $LASTEXITCODE." }
            Copy-Item -LiteralPath (Join-Path $root 'LICENSE') -Destination (Join-Path $stage 'portable')
            Compress-Archive -Path (Join-Path $stage 'portable\*') -DestinationPath (Join-Path $stage "release-assets\Borno_${Version}_windows-x64_portable.zip")
        } finally {
            Pop-Location
        }

        $output = Join-Path $root 'release-assets'
        $packages = @(Get-ChildItem -LiteralPath (Join-Path $stage 'release-assets') -File)
        if (Test-Path -LiteralPath $output -PathType Container) {
            $newNames = @($packages | ForEach-Object { $_.Name })
            $oldNames = @(Get-ChildItem -LiteralPath $output -File | Where-Object {
                $_.Name.StartsWith("Borno_${Version}_windows-x64_", [StringComparison]::OrdinalIgnoreCase) -and
                $newNames -notcontains $_.Name
            })
            if ($oldNames.Count -gt 0) {
                throw "Existing same-version package names differ from the new build. Move these files before retrying: $(($oldNames.Name) -join ', ')"
            }
        } else {
            New-Item -ItemType Directory -Path $output | Out-Null
        }
        foreach ($package in $packages) {
            Copy-Item -LiteralPath $package.FullName -Destination (Join-Path $output $package.Name) -Force
        }
        & node.exe scripts\release-assets.mjs --checksums
        if ($LASTEXITCODE -ne 0) { throw "Checksum generation failed with exit code $LASTEXITCODE." }
    } finally {
        Remove-Item -LiteralPath $stage -Recurse -Force
    }

    Write-Host "Windows installers, WiX symbols, portable ZIP, and checksums created in $(Join-Path $root 'release-assets')"
    Write-Warning 'These packages are unsigned and have not passed clean-machine acceptance.'
} finally {
    $env:RELEASE_VERSION = $previousVersion
    $env:RELEASE_PLATFORM = $previousPlatform
    Pop-Location
}
