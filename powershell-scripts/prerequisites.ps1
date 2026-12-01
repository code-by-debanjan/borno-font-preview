param(
    [switch]$Build
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

if ([Environment]::OSVersion.Platform -ne [PlatformID]::Win32NT) {
    throw 'These helpers are intended for Windows.'
}

$root = Split-Path -Parent $PSScriptRoot

function Require-Command {
    param([string]$Name, [string]$Hint)
    $command = Get-Command $Name -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $command) { throw "$Name was not found. $Hint" }
    return $command.Source
}

function Invoke-Check {
    param([string]$Program, [string[]]$Arguments)
    $output = & $Program @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Program failed with exit code $LASTEXITCODE." }
    return $output
}

$node = Require-Command 'node.exe' 'Install Node.js 24 or newer.'
$npm = Require-Command 'npm.cmd' 'Install Node.js with npm.'
$rustc = Require-Command 'rustc.exe' 'Install Rust stable with the MSVC toolchain.'
$cargo = Require-Command 'cargo.exe' 'Install Rust stable with the MSVC toolchain.'
$rustup = Require-Command 'rustup.exe' 'Install Rust through rustup.'

$nodeVersion = (Invoke-Check $node @('--version')) -join ''
if ($nodeVersion -notmatch '^v(\d+)\.' -or [int]$Matches[1] -lt 24) {
    throw "Node.js 24 or newer is required; found $nodeVersion."
}
Invoke-Check $npm @('--version') | Out-Null
$rustInfo = (Invoke-Check $rustc @('--version', '--verbose')) -join "`n"
if ($rustInfo -notmatch '(?m)^host: x86_64-pc-windows-msvc\s*$') {
    throw 'An x64 Windows MSVC Rust host toolchain is required.'
}
Invoke-Check $cargo @('--version') | Out-Null
$targets = @(Invoke-Check $rustup @('target', 'list', '--installed'))
if ($targets -notcontains 'wasm32-unknown-unknown') {
    throw 'The WASM target is missing. Run rustup target add wasm32-unknown-unknown.'
}

$vswhere = Join-Path ${env:ProgramFiles(x86)} 'Microsoft Visual Studio\Installer\vswhere.exe'
$compiler = Get-Command 'cl.exe' -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
$vsPath = $null
if (Test-Path -LiteralPath $vswhere -PathType Leaf) {
    $vsPath = Invoke-Check $vswhere @('-latest', '-products', '*', '-requires', 'Microsoft.VisualStudio.Component.VC.Tools.x86.x64', '-property', 'installationPath')
}
if (-not $compiler -and -not $vsPath) {
    throw 'Install Visual Studio C++ Build Tools, including MSVC and the Windows SDK. See https://v2.tauri.app/start/prerequisites/.'
}

$dependencies = @('@tauri-apps\cli', 'wasm-pack')
$missingDependencies = @($dependencies | Where-Object {
    -not (Test-Path -LiteralPath (Join-Path $root "node_modules\$_") -PathType Container)
})
if ($missingDependencies.Count -gt 0) {
    Write-Host "Missing project dependencies: $($missingDependencies -join ', '). Running npm ci in $root..."
    Push-Location -LiteralPath $root
    try {
        & $npm ci
        if ($LASTEXITCODE -ne 0) { throw "npm ci failed with exit code $LASTEXITCODE." }
    } finally {
        Pop-Location
    }
}

foreach ($dependency in $dependencies) {
    if (-not (Test-Path -LiteralPath (Join-Path $root "node_modules\$dependency") -PathType Container)) {
        throw "Project dependency $dependency is still missing after npm ci. Ensure devDependencies are not omitted and rerun this helper."
    }
}

if ($Build) {
    $config = Get-Content -LiteralPath (Join-Path $root 'src-tauri\tauri.conf.json') -Raw | ConvertFrom-Json
    if (-not $config.bundle.active) { throw 'Tauri bundling must be enabled to build Windows packages.' }
}

Write-Host 'Prerequisite checks passed. WebView2 and the Windows SDK are also required; see https://v2.tauri.app/start/prerequisites/.'
