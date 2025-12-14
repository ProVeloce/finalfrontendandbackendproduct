# Simpler API Test Script with clear output
$BaseUrl = "http://localhost:8000"

Write-Output "=========================================="
Write-Output "   ProVeloce API Test Results"
Write-Output "=========================================="
Write-Output ""

# Helper function
function Test-API {
    param($Name, $Method, $Url, $Body, $Token)
    
    $headers = @{"Content-Type" = "application/json"}
    if ($Token) { $headers["Authorization"] = "Bearer $Token" }
    
    try {
        if ($Method -eq "GET") {
            $r = Invoke-WebRequest -Uri $Url -Method GET -Headers $headers -UseBasicParsing -ErrorAction Stop
        } else {
            $r = Invoke-WebRequest -Uri $Url -Method $Method -Headers $headers -Body $Body -UseBasicParsing -ErrorAction Stop
        }
        Write-Output "PASS [$($r.StatusCode)] $Name"
        return $r.Content | ConvertFrom-Json
    } catch {
        $code = $_.Exception.Response.StatusCode.value__
        Write-Output "FAIL [$code] $Name"
        return $null
    }
}

Write-Output "--- ROOT & HEALTH ---"
Test-API "Root" "GET" "$BaseUrl/"
Test-API "Health" "GET" "$BaseUrl/health"
Test-API "API Health" "GET" "$BaseUrl/api/health"

Write-Output ""
Write-Output "--- AUTHENTICATION ---"

# User Signup
$signupBody = '{"email":"testuser@example.com","name":"Test User","password":"Password123!"}'
$signup = Test-API "User Signup" "POST" "$BaseUrl/api/auth/user/signup" $signupBody
$userToken = $signup.access_token
$refreshToken = $signup.refresh_token
$userId = $signup.user._id

# User Login
$loginBody = '{"email":"testuser@example.com","password":"Password123!"}'
$login = Test-API "User Login" "POST" "$BaseUrl/api/auth/user/login" $loginBody
if ($login.access_token) { $userToken = $login.access_token }

# Expert Signup
$expertSignup = '{"email":"expert@example.com","name":"Test Expert","password":"Password123!","skills":["Python","FastAPI","ML"]}'
$expSign = Test-API "Expert Signup" "POST" "$BaseUrl/api/auth/expert/signup" $expertSignup
$expertToken = $expSign.access_token
$expertId = $expSign.user._id

# Expert Login
$expertLogin = '{"email":"expert@example.com","password":"Password123!"}'
$expLog = Test-API "Expert Login" "POST" "$BaseUrl/api/auth/expert/login" $expertLogin
if ($expLog.access_token) { $expertToken = $expLog.access_token }

# General Login
$genLogin = '{"email":"testuser@example.com","password":"Password123!"}'
Test-API "General Login" "POST" "$BaseUrl/api/auth/login" $genLogin

# Refresh Token
if ($refreshToken) {
    $refreshBody = "{`"refresh_token`":`"$refreshToken`"}"
    $ref = Test-API "Refresh Token" "POST" "$BaseUrl/api/auth/refresh" $refreshBody
    if ($ref.access_token) { $userToken = $ref.access_token; $refreshToken = $ref.refresh_token }
}

Write-Output ""
Write-Output "--- USERS ---"
Test-API "Get Profile" "GET" "$BaseUrl/api/users/profile" $null $userToken
Test-API "Get Me" "GET" "$BaseUrl/api/users/me" $null $userToken
$updateUser = '{"name":"Updated User"}'
Test-API "Update Profile" "PUT" "$BaseUrl/api/users/profile" $updateUser $userToken

Write-Output ""
Write-Output "--- EXPERTS ---"
Test-API "Get All Experts" "GET" "$BaseUrl/api/experts"
Test-API "Experts by Skill" "GET" "$BaseUrl/api/experts?skill=Python"
Test-API "Expert Me" "GET" "$BaseUrl/api/experts/me" $null $expertToken
$updateExp = '{"bio":"I am a Python expert","hourly_rate":50}'
Test-API "Update Expert" "PUT" "$BaseUrl/api/experts/me" $updateExp $expertToken
$skills = '{"skills":["Python","FastAPI","ML","Docker","AWS"]}'
Test-API "Update Skills" "PUT" "$BaseUrl/api/experts/skills" $skills $expertToken
Test-API "Recommended" "GET" "$BaseUrl/api/experts/recommended?task=Build+ML+model"

Write-Output ""
Write-Output "--- AI MATCHING ---"
$match = '{"task_description":"Build ML API","experts":[{"id":1,"name":"Alice","skills":["Python","ML"]},{"id":2,"name":"Bob","skills":["JavaScript"]}]}'
Test-API "AI Match" "POST" "$BaseUrl/api/match" $match
Test-API "Match from DB" "GET" "$BaseUrl/api/match/experts?task=python+ml"

Write-Output ""
Write-Output "--- TASKS ---"
$task = '{"title":"Build Dashboard","description":"Create analytics dashboard","category":"Web","budget":{"amount":500,"currency":"USD"},"deadline":"2025-02-01T00:00:00Z"}'
$taskRes = Test-API "Create Task" "POST" "$BaseUrl/api/tasks" $task $userToken
$taskId = $taskRes.task._id
Test-API "Get Tasks" "GET" "$BaseUrl/api/tasks" $null $userToken
if ($taskId) {
    Test-API "Get Task" "GET" "$BaseUrl/api/tasks/$taskId" $null $userToken
    $upTask = '{"title":"Updated Dashboard"}'
    Test-API "Update Task" "PUT" "$BaseUrl/api/tasks/$taskId" $upTask $userToken
}

Write-Output ""
Write-Output "--- CHAT ---"
if ($expertId) {
    $chat = "{`"participant_id`":`"$expertId`",`"chat_type`":`"user-expert`",`"title`":`"Project Chat`"}"
    $chatRes = Test-API "Create Chat" "POST" "$BaseUrl/api/chats/create" $chat $userToken
    $chatId = $chatRes.chat._id
}
Test-API "Get Chats" "GET" "$BaseUrl/api/chats/user" $null $userToken
if ($chatId) {
    Test-API "Get Chat" "GET" "$BaseUrl/api/chats/$chatId" $null $userToken
    $msg = '{"content":"Hello!","message_type":"text"}'
    Test-API "Send Message" "POST" "$BaseUrl/api/chats/$chatId/messages" $msg $userToken
    Test-API "Get Messages" "GET" "$BaseUrl/api/chats/$chatId/messages" $null $userToken
}

Write-Output ""
Write-Output "--- NOTIFICATIONS ---"
Test-API "Get Notifications" "GET" "$BaseUrl/api/notifications" $null $userToken
Test-API "Unread Count" "GET" "$BaseUrl/api/notifications/unread-count" $null $userToken
Test-API "Mark All Read" "POST" "$BaseUrl/api/notifications/read-all" $null $userToken

Write-Output ""
Write-Output "--- ADMIN (expect 403 without admin role) ---"
Test-API "Analytics" "GET" "$BaseUrl/api/admin/analytics" $null $userToken
Test-API "Users List" "GET" "$BaseUrl/api/admin/users" $null $userToken
Test-API "Experts List" "GET" "$BaseUrl/api/admin/experts" $null $userToken

Write-Output ""
Write-Output "--- LOGOUT ---"
if ($refreshToken) {
    $logout = "{`"refresh_token`":`"$refreshToken`"}"
    Test-API "Logout" "POST" "$BaseUrl/api/auth/logout" $logout $userToken
}

Write-Output ""
Write-Output "=========================================="
Write-Output "   TEST COMPLETE"
Write-Output "=========================================="
Write-Output "User Token: $($userToken.Substring(0,20))..."
Write-Output "Expert Token: $($expertToken.Substring(0,20))..."
Write-Output "User ID: $userId"
Write-Output "Expert ID: $expertId"
Write-Output "Task ID: $taskId"
Write-Output "Chat ID: $chatId"
