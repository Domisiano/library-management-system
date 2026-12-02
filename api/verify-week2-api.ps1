# Week 2 API verification script
# Run from the api directory while the NestJS server is running.
# Reads librarian credentials from .env without printing them.

$ErrorActionPreference = "Stop"
$BaseUrl = "http://localhost:3000"
$Failures = 0
$Passed = 0

function Read-LocalEnv {
    $values = @{}
    $envFile = Join-Path $PSScriptRoot ".env"
    if (-not (Test-Path $envFile)) {
        throw "Cannot find api/.env. Run this script from the extracted api project."
    }

    foreach ($line in Get-Content $envFile) {
        if ($line -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$') {
            $key = $matches[1]
            $value = $matches[2].Trim()
            if (($value.StartsWith('"') -and $value.EndsWith('"')) -or
                ($value.StartsWith("'") -and $value.EndsWith("'"))) {
                $value = $value.Substring(1, $value.Length - 2)
            }
            $values[$key] = $value
        }
    }
    return $values
}

function Invoke-Api {
    param(
        [string]$Method,
        [string]$Path,
        [object]$Body = $null,
        [string]$Token = ""
    )

    $headers = @{}
    if ($Token) { $headers["Authorization"] = "Bearer $Token" }

    $params = @{
        Uri = "$BaseUrl$Path"
        Method = $Method
        Headers = $headers
        UseBasicParsing = $true
    }
    if ($null -ne $Body) {
        $params["ContentType"] = "application/json"
        $params["Body"] = ($Body | ConvertTo-Json -Depth 10 -Compress)
    }

    try {
        $response = Invoke-WebRequest @params
        $status = [int]$response.StatusCode
        $raw = [string]$response.Content
    }
    catch {
        $response = $_.Exception.Response
        if ($null -eq $response) { throw }
        $status = [int]$response.StatusCode
        $raw = ""
        try {
            if ($response -is [System.Net.Http.HttpResponseMessage]) {
                $raw = $response.Content.ReadAsStringAsync().GetAwaiter().GetResult()
            } else {
                $stream = $response.GetResponseStream()
                if ($stream) {
                    $reader = New-Object System.IO.StreamReader($stream)
                    $raw = $reader.ReadToEnd()
                    $reader.Dispose()
                }
            }
        } catch {}
    }

    $data = $null
    if ($raw) {
        try { $data = $raw | ConvertFrom-Json } catch { $data = $raw }
    }

    return [pscustomobject]@{
        Status = $status
        Data = $data
        Raw = $raw
    }
}

function Check {
    param([string]$Name, [object]$Response, [int]$ExpectedStatus)
    if ($Response.Status -eq $ExpectedStatus) {
        Write-Host "[PASS] $Name ($($Response.Status))" -ForegroundColor Green
        $script:Passed++
    } else {
        Write-Host "[FAIL] $Name - expected $ExpectedStatus, received $($Response.Status)" -ForegroundColor Red
        if ($Response.Raw) { Write-Host $Response.Raw }
        $script:Failures++
    }
}

Write-Host "`nWEEK 2 LIBRARY API VERIFICATION" -ForegroundColor Cyan
Write-Host "Target: $BaseUrl"
$envValues = Read-LocalEnv
$librarianEmail = $envValues["SEED_LIBRARIAN_EMAIL"]
$librarianPassword = $envValues["SEED_LIBRARIAN_PASSWORD"]
if (-not $librarianEmail -or -not $librarianPassword) {
    throw "SEED_LIBRARIAN_EMAIL or SEED_LIBRARIAN_PASSWORD is missing from api/.env. Add them and run 'npx prisma db seed' first."
}

# Start the already-built NestJS app automatically if it is not running.
function Test-ApiReady {
    try {
        $r = Invoke-WebRequest -Uri "$BaseUrl/genres" -Method GET -UseBasicParsing -TimeoutSec 3
        return ([int]$r.StatusCode -eq 200)
    } catch {
        return $false
    }
}

$startedHere = $false
$serverProcess = $null
if (-not (Test-ApiReady)) {
    $stdoutLog = Join-Path $PSScriptRoot "week2-api-test-server.log"
    $stderrLog = Join-Path $PSScriptRoot "week2-api-test-server-error.log"
    Write-Host "API is stopped. Starting the compiled NestJS app for testing..."
    $serverProcess = Start-Process -FilePath "node.exe" `
        -ArgumentList "dist/main.js" `
        -WorkingDirectory $PSScriptRoot `
        -PassThru `
        -WindowStyle Hidden `
        -RedirectStandardOutput $stdoutLog `
        -RedirectStandardError $stderrLog
    $startedHere = $true

    $ready = $false
    for ($i = 0; $i -lt 45; $i++) {
        if (Test-ApiReady) { $ready = $true; break }
        if ($serverProcess.HasExited) { break }
        Start-Sleep -Seconds 1
    }

    if (-not $ready) {
        if (Test-Path $stderrLog) {
            Write-Host (Get-Content $stderrLog -Raw) -ForegroundColor Red
        }
        if ($serverProcess -and -not $serverProcess.HasExited) {
            Stop-Process -Id $serverProcess.Id -Force -ErrorAction SilentlyContinue
        }
        throw "NestJS did not start. Check week2-api-test-server-error.log in the api folder."
    }
    Write-Host "NestJS started." -ForegroundColor Green
} else {
    Write-Host "Using the API server that is already running."
}

# Public read endpoints and query features
$genresResponse = Invoke-Api "GET" "/genres"
Check "GET /genres" $genresResponse 200
$booksResponse = Invoke-Api "GET" "/books"
Check "GET /books" $booksResponse 200

$pageResponse = Invoke-Api "GET" "/books?page=1&limit=2"
Check "Book pagination query" $pageResponse 200
if ($pageResponse.Status -eq 200 -and $pageResponse.Data.meta.limit -eq 2) {
    Write-Host "[PASS] Pagination returns the requested limit" -ForegroundColor Green
    $Passed++
} else {
    Write-Host "[FAIL] Pagination metadata does not show limit=2" -ForegroundColor Red
    $Failures++
}

$searchResponse = Invoke-Api "GET" "/books?search=Clean"
Check "Book title/author search query" $searchResponse 200

if ($genresResponse.Status -ne 200 -or -not $genresResponse.Data -or $genresResponse.Data.Count -lt 1) {
    Write-Host "Cannot continue: GET /genres did not return a genre to use in book tests." -ForegroundColor Red
    if ($startedHere -and $serverProcess -and -not $serverProcess.HasExited) {
        Stop-Process -Id $serverProcess.Id -Force -ErrorAction SilentlyContinue
    }
    exit 1
}
$genreId = [int]$genresResponse.Data[0].id
$stamp = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()

# Genre CRUD
$newGenre = @{
    name = "Verification Genre $stamp"
    slug = "verification-genre-$stamp"
}
$createGenreResponse = Invoke-Api "POST" "/genres" $newGenre
Check "Create genre" $createGenreResponse 201
if ($createGenreResponse.Status -eq 201) {
    $createdGenreId = [int]$createGenreResponse.Data.id
    Check "Read genre by ID" (Invoke-Api "GET" "/genres/$createdGenreId") 200
    Check "Update genre" (Invoke-Api "PATCH" "/genres/$createdGenreId" @{
        name = "Updated Verification Genre $stamp"
        slug = "updated-verification-genre-$stamp"
    }) 200
    Check "Delete genre" (Invoke-Api "DELETE" "/genres/$createdGenreId") 200
}

# Register and authenticate a patron
$patronEmail = "week2-verification-$stamp@example.com"
$patronPassword = "PatronTest123!"
$registerResponse = Invoke-Api "POST" "/auth/register" @{
    name = "Verification Patron"
    email = $patronEmail
    password = $patronPassword
}
Check "Register patron" $registerResponse 201

$patronLoginResponse = Invoke-Api "POST" "/auth/login" @{
    email = $patronEmail
    password = $patronPassword
}
Check "Login patron" $patronLoginResponse 201
$patronToken = $null
if ($patronLoginResponse.Status -eq 201) {
    $patronToken = [string]$patronLoginResponse.Data.access_token
    if ($patronToken) {
        Write-Host "[PASS] Patron login returns a JWT" -ForegroundColor Green
        $Passed++
    } else {
        Write-Host "[FAIL] Patron login did not return access_token" -ForegroundColor Red
        $Failures++
    }
}

# Librarian authentication
$librarianLoginResponse = Invoke-Api "POST" "/auth/login" @{
    email = $librarianEmail
    password = $librarianPassword
}
Check "Login librarian" $librarianLoginResponse 201
$librarianToken = $null
if ($librarianLoginResponse.Status -eq 201) {
    $librarianToken = [string]$librarianLoginResponse.Data.access_token
    if ($librarianLoginResponse.Data.user.role -eq "LIBRARIAN" -and $librarianToken) {
        Write-Host "[PASS] Librarian JWT identifies LIBRARIAN role" -ForegroundColor Green
        $Passed++
    } else {
        Write-Host "[FAIL] Librarian login did not return a LIBRARIAN user and JWT" -ForegroundColor Red
        $Failures++
    }
}

# DTO validation and auth failures
$invalidDtoResponse = Invoke-Api "POST" "/auth/register" @{
    name = "X"
    email = "not-an-email"
    password = "short"
}
Check "Invalid registration DTO is rejected" $invalidDtoResponse 400

$testBook = @{
    title = "Week 2 Verification Book $stamp"
    author = "API Verification"
    isbn = "VERIFY-$stamp"
    totalCopies = 2
    genreId = $genreId
}
Check "Book create without token is rejected" (Invoke-Api "POST" "/books" $testBook) 401
if ($patronToken) {
    Check "Patron cannot create a book" (Invoke-Api "POST" "/books" $testBook $patronToken) 403
}

# Librarian book CRUD
if ($librarianToken) {
    $createBookResponse = Invoke-Api "POST" "/books" $testBook $librarianToken
    Check "Librarian creates a book" $createBookResponse 201

    if ($createBookResponse.Status -eq 201) {
        $createdBookId = [int]$createBookResponse.Data.id
        Check "Read book by ID" (Invoke-Api "GET" "/books/$createdBookId") 200
        Check "Librarian updates a book" (Invoke-Api "PATCH" "/books/$createdBookId" @{
            totalCopies = 3
        } $librarianToken) 200
        Check "Librarian deletes a book" (Invoke-Api "DELETE" "/books/$createdBookId" $null $librarianToken) 200
    }
}

Write-Host "`nRESULT: $Passed passed; $Failures failed." -ForegroundColor Cyan

# Stop only the server process started by this script.
if ($startedHere -and $serverProcess -and -not $serverProcess.HasExited) {
    Stop-Process -Id $serverProcess.Id -Force -ErrorAction SilentlyContinue
    Write-Host "Stopped the temporary test server."
}

if ($Failures -gt 0) {
    Write-Host "Fix the failed checks before submitting." -ForegroundColor Yellow
    exit 1
}
Write-Host "All automated Week 2 API checks passed." -ForegroundColor Green
exit 0
