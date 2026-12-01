$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$source = Split-Path -Parent $PSScriptRoot
$fixture = Join-Path ([IO.Path]::GetTempPath()) ("borno-build-test-" + [guid]::NewGuid())
$originalLocation = Get-Location
$originalTarget = $env:CARGO_TARGET_DIR
$realNode = (Get-Command node.exe -CommandType Application).Source
try {
    New-Item -ItemType Directory -Path "$fixture\powershell-scripts", "$fixture\scripts", "$fixture\src-tauri" | Out-Null
    Copy-Item "$source\powershell-scripts\build-app.ps1" "$fixture\powershell-scripts"
    Copy-Item "$source\scripts\release*.mjs" "$fixture\scripts"
    Copy-Item "$source\package.json", "$source\package-lock.json", "$source\Cargo.lock", "$source\LICENSE" $fixture
    Copy-Item "$source\src-tauri\Cargo.toml", "$source\src-tauri\tauri.conf.json" "$fixture\src-tauri"
    Set-Content "$fixture\powershell-scripts\prerequisites.ps1" 'param([switch]$Build)'
    New-Item -ItemType Directory -Path "$fixture\portable", "$fixture\release-assets" | Out-Null
    Set-Content "$fixture\portable\personal.txt" 'preserve'
    Set-Content "$fixture\release-assets\Borno_2.0.0_windows-x64_other.exe" 'other version'
    $env:CARGO_TARGET_DIR = $null
    $global:bornoBuildTestContent = 'first'
    $global:bornoBuildTestSkipMsi = $false
    $global:bornoBuildRealNode = $realNode
    function node.exe {
        if ($args[0] -eq '--test') { $global:LASTEXITCODE = 0; return }
        & $global:bornoBuildRealNode @args
    }
    function npm.cmd {
        $global:LASTEXITCODE = 0
        if (($args -join ' ') -like 'run tauri build *') {
            New-Item -ItemType Directory -Path target\release\bundle, target\release\wix -Force | Out-Null
            Set-Content target\release\bundle\Borno_1.2.3_setup.exe $global:bornoBuildTestContent
            if (-not $global:bornoBuildTestSkipMsi) {
                Set-Content target\release\bundle\Borno_1.2.3_x64.msi $global:bornoBuildTestContent
            }
            Set-Content target\release\wix\output.wixpdb $global:bornoBuildTestContent
            Set-Content target\release\borno.exe $global:bornoBuildTestContent
        }
    }
    function cargo.exe { $global:LASTEXITCODE = 0 }

    Set-Location $fixture
    & "$fixture\powershell-scripts\build-app.ps1" -Version '1.2.3'
    $global:bornoBuildTestContent = 'second'
    & "$fixture\powershell-scripts\build-app.ps1" -Version '1.2.3'
    $output = "$fixture\release-assets"
    $installer = Join-Path $output 'Borno_1.2.3_windows-x64_Borno_1.2.3_setup.exe'
    if ((Get-Content -LiteralPath $installer -Raw).Trim() -ne 'second') { throw 'Same-version installer was not replaced.' }
    if ((Get-Content "$output\Borno_2.0.0_windows-x64_other.exe" -Raw).Trim() -ne 'other version') { throw 'Other version was modified.' }
    if ((Get-Content "$fixture\portable\personal.txt" -Raw).Trim() -ne 'preserve') { throw 'Existing portable files were modified.' }
    Expand-Archive "$output\Borno_1.2.3_windows-x64_portable.zip" "$fixture\unpacked"
    if ((Get-Content "$fixture\unpacked\borno.exe" -Raw).Trim() -ne 'second') { throw 'Portable archive was not replaced.' }
    foreach ($line in Get-Content "$output\SHA256SUMS.txt") {
        if ($line -notmatch '^([a-f0-9]{64})  (.+)$') { throw 'Malformed checksum entry.' }
        $expected = $Matches[1]
        if ((Get-FileHash -LiteralPath (Join-Path $output $Matches[2]) -Algorithm SHA256).Hash -ne $expected) {
            throw 'Checksum mismatch.'
        }
    }
    $global:bornoBuildTestSkipMsi = $true
    (Get-Item "$fixture\target\release\bundle\Borno_1.2.3_x64.msi").LastWriteTimeUtc = [DateTime]::UtcNow.AddMinutes(-1)
    try {
        & "$fixture\powershell-scripts\build-app.ps1" -Version '1.2.3'
        throw 'Stale MSI was accepted.'
    } catch {
        if ($_.Exception.Message -notlike 'Expected exactly one freshly built .msi file*') { throw }
    }
    if ((Get-Content -LiteralPath $installer -Raw).Trim() -ne 'second') { throw 'Failed build modified existing packages.' }
    $global:bornoBuildTestSkipMsi = $false
    Set-Content "$output\Borno_1.2.3_windows-x64_unrecognized.exe" 'preserve'
    try {
        & "$fixture\powershell-scripts\build-app.ps1" -Version '1.2.3'
        throw 'Conflicting same-version filename was accepted.'
    } catch {
        if ($_.Exception.Message -notlike 'Existing same-version package names differ*') { throw }
    }
    if (-not (Test-Path "$output\Borno_1.2.3_windows-x64_unrecognized.exe")) { throw 'Conflicting file was modified.' }
    Write-Host 'PASS: repeated builds, version preservation, checksums, portable isolation, and stale/conflicting output rejection.'
} finally {
    Set-Location $originalLocation
    $env:CARGO_TARGET_DIR = $originalTarget
    Remove-Variable bornoBuildTestContent, bornoBuildTestSkipMsi, bornoBuildRealNode -Scope Global -ErrorAction SilentlyContinue
    Remove-Item -LiteralPath $fixture -Recurse -Force
}
