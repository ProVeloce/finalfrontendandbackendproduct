# ========================================
# ProVeloce Microservices - Automated API Testing
# ========================================
# This script tests all API endpoints across all microservices
# ========================================

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  ProVeloce API Testing Suite" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$testResults = @{
    Total = 0
    Passed = 0
    Failed = 0
    Errors = @()
}

function Test-Endpoint {
    param(
        [string]$Name,
        [string]$Method,
        [string]$Url,
        [hashtable]$Headers = @{},
        [string]$Body = $null,
        [int]$ExpectedStatus = 200
    )
    
    $testResults.Total++
    
    try {
        $params = @{
            Uri = $Url
            Method = $Method
            Headers = $Headers
            ErrorAction = 'Stop'
        }
        
        if ($Body) {
            $params.Body = $Body
            $params.ContentType = "application/json"
        }
        
        $response = Invoke-WebRequest @params
        
        if ($response.StatusCode -eq $ExpectedStatus) {
            Write-Host "  ✓ $Name" -ForegroundColor Green
            $testResults.Passed++
            return $true
        } else {
            Write-Host "  ✗ $Name (Expected $ExpectedStatus, got $($response.StatusCode))" -ForegroundColor Red
            $testResults.Failed++
            $testResults.Errors += "$Name: Expected $ExpectedStatus, got $($response.StatusCode)"
            return $false
        }
    } catch {
        $statusCode = $_.Exception.Response.StatusCode.value__
        if ($statusCode -eq $ExpectedStatus) {
            Write-Host "  ✓ $Name" -ForegroundColor Green
            $testResults.Passed++
            return $true
        } else {
            Write-Host "  ✗ $Name (Expected $ExpectedStatus, got $statusCode)" -ForegroundColor Red
            $testResults.Failed++
            $testResults.Errors += "$Name: Expected $ExpectedStatus, got $statusCode"
            return $false
        }
    }
}

# ========================================
# Module1 - Auth Service Tests
# ========================================
Write-Host "Testing Module1 (Auth Service) - Port 5001..." -ForegroundColor Yellow

Test-Endpoint -Name "Health Check" -Method "GET" -Url "http://localhost:5001/api/health"

# Note: These tests require MongoDB and may fail if not set up
Write-Host "  (Auth endpoints require MongoDB - skipping detailed tests)" -ForegroundColor Gray

# ========================================
# Module-2 - Matching Service Tests
# ========================================
Write-Host ""
Write-Host "Testing Module-2 (Matching Service) - Port 5002..." -ForegroundColor Yellow

Test-Endpoint -Name "Health Check" -Method "GET" -Url "http://localhost:5002/api/health"
Test-Endpoint -Name "Get All Experts" -Method "GET" -Url "http://localhost:5002/api/experts"
Test-Endpoint -Name "Get Experts by Skill" -Method "GET" -Url "http://localhost:5002/api/experts?skill=python"
Test-Endpoint -Name "Get Recommended Experts" -Method "GET" -Url "http://localhost:5002/api/experts/recommended?task=build%20API"
Test-Endpoint -Name "Get Expert by ID" -Method "GET" -Url "http://localhost:5002/api/experts/1"

# Test Match endpoint
$matchBody = @{
    task_description = "Build a REST API with Python"
    experts = @(
        @{
            id = 1
            name = "Test Expert"
            skills = @("Python", "FastAPI")
            experience = "5 years"
            availability = $true
        }
    )
} | ConvertTo-Json -Depth 10

Test-Endpoint -Name "Match Experts" -Method "POST" -Url "http://localhost:5002/api/match" -Body $matchBody

# ========================================
# Module-2 AI Engine - FastAPI Tests
# ========================================
Write-Host ""
Write-Host "Testing Module-2 AI Engine (FastAPI) - Port 8001..." -ForegroundColor Yellow

Test-Endpoint -Name "Health Check" -Method "GET" -Url "http://localhost:8001/health"
Test-Endpoint -Name "Root Endpoint" -Method "GET" -Url "http://localhost:8001/"

# Test Match endpoint
$aiMatchBody = @{
    task_description = "Build a REST API"
    experts = @(
        @{
            id = 1
            name = "Expert 1"
            skills = @("Python")
            experience = "5 years"
            availability = $true
        }
    )
} | ConvertTo-Json -Depth 10

Test-Endpoint -Name "AI Match Endpoint" -Method "POST" -Url "http://localhost:8001/match" -Body $aiMatchBody

# ========================================
# Module-5 - Admin + Chat Service Tests
# ========================================
Write-Host ""
Write-Host "Testing Module-5 (Admin + Chat Service) - Port 5003..." -ForegroundColor Yellow

Test-Endpoint -Name "Health Check" -Method "GET" -Url "http://localhost:5003/health"
Test-Endpoint -Name "Root Endpoint" -Method "GET" -Url "http://localhost:5003/"

# Note: These tests require MongoDB and authentication
Write-Host "  (Admin/Chat endpoints require MongoDB and auth - skipping detailed tests)" -ForegroundColor Gray

# ========================================
# Summary
# ========================================
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Test Results Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Total Tests:  $($testResults.Total)" -ForegroundColor White
Write-Host "Passed:       $($testResults.Passed)" -ForegroundColor Green
Write-Host "Failed:       $($testResults.Failed)" -ForegroundColor Red
Write-Host ""

if ($testResults.Failed -gt 0) {
    Write-Host "Failed Tests:" -ForegroundColor Red
    foreach ($error in $testResults.Errors) {
        Write-Host "  • $error" -ForegroundColor Yellow
    }
    Write-Host ""
}

$successRate = [math]::Round(($testResults.Passed / $testResults.Total) * 100, 2)
Write-Host "Success Rate: $successRate%" -ForegroundColor $(if ($successRate -ge 80) { "Green" } else { "Yellow" })
Write-Host ""

if ($testResults.Failed -eq 0) {
    Write-Host "🎉 All tests passed!" -ForegroundColor Green
} else {
    Write-Host "⚠️  Some tests failed. Check service status and MongoDB connection." -ForegroundColor Yellow
}

Write-Host ""




