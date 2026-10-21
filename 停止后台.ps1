$ErrorActionPreference = 'SilentlyContinue'
$pidFile = Join-Path $PSScriptRoot 'server\data\server.pid'
if (-not (Test-Path -LiteralPath $pidFile)) {
  Write-Host '后台目前没有运行。'
  exit 0
}
$serverPid = [int](Get-Content -LiteralPath $pidFile -Raw)
$process = Get-CimInstance Win32_Process -Filter "ProcessId = $serverPid" -ErrorAction SilentlyContinue
if ($process -and ($process.Name -ne 'node.exe' -or $process.CommandLine -notmatch 'src[/\\]server\.mjs')) {
  Write-Host '进程与观象后台不匹配，未停止其他程序。'
  exit 1
}
if ($process) {
  Stop-Process -Id $serverPid
  Write-Host '观象后台已停止。' -ForegroundColor Green
} else {
  Write-Host '后台目前没有运行。'
}
Remove-Item -LiteralPath $pidFile -Force -ErrorAction SilentlyContinue
