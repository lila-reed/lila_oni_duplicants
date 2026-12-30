# Build and package against the local game installation.
param(
    [string]$GameDir = $env:ONI_GAME_DIR,
    [switch]$Install,
    [string]$ModsDir = (Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'Klei\OxygenNotIncluded\mods')
)
$ErrorActionPreference = 'Stop'
if (!$GameDir) {
    $steam = (Get-ItemProperty -LiteralPath 'HKCU:\Software\Valve\Steam').SteamPath
    $GameDir = Join-Path $steam 'steamapps\common\OxygenNotIncluded'
}
$managed = Join-Path $GameDir 'OxygenNotIncluded_Data\Managed'
if (!(Test-Path -LiteralPath $managed -PathType Container)) {
    throw "Cannot find $managed. Pass -GameDir with the OxygenNotIncluded installation folder."
}
$resources = Join-Path $PSScriptRoot 'resources'
$required = Join-Path $resources 'anim\assets\lila_crew\lila_crew_build.bytes'
if (!(Test-Path -LiteralPath $required -PathType Leaf)) {
    throw "Missing required resource: $required"
}
if ($Install -and (Get-Process -Name OxygenNotIncluded -ErrorAction SilentlyContinue | Where-Object { !$_.HasExited -and $_.Threads.Count -gt 0 })) {
    throw 'Exit Oxygen Not Included before installing.'
}
dotnet build (Join-Path $PSScriptRoot 'lila_oni_duplicants.csproj') -c Release "-p:GameManagedDir=$managed"
if ($LASTEXITCODE -ne 0) { throw 'Mod build failed.' }
$bin = Join-Path $PSScriptRoot 'bin'
$dll = Join-Path $bin 'Release\netstandard2.1\Lila.OniDuplicants.dll'
$stage = Join-Path $bin ('package-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $stage | Out-Null
try {
    Copy-Item -LiteralPath $dll, (Join-Path $PSScriptRoot 'mod.yaml'), (Join-Path $PSScriptRoot 'mod_info.yaml') -Destination $stage
    foreach ($item in Get-ChildItem -LiteralPath $resources -Force) {
        Copy-Item -LiteralPath $item.FullName -Destination $stage -Recurse -Force
    }
    $archive = Join-Path $bin 'Lila.OniDuplicants.zip'
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    if (Test-Path -LiteralPath $archive) { Remove-Item -LiteralPath $archive -Force }
    [System.IO.Compression.ZipFile]::CreateFromDirectory($stage, $archive)
    Write-Host "Packaged $archive"
    if ($Install) {
        if (Get-Process -Name OxygenNotIncluded -ErrorAction SilentlyContinue | Where-Object { !$_.HasExited -and $_.Threads.Count -gt 0 }) {
            throw 'Exit Oxygen Not Included before installing.'
        }
        $target = Join-Path $ModsDir 'Local\Lila.OniDuplicants'
        New-Item -ItemType Directory -Force -Path $target | Out-Null
        foreach ($item in Get-ChildItem -LiteralPath $stage -Force) {
            Copy-Item -LiteralPath $item.FullName -Destination $target -Recurse -Force
        }
        Write-Host "Installed $target"
    }
} finally {
    Remove-Item -LiteralPath $stage -Recurse -Force
}
