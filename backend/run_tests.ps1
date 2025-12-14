# Complete API Test - Step by Step
$BaseUrl = "http://localhost:8000"

function Call-API {
    param($Method, $Endpoint, $Body, $Token)
    $headers = @{"Content-Type" = "application/json"}
    if ($Token) { $headers["Authorization"] = "Bearer $Token" }
    
    try {
        if ($Method -eq "GET") {
            $r = Invoke-WebRequest -Uri "$BaseUrl$Endpoint" -Method GET -Headers $headers -UseBasicParsing
        } else {
            $r = Invoke-WebRequest -Uri "$BaseUrl$Endpoint" -Method $Method -Headers $headers -Body $Body -UseBasicParsing
        }
        return @{Status=$r.StatusCode; Data=($r.Content | ConvertFrom-Json)}
    } catch {
        return @{Status=$_.Exception.Response.StatusCode.value__; Error=$_.ErrorDetails.Message}
    }
}

Write-Output "=========================================="
Write-Output "  PROVELOCE UNIFIED BACKEND API TESTS"
Write-Output "=========================================="

# 1. Root & Health
Write-Output "`n[1] ROOT & HEALTH"
$r = Call-API "GET" "/"
Write-Output "  GET / : $($r.Status)"

$r = Call-API "GET" "/health"
Write-Output "  GET /health : $($r.Status) - DB: $($r.Data.database)"

# 2. User Signup
Write-Output "`n[2] USER AUTHENTICATION"
$signup = Call-API "POST" "/api/auth/user/signup" '{"email":"testuser@proveloce.com","name":"Test User","password":"SecurePass123!"}'
Write-Output "  POST /api/auth/user/signup : $($signup.Status)"
$userToken = $signup.Data.access_token
$refreshToken = $signup.Data.refresh_token
$userId = $signup.Data.user._id

# 3. User Login
$login = Call-API "POST" "/api/auth/user/login" '{"email":"testuser@proveloce.com","password":"SecurePass123!"}'
Write-Output "  POST /api/auth/user/login : $($login.Status)"
if ($login.Data.access_token) { $userToken = $login.Data.access_token }

# 4. Expert Signup
Write-Output "`n[3] EXPERT AUTHENTICATION"
$expSignup = Call-API "POST" "/api/auth/expert/signup" '{"email":"expert@proveloce.com","name":"Expert User","password":"SecurePass123!","skills":["Python","FastAPI","ML"]}'
Write-Output "  POST /api/auth/expert/signup : $($expSignup.Status)"
$expertToken = $expSignup.Data.access_token
$expertId = $expSignup.Data.user._id

# 5. Expert Login
$expLogin = Call-API "POST" "/api/auth/expert/login" '{"email":"expert@proveloce.com","password":"SecurePass123!"}'
Write-Output "  POST /api/auth/expert/login : $($expLogin.Status)"
if ($expLogin.Data.access_token) { $expertToken = $expLogin.Data.access_token }

# 6. Refresh Token
if ($refreshToken) {
    $refresh = Call-API "POST" "/api/auth/refresh" "{`"refresh_token`":`"$refreshToken`"}"
    Write-Output "  POST /api/auth/refresh : $($refresh.Status)"
    if ($refresh.Data.access_token) { 
        $userToken = $refresh.Data.access_token 
        $refreshToken = $refresh.Data.refresh_token
    }
}

# 7. User Profile
Write-Output "`n[4] USER ENDPOINTS"
$r = Call-API "GET" "/api/users/me" $null $userToken
Write-Output "  GET /api/users/me : $($r.Status)"

$r = Call-API "GET" "/api/users/profile" $null $userToken
Write-Output "  GET /api/users/profile : $($r.Status)"

$r = Call-API "PUT" "/api/users/profile" '{"name":"Updated User Name"}' $userToken
Write-Output "  PUT /api/users/profile : $($r.Status)"

# 8. Expert Profile
Write-Output "`n[5] EXPERT ENDPOINTS"
$r = Call-API "GET" "/api/experts"
Write-Output "  GET /api/experts : $($r.Status) - Count: $($r.Data.count)"

$r = Call-API "GET" "/api/experts/me" $null $expertToken
Write-Output "  GET /api/experts/me : $($r.Status)"

$r = Call-API "PUT" "/api/experts/me" '{"bio":"Experienced Python developer","hourly_rate":75}' $expertToken
Write-Output "  PUT /api/experts/me : $($r.Status)"

$r = Call-API "PUT" "/api/experts/skills" '{"skills":["Python","FastAPI","ML","Docker","AWS"]}' $expertToken
Write-Output "  PUT /api/experts/skills : $($r.Status)"

$r = Call-API "GET" "/api/experts/recommended?task=Build+machine+learning+API"
Write-Output "  GET /api/experts/recommended : $($r.Status)"

# 9. AI Matching
Write-Output "`n[6] AI MATCHING"
$matchBody = '{"task_description":"Build a Python REST API with FastAPI","experts":[{"id":1,"name":"Alice","skills":["Python","FastAPI"]},{"id":2,"name":"Bob","skills":["JavaScript"]}]}'
$r = Call-API "POST" "/api/match" $matchBody
Write-Output "  POST /api/match : $($r.Status) - Matches: $($r.Data.count)"

$r = Call-API "GET" "/api/match/experts?task=python+fastapi"
Write-Output "  GET /api/match/experts : $($r.Status)"

# 10. Tasks
Write-Output "`n[7] TASK ENDPOINTS"
$taskBody = '{"title":"Build Dashboard","description":"Create analytics dashboard","category":"Web Development","budget":{"amount":1500,"currency":"USD"},"deadline":"2025-03-01T00:00:00Z"}'
$taskCreate = Call-API "POST" "/api/tasks" $taskBody $userToken
Write-Output "  POST /api/tasks : $($taskCreate.Status)"
$taskId = $taskCreate.Data.task._id

$r = Call-API "GET" "/api/tasks" $null $userToken
Write-Output "  GET /api/tasks : $($r.Status) - Count: $($r.Data.count)"

if ($taskId) {
    $r = Call-API "GET" "/api/tasks/$taskId" $null $userToken
    Write-Output "  GET /api/tasks/{id} : $($r.Status)"
    
    $r = Call-API "PUT" "/api/tasks/$taskId" '{"title":"Updated Dashboard Project"}' $userToken
    Write-Output "  PUT /api/tasks/{id} : $($r.Status)"
}

# 11. Chat
Write-Output "`n[8] CHAT ENDPOINTS"
if ($expertId) {
    $chatBody = "{`"participant_id`":`"$expertId`",`"chat_type`":`"user-expert`",`"title`":`"Project Discussion`"}"
    $chatCreate = Call-API "POST" "/api/chats/create" $chatBody $userToken
    Write-Output "  POST /api/chats/create : $($chatCreate.Status)"
    $chatId = $chatCreate.Data.chat._id
}

$r = Call-API "GET" "/api/chats/user" $null $userToken
Write-Output "  GET /api/chats/user : $($r.Status)"

if ($chatId) {
    $r = Call-API "GET" "/api/chats/$chatId" $null $userToken
    Write-Output "  GET /api/chats/{id} : $($r.Status)"
    
    $msgBody = '{"content":"Hello! I need help with my project.","message_type":"text"}'
    $r = Call-API "POST" "/api/chats/$chatId/messages" $msgBody $userToken
    Write-Output "  POST /api/chats/{id}/messages : $($r.Status)"
    
    $r = Call-API "GET" "/api/chats/$chatId/messages" $null $userToken
    Write-Output "  GET /api/chats/{id}/messages : $($r.Status)"
}

# 12. Notifications
Write-Output "`n[9] NOTIFICATION ENDPOINTS"
$r = Call-API "GET" "/api/notifications" $null $userToken
Write-Output "  GET /api/notifications : $($r.Status)"

$r = Call-API "GET" "/api/notifications/unread-count" $null $userToken
Write-Output "  GET /api/notifications/unread-count : $($r.Status) - Count: $($r.Data.count)"

$r = Call-API "POST" "/api/notifications/read-all" $null $userToken
Write-Output "  POST /api/notifications/read-all : $($r.Status)"

# 13. Admin (expect 403)
Write-Output "`n[10] ADMIN ENDPOINTS (expect 403 - not admin)"
$r = Call-API "GET" "/api/admin/analytics" $null $userToken
Write-Output "  GET /api/admin/analytics : $($r.Status) (expected 403)"

$r = Call-API "GET" "/api/admin/users" $null $userToken
Write-Output "  GET /api/admin/users : $($r.Status) (expected 403)"

# 14. Logout
Write-Output "`n[11] LOGOUT"
if ($refreshToken) {
    $logoutBody = "{`"refresh_token`":`"$refreshToken`"}"
    $r = Call-API "POST" "/api/auth/logout" $logoutBody $userToken
    Write-Output "  POST /api/auth/logout : $($r.Status)"
}

Write-Output "`n=========================================="
Write-Output "  TEST COMPLETE!"
Write-Output "=========================================="
Write-Output "User ID: $userId"
Write-Output "Expert ID: $expertId"
Write-Output "Task ID: $taskId"
Write-Output "Chat ID: $chatId"
