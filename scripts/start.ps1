$learningRoot = Split-Path -Parent $PSScriptRoot
$learningUrl = 'http://127.0.0.1:4173'
try { $learningReady = (Invoke-RestMethod "$learningUrl/api/health" -TimeoutSec 2).application -eq 'c-underground' } catch { $learningReady = $false }
if (-not $learningReady) {
    $nodeCommand = (Get-Command node.exe -ErrorAction Stop).Source
    Start-Process -FilePath $nodeCommand -ArgumentList @('server.cjs') -WorkingDirectory $learningRoot -WindowStyle Hidden
    for ($learningWait = 0; $learningWait -lt 25; $learningWait++) {
        Start-Sleep -Milliseconds 200
        try { if ((Invoke-RestMethod "$learningUrl/api/health" -TimeoutSec 1).application -eq 'c-underground') { break } } catch {}
    }
}
Start-Process $learningUrl
