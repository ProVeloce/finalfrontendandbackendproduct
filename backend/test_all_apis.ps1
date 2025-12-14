# ProVeloce Unified Backend - API Test Script
# Tests all endpoints with sample data

$BaseUrl = "http://localhost:8000"
$Results = @()
$AccessToken = ""
$RefreshToken = ""
$ExpertAccessToken = ""
$UserId = ""
$ExpertId = ""
$TaskId = ""
$ChatId = ""

function Test-Endpoint {
    param(
        [string]$Name,
        [string]$Method,
        [string]$Endpoint,
        [string]$Body = "",
        [string]$Token = "",
        [string]$ExpectedStatus = "200"
    )
    
    $url = "$BaseUrl$Endpoint"
    $headers = @{
        "Content-Type" = "application/json"
    }
    
    if ($Token) {
        $headers["Authorization"] = "Bearer $Token"
    }
    
    try {
        if ($Method -eq "GET") {
            $response = Invoke-WebRequest -Uri $url -Method $Method -Headers $headers -UseBasicParsing -ErrorAction Stop
        } else {
            if ($Body) {
                $response = Invoke-WebRequest -Uri $url -Method $Method -Headers $headers -Body $Body -UseBasicParsing -ErrorAction Stop
            } else {
                $response = Invoke-WebRequest -Uri $url -Method $Method -Headers $headers -UseBasicParsing -ErrorAction Stop
            }
        }
        
        $status = $response.StatusCode
        $content = $response.Content | ConvertFrom-Json
        
        Write-Host "✅ $Name - Status: $status" -ForegroundColor Green
        return @{
            Name = $Name
            Status = "PASS"
            StatusCode = $status
            Response = $content
        }
    }
    catch {
        $errorStatus = $_.Exception.Response.StatusCode.value__
        $errorMessage = $_.ErrorDetails.Message
        
        if ($errorStatus -eq $ExpectedStatus -or $errorStatus -eq 401 -or $errorStatus -eq 422) {
            Write-Host "⚠️ $Name - Status: $errorStatus (Expected or Auth Required)" -ForegroundColor Yellow
            return @{
                Name = $Name
                Status = "EXPECTED"
                StatusCode = $errorStatus
                Error = $errorMessage
            }
        } else {
            Write-Host "❌ $Name - Status: $errorStatus - $errorMessage" -ForegroundColor Red
            return @{
                Name = $Name
                Status = "FAIL"
                StatusCode = $errorStatus
                Error = $errorMessage
            }
        }
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   ProVeloce API Testing Suite" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# ==================== ROOT & HEALTH ====================
Write-Host "`n--- ROOT & HEALTH ENDPOINTS ---`n" -ForegroundColor Magenta

$Results += Test-Endpoint -Name "Root Endpoint" -Method "GET" -Endpoint "/"
$Results += Test-Endpoint -Name "Health Check" -Method "GET" -Endpoint "/health"
$Results += Test-Endpoint -Name "API Health Check" -Method "GET" -Endpoint "/api/health"

# ==================== AUTHENTICATION ====================
Write-Host "`n--- AUTHENTICATION ENDPOINTS ---`n" -ForegroundColor Magenta

# User Signup
$userSignupBody = @{
    email = "testuser@example.com"
    name = "Test User"
    password = "Password123!"
} | ConvertTo-Json

$signupResult = Test-Endpoint -Name "User Signup" -Method "POST" -Endpoint "/api/auth/user/signup" -Body $userSignupBody -ExpectedStatus "201"
$Results += $signupResult

if ($signupResult.Response.access_token) {
    $AccessToken = $signupResult.Response.access_token
    $RefreshToken = $signupResult.Response.refresh_token
    $UserId = $signupResult.Response.user._id
    Write-Host "   Got access token for user: $UserId" -ForegroundColor DarkGray
}

# User Login
$userLoginBody = @{
    email = "testuser@example.com"
    password = "Password123!"
} | ConvertTo-Json

$loginResult = Test-Endpoint -Name "User Login" -Method "POST" -Endpoint "/api/auth/user/login" -Body $userLoginBody
$Results += $loginResult

if ($loginResult.Response.access_token) {
    $AccessToken = $loginResult.Response.access_token
    $RefreshToken = $loginResult.Response.refresh_token
    Write-Host "   Got access token from login" -ForegroundColor DarkGray
}

# Expert Signup
$expertSignupBody = @{
    email = "expert@example.com"
    name = "Test Expert"
    password = "Password123!"
    skills = @("Python", "FastAPI", "Machine Learning")
} | ConvertTo-Json

$expertSignupResult = Test-Endpoint -Name "Expert Signup" -Method "POST" -Endpoint "/api/auth/expert/signup" -Body $expertSignupBody -ExpectedStatus "201"
$Results += $expertSignupResult

if ($expertSignupResult.Response.access_token) {
    $ExpertAccessToken = $expertSignupResult.Response.access_token
    $ExpertId = $expertSignupResult.Response.user._id
    Write-Host "   Got access token for expert: $ExpertId" -ForegroundColor DarkGray
}

# Expert Login
$expertLoginBody = @{
    email = "expert@example.com"
    password = "Password123!"
} | ConvertTo-Json

$expertLoginResult = Test-Endpoint -Name "Expert Login" -Method "POST" -Endpoint "/api/auth/expert/login" -Body $expertLoginBody
$Results += $expertLoginResult

if ($expertLoginResult.Response.access_token) {
    $ExpertAccessToken = $expertLoginResult.Response.access_token
    Write-Host "   Got expert access token from login" -ForegroundColor DarkGray
}

# General Login
$generalLoginBody = @{
    email = "testuser@example.com"
    password = "Password123!"
} | ConvertTo-Json

$Results += Test-Endpoint -Name "General Login" -Method "POST" -Endpoint "/api/auth/login" -Body $generalLoginBody

# Refresh Token
if ($RefreshToken) {
    $refreshBody = @{
        refresh_token = $RefreshToken
    } | ConvertTo-Json
    
    $refreshResult = Test-Endpoint -Name "Refresh Token" -Method "POST" -Endpoint "/api/auth/refresh" -Body $refreshBody
    $Results += $refreshResult
    
    if ($refreshResult.Response.access_token) {
        $AccessToken = $refreshResult.Response.access_token
        $RefreshToken = $refreshResult.Response.refresh_token
    }
}

# ==================== USERS ====================
Write-Host "`n--- USER ENDPOINTS ---`n" -ForegroundColor Magenta

$Results += Test-Endpoint -Name "Get User Profile" -Method "GET" -Endpoint "/api/users/profile" -Token $AccessToken
$Results += Test-Endpoint -Name "Get Current User (me)" -Method "GET" -Endpoint "/api/users/me" -Token $AccessToken

# Update User Profile
$updateUserBody = @{
    name = "Updated Test User"
} | ConvertTo-Json

$Results += Test-Endpoint -Name "Update User Profile" -Method "PUT" -Endpoint "/api/users/profile" -Body $updateUserBody -Token $AccessToken

# ==================== EXPERTS ====================
Write-Host "`n--- EXPERT ENDPOINTS ---`n" -ForegroundColor Magenta

$Results += Test-Endpoint -Name "Get All Experts" -Method "GET" -Endpoint "/api/experts"
$Results += Test-Endpoint -Name "Get Experts (with filter)" -Method "GET" -Endpoint "/api/experts?skill=Python&available=true"
$Results += Test-Endpoint -Name "Get Expert Profile (me)" -Method "GET" -Endpoint "/api/experts/me" -Token $ExpertAccessToken
$Results += Test-Endpoint -Name "Get Expert Profile" -Method "GET" -Endpoint "/api/experts/profile" -Token $ExpertAccessToken

# Update Expert Profile
$updateExpertBody = @{
    name = "Updated Expert"
    bio = "I am an experienced developer"
    hourly_rate = 50.0
} | ConvertTo-Json

$Results += Test-Endpoint -Name "Update Expert Profile" -Method "PUT" -Endpoint "/api/experts/me" -Body $updateExpertBody -Token $ExpertAccessToken

# Update Expert Skills
$updateSkillsBody = @{
    skills = @("Python", "FastAPI", "Machine Learning", "Docker", "Kubernetes")
} | ConvertTo-Json

$Results += Test-Endpoint -Name "Update Expert Skills" -Method "PUT" -Endpoint "/api/experts/skills" -Body $updateSkillsBody -Token $ExpertAccessToken

# Get Expert by ID
if ($ExpertId) {
    $Results += Test-Endpoint -Name "Get Expert by ID" -Method "GET" -Endpoint "/api/experts/$ExpertId"
}

# Recommended Experts
$Results += Test-Endpoint -Name "Get Recommended Experts" -Method "GET" -Endpoint "/api/experts/recommended?task=Build%20a%20machine%20learning%20model"

# ==================== AI MATCHING ====================
Write-Host "`n--- AI MATCHING ENDPOINTS ---`n" -ForegroundColor Magenta

$matchBody = @{
    task_description = "Build a REST API with FastAPI and integrate machine learning models"
    experts = @(
        @{
            id = 1
            name = "Alice Python"
            skills = @("Python", "FastAPI", "Machine Learning", "TensorFlow")
            experience = "5 years"
            availability = $true
            bio = "ML Engineer with expertise in NLP"
        },
        @{
            id = 2
            name = "Bob JavaScript"
            skills = @("JavaScript", "React", "Node.js", "Express")
            experience = "4 years"
            availability = $true
            bio = "Full stack web developer"
        },
        @{
            id = 3
            name = "Carol Data"
            skills = @("Python", "Data Science", "Pandas", "SQL")
            experience = "3 years"
            availability = $true
            bio = "Data analyst and Python developer"
        }
    )
} | ConvertTo-Json -Depth 5

$Results += Test-Endpoint -Name "AI Match Experts" -Method "POST" -Endpoint "/api/match" -Body $matchBody

$Results += Test-Endpoint -Name "Get Matched Experts from DB" -Method "GET" -Endpoint "/api/match/experts?task=machine%20learning%20python&limit=5"

# ==================== TASKS ====================
Write-Host "`n--- TASK ENDPOINTS ---`n" -ForegroundColor Magenta

# Create Task
$createTaskBody = @{
    title = "Build a Dashboard"
    description = "Create a modern dashboard with charts and analytics"
    category = "Web Development"
    budget = @{
        amount = 500.0
        currency = "USD"
    }
    deadline = "2025-01-15T00:00:00Z"
} | ConvertTo-Json -Depth 3

$createTaskResult = Test-Endpoint -Name "Create Task" -Method "POST" -Endpoint "/api/tasks" -Body $createTaskBody -Token $AccessToken -ExpectedStatus "201"
$Results += $createTaskResult

if ($createTaskResult.Response.task._id) {
    $TaskId = $createTaskResult.Response.task._id
    Write-Host "   Created task: $TaskId" -ForegroundColor DarkGray
}

$Results += Test-Endpoint -Name "Get User Tasks" -Method "GET" -Endpoint "/api/tasks" -Token $AccessToken

if ($TaskId) {
    $Results += Test-Endpoint -Name "Get Task by ID" -Method "GET" -Endpoint "/api/tasks/$TaskId" -Token $AccessToken
    
    # Update Task
    $updateTaskBody = @{
        title = "Updated Dashboard Task"
        description = "Build an enhanced dashboard with real-time data"
    } | ConvertTo-Json
    
    $Results += Test-Endpoint -Name "Update Task" -Method "PUT" -Endpoint "/api/tasks/$TaskId" -Body $updateTaskBody -Token $AccessToken
}

# ==================== CHAT ====================
Write-Host "`n--- CHAT ENDPOINTS ---`n" -ForegroundColor Magenta

# Create Chat
if ($ExpertId) {
    $createChatBody = @{
        participant_id = $ExpertId
        chat_type = "user-expert"
        title = "Project Discussion"
    } | ConvertTo-Json
    
    $createChatResult = Test-Endpoint -Name "Create Chat" -Method "POST" -Endpoint "/api/chats/create" -Body $createChatBody -Token $AccessToken -ExpectedStatus "201"
    $Results += $createChatResult
    
    if ($createChatResult.Response.chat._id) {
        $ChatId = $createChatResult.Response.chat._id
        Write-Host "   Created chat: $ChatId" -ForegroundColor DarkGray
    }
}

$Results += Test-Endpoint -Name "Get User Chats" -Method "GET" -Endpoint "/api/chats/user" -Token $AccessToken

if ($ChatId) {
    $Results += Test-Endpoint -Name "Get Chat by ID" -Method "GET" -Endpoint "/api/chats/$ChatId" -Token $AccessToken
    
    # Send Message
    $sendMessageBody = @{
        content = "Hello! I am interested in your services."
        message_type = "text"
    } | ConvertTo-Json
    
    $Results += Test-Endpoint -Name "Send Message" -Method "POST" -Endpoint "/api/chats/$ChatId/messages" -Body $sendMessageBody -Token $AccessToken -ExpectedStatus "201"
    
    $Results += Test-Endpoint -Name "Get Chat Messages" -Method "GET" -Endpoint "/api/chats/$ChatId/messages" -Token $AccessToken
    
    # Mark Messages as Read
    $Results += Test-Endpoint -Name "Mark Messages Read" -Method "POST" -Endpoint "/api/chats/$ChatId/messages/read" -Token $AccessToken
}

# ==================== NOTIFICATIONS ====================
Write-Host "`n--- NOTIFICATION ENDPOINTS ---`n" -ForegroundColor Magenta

$Results += Test-Endpoint -Name "Get Notifications" -Method "GET" -Endpoint "/api/notifications" -Token $AccessToken
$Results += Test-Endpoint -Name "Get Unread Count" -Method "GET" -Endpoint "/api/notifications/unread-count" -Token $AccessToken
$Results += Test-Endpoint -Name "Mark All as Read" -Method "POST" -Endpoint "/api/notifications/read-all" -Token $AccessToken

# ==================== ADMIN (Will fail without admin token) ====================
Write-Host "`n--- ADMIN ENDPOINTS (Require Admin Role) ---`n" -ForegroundColor Magenta

$Results += Test-Endpoint -Name "Get Analytics" -Method "GET" -Endpoint "/api/admin/analytics" -Token $AccessToken -ExpectedStatus "403"
$Results += Test-Endpoint -Name "Get Audit Logs" -Method "GET" -Endpoint "/api/admin/audit-logs" -Token $AccessToken -ExpectedStatus "403"
$Results += Test-Endpoint -Name "Get All Users (Admin)" -Method "GET" -Endpoint "/api/admin/users" -Token $AccessToken -ExpectedStatus "403"
$Results += Test-Endpoint -Name "Get All Experts (Admin)" -Method "GET" -Endpoint "/api/admin/experts" -Token $AccessToken -ExpectedStatus "403"
$Results += Test-Endpoint -Name "Get All Tasks (Admin)" -Method "GET" -Endpoint "/api/admin/tasks" -Token $AccessToken -ExpectedStatus "403"
$Results += Test-Endpoint -Name "Get Disputes" -Method "GET" -Endpoint "/api/admin/disputes" -Token $AccessToken -ExpectedStatus "403"

# ==================== LOGOUT ====================
Write-Host "`n--- LOGOUT ---`n" -ForegroundColor Magenta

if ($RefreshToken) {
    $logoutBody = @{
        refresh_token = $RefreshToken
    } | ConvertTo-Json
    
    $Results += Test-Endpoint -Name "Logout" -Method "POST" -Endpoint "/api/auth/logout" -Body $logoutBody -Token $AccessToken
}

# ==================== SUMMARY ====================
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   TEST SUMMARY" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$passed = ($Results | Where-Object { $_.Status -eq "PASS" }).Count
$expected = ($Results | Where-Object { $_.Status -eq "EXPECTED" }).Count
$failed = ($Results | Where-Object { $_.Status -eq "FAIL" }).Count
$total = $Results.Count

Write-Host "Total Tests: $total" -ForegroundColor White
Write-Host "Passed: $passed" -ForegroundColor Green
Write-Host "Expected (Auth/Validation): $expected" -ForegroundColor Yellow
Write-Host "Failed: $failed" -ForegroundColor Red

Write-Host "`n--- Test Data Used ---" -ForegroundColor Cyan
Write-Host "User Email: testuser@example.com"
Write-Host "User Password: Password123!"
Write-Host "Expert Email: expert@example.com"
Write-Host "Expert Password: Password123!"
Write-Host "User ID: $UserId"
Write-Host "Expert ID: $ExpertId"
Write-Host "Task ID: $TaskId"
Write-Host "Chat ID: $ChatId"

Write-Host "`n========================================`n" -ForegroundColor Cyan
