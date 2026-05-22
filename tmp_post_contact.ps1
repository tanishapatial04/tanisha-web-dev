$body = @{ name='Test'; email='me@example.com'; message='hello'; projectType='test' } | ConvertTo-Json
try {
  $r = Invoke-WebRequest -Uri 'https://tanisha-web-dev.onrender.com/api/contact' -Method Post -Body $body -ContentType 'application/json' -ErrorAction Stop
  Write-Host "Status: $($r.StatusCode) $($r.StatusDescription)"
  Write-Host "Content:`n$($r.Content)"
} catch {
  $err = $_.Exception.Response
  if ($err -ne $null) {
    $sr = New-Object System.IO.StreamReader($err.GetResponseStream())
    $text = $sr.ReadToEnd()
    Write-Host "HTTP Error:`n$text"
  } else {
    Write-Host "Request failed: $($_.Exception.Message)"
  }
}
