$base = 'http://localhost:4000'

function InvokeJson($Method, $Url, $Headers=$null, $Body=$null){
  try{
    if ($Body) {
      return Invoke-RestMethod -Uri $Url -Method $Method -Headers $Headers -ContentType 'application/json' -Body ($Body | ConvertTo-Json -Depth 6) -ErrorAction Stop
    } else {
      return Invoke-RestMethod -Uri $Url -Method $Method -Headers $Headers -ErrorAction Stop
    }
  } catch {
    Write-Host "Error calling $Method $Url : $($_.Exception.Message)"
    if ($_.Exception.Response) {
      try{
        $stream = $_.Exception.Response.GetResponseStream()
        $sr = New-Object System.IO.StreamReader($stream)
        $text = $sr.ReadToEnd()
        Write-Host $text
      } catch {}
    }
    return $null
  }
}

function TryPrint($Label, $Obj){
  Write-Host "`n== $Label =="
  if ($null -eq $Obj) { Write-Host "<no response>"; return }
  $Obj | ConvertTo-Json -Depth 6 | Write-Host
}

Write-Host "Starting smoke tests against $base"

# 1) root
$root = InvokeJson GET "$base/"
TryPrint "GET /" $root

# 2) admin login
$adminLogin = InvokeJson POST "$base/api/auth/login" $null @{ email = 'admin@example.com'; password = 'password' }
if ($null -eq $adminLogin) { Write-Host 'Admin login failed — aborting smoke tests.'; exit 1 }
$adminToken = $adminLogin.data.token
$ah = @{ Authorization = "Bearer $adminToken" }
TryPrint "POST /api/auth/login (admin)" $adminLogin

# 3) list users (admin)
$users = InvokeJson GET "$base/api/users" $ah
TryPrint "GET /api/users" $users
$firstUserId = $null
if ($null -ne $users -and $users.data.users.Count -gt 0) { $firstUserId = $users.data.users[0].id }

# 4) list records (admin)
$recs = InvokeJson GET "$base/api/records" $ah
TryPrint "GET /api/records" $recs
$firstRecId = $null
if ($null -ne $recs -and $recs.data.records.Count -gt 0) { $firstRecId = $recs.data.records[0]._id }

# 5) GET /api/users/:id
if ($firstUserId) {
  $u = InvokeJson GET "$base/api/users/$firstUserId" $ah
  TryPrint "GET /api/users/$firstUserId" $u
} else { Write-Host "Skipping GET /api/users/:id (no user id)" }

# 6) Create temporary user (unique email)
$ts = [int][double]::Parse((Get-Date -UFormat %s))
$tempEmail = "smoketest+$ts@example.com"
$createUser = InvokeJson POST "$base/api/auth/register" $null @{ name='Smoke Temp'; email=$tempEmail; password='password'; role='viewer' }
TryPrint "POST /api/auth/register (temp user)" $createUser

# find temp user id from users list
$users2 = InvokeJson GET "$base/api/users" $ah
$tempUser = $null
if ($null -ne $users2) { $tempUser = $users2.data.users | Where-Object { $_.email -eq $tempEmail } }
if ($tempUser) { $tempUserId = $tempUser.id; Write-Host "Found temp user id: $tempUserId" } else { Write-Host "Temp user not found in users list (may require admin creation)."; $tempUserId = $null }

# 7) PATCH user -> inactive -> active
if ($tempUserId) {
  $p1 = InvokeJson PATCH "$base/api/users/$tempUserId" $ah @{ status='inactive' }
  TryPrint "PATCH /api/users/$tempUserId (inactive)" $p1
  $p2 = InvokeJson PATCH "$base/api/users/$tempUserId" $ah @{ status='active' }
  TryPrint "PATCH /api/users/$tempUserId (active)" $p2
  $del = InvokeJson DELETE "$base/api/users/$tempUserId" $ah
  TryPrint "DELETE /api/users/$tempUserId" $del
}

# 8) Record endpoints
if ($firstRecId) {
  $r = InvokeJson GET "$base/api/records/$firstRecId" $ah
  TryPrint "GET /api/records/$firstRecId" $r

  $up = InvokeJson PUT "$base/api/records/$firstRecId" $ah @{ note = 'Updated by smoke test' }
  TryPrint "PUT /api/records/$firstRecId" $up

  $delr = InvokeJson DELETE "$base/api/records/$firstRecId" $ah
  TryPrint "DELETE /api/records/$firstRecId (soft-delete)" $delr

  $r2 = InvokeJson GET "$base/api/records/$firstRecId" $ah
  TryPrint "GET /api/records/$firstRecId (after delete)" $r2
} else { Write-Host "Skipping record checks (no record id)" }

# 9) Dashboard endpoints
$cat = InvokeJson GET "$base/api/dashboard/category-breakdown" $ah
TryPrint "GET /api/dashboard/category-breakdown" $cat

$recent = InvokeJson GET "$base/api/dashboard/recent-activity?limit=5" $ah
TryPrint "GET /api/dashboard/recent-activity?limit=5" $recent

$trends = InvokeJson GET "$base/api/dashboard/monthly-trends" $ah
TryPrint "GET /api/dashboard/monthly-trends" $trends

Write-Host "`nSmoke test finished"
