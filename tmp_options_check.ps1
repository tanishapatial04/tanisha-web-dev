try {
  $r = Invoke-WebRequest -Uri 'https://tanisha-web-dev.onrender.com/api/contact' -Method Options -ErrorAction Stop -UseBasicParsing
  Write-Host "Status: $($r.StatusCode) $($r.StatusDescription)"
  Write-Host "Headers:`n"
  $r.Headers.GetEnumerator() | ForEach-Object { Write-Host ("{0}: {1}" -f $_.Name, $_.Value) }
} catch {
  $err = $_.Exception.Response
  if ($err -ne $null) {
    Write-Host "Received error response headers:";
    $err.Headers.GetEnumerator() | ForEach-Object { Write-Host ("{0}: {1}" -f $_.Name, $_.Value) }
  } else {
    Write-Host "Request failed: $($_.Exception.Message)"
  }
}
