$ErrorActionPreference = "Stop"

function Write-Step([string]$Message) {
    Write-Host "`n=== $Message ===" -ForegroundColor Cyan
}

function Invoke-Checked([string]$Program, [string[]]$Arguments, [string]$Label) {
    Write-Step $Label
    & $Program @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "$Label failed with exit code $LASTEXITCODE. Fix the reported error before committing."
    }
}

$RepoRoot = (Get-Location).Path
$PatchRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$ApiRoot = Join-Path $RepoRoot "api"
$PatchApi = Join-Path $PatchRoot "api"

if (-not (Test-Path (Join-Path $ApiRoot "package.json"))) {
    throw "Run this script from the library-management-system repository root. I could not find api/package.json in: $RepoRoot"
}
if (-not (Test-Path $PatchApi)) {
    throw "The extracted patch's api folder is missing beside this script."
}

Write-Step "Checking Week 5 files (existing .env and other project files are preserved)"
$PatchApiFull = [System.IO.Path]::GetFullPath($PatchApi).TrimEnd("\\")
$ApiRootFull = [System.IO.Path]::GetFullPath($ApiRoot).TrimEnd("\\")
if ($PatchApiFull -ne $ApiRootFull) {
    Copy-Item -Path (Join-Path $PatchApi "*") -Destination $ApiRoot -Recurse -Force
}

$EnvPath = Join-Path $ApiRoot ".env"
if (-not (Test-Path $EnvPath)) {
    throw "api/.env was not found. Create it from your existing local environment settings first."
}

$EnvLines = @(Get-Content $EnvPath)
$DatabaseLine = $EnvLines | Where-Object { $_ -match '^\s*DATABASE_URL\s*=' } | Select-Object -First 1
if (-not $DatabaseLine) {
    throw "DATABASE_URL is missing from api/.env. No database setting was changed."
}

$DatabaseUrl = ($DatabaseLine -replace '^\s*DATABASE_URL\s*=\s*', '').Trim()
$DatabaseUrl = $DatabaseUrl.Trim('"').Trim("'")
$DirectLine = $EnvLines | Where-Object { $_ -match '^\s*DIRECT_URL\s*=' } | Select-Object -First 1

if ($DirectLine) {
    $DirectUrl = ($DirectLine -replace '^\s*DIRECT_URL\s*=\s*', '').Trim()
    $DirectUrl = $DirectUrl.Trim('"').Trim("'")
} else {
    # Neon pooled hostnames contain "-pooler". The direct endpoint uses the same
    # credentials/database but removes that hostname segment.
    $DirectUrl = $DatabaseUrl -replace '-pooler(?=\.)', ''
    $DirectUrl = $DirectUrl -replace '([?&])pgbouncer=true(&|$)', '$1'
    $DirectUrl = $DirectUrl -replace '\?&', '?'
    $DirectUrl = $DirectUrl.TrimEnd('&', '?')

    if ($DirectUrl -eq $DatabaseUrl) {
        throw "Could not safely derive a Neon direct URL. Add DIRECT_URL from Neon Console to api/.env, then rerun this script."
    }

    Add-Content -Path $EnvPath -Value "`nDIRECT_URL=`"$DirectUrl`""
    Write-Host "Added DIRECT_URL to api/.env using the Neon direct endpoint hostname." -ForegroundColor Green
}

$env:DATABASE_URL = $DatabaseUrl
$env:DIRECT_URL = $DirectUrl

Push-Location $ApiRoot
try {
    Invoke-Checked "npx" @("prisma", "format") "Format Prisma schema"
    Invoke-Checked "npx" @("prisma", "validate") "Validate Prisma schema"
    Invoke-Checked "npx" @("prisma", "generate") "Generate Prisma Client"
    Invoke-Checked "npm" @("run", "build") "Build NestJS backend"
    Invoke-Checked "npm" @("test", "--", "--runInBand") "Run backend Jest tests"
    Invoke-Checked "npx" @("prisma", "migrate", "deploy") "Apply Week 5 database migration"
    Invoke-Checked "npx" @("prisma", "migrate", "status") "Verify database migration status"
}
finally {
    Pop-Location
}

Write-Host "`nWEEK 5 CHECKS COMPLETED. Review the output above, then commit the changes." -ForegroundColor Green
