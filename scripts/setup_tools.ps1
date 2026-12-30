# Install the pinned Windows self-contained kanimal-SE release.
[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$version = '1.3.31'
$sha256 = '563147E3FC5B781059E4BCA3514F90ED4E028C56BADDCECE08603BB71CEE2CD1'
$tools = Join-Path (Split-Path -Parent $PSScriptRoot) '.tools'
$archive = Join-Path $tools "kanimal-se-$version-windows.zip"
$destination = Join-Path $tools "kanimal-se-$version"
$url = "https://github.com/skairunner/kanimal-SE/releases/download/$version/Windows.Self.contained.zip"
New-Item -ItemType Directory -Force $tools | Out-Null
if (!(Test-Path -LiteralPath $archive) -or (Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash -ne $sha256) {
    $download = "$archive.download"
    try {
        Invoke-WebRequest -Uri $url -OutFile $download
        if ((Get-FileHash -LiteralPath $download -Algorithm SHA256).Hash -ne $sha256) {
            throw 'Downloaded kanimal-SE archive failed SHA256 verification.'
        }
        Move-Item -LiteralPath $download -Destination $archive -Force
    } finally {
        if (Test-Path -LiteralPath $download) { Remove-Item -LiteralPath $download -Force }
    }
}
Expand-Archive -LiteralPath $archive -DestinationPath $destination -Force
$cli = Join-Path $destination 'kanimal-cli.exe'
if (!(Test-Path -LiteralPath $cli)) { throw 'kanimal-cli.exe was not found in the release archive.' }
& $cli --version
if ($LASTEXITCODE -ne 0) { throw "kanimal-cli failed with exit code $LASTEXITCODE." }
Write-Output "Installed $cli"
