param([switch]$CheckOnly)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$url = 'http://127.0.0.1:4187/'
$log = Join-Path $PSScriptRoot 'output\startup.log'
function Test-App {
    try {
        $response = Invoke-WebRequest -Uri $url -TimeoutSec 2 -UseBasicParsing
        return $response.Content.Contains('<title>PUZZLE GRAND TOUR</title>')
    } catch { return $false }
}
try {
    if (-not (Test-App)) {
        $nodeCommand = Get-Command node -ErrorAction SilentlyContinue
        $nodeExe = if ($nodeCommand) { $nodeCommand.Source } else { '' }
        if (-not $nodeExe) {
            $nodeExe = (Get-Content -LiteralPath (Join-Path $PSScriptRoot 'node-path.txt') -Raw).Trim()
        }
        if (-not (Test-Path -LiteralPath $nodeExe)) { throw 'Node.js が見つかりません。起動環境の修復が必要です。' }
        $serverPath = Join-Path $PSScriptRoot 'server.mjs'
        Start-Process -FilePath $nodeExe -ArgumentList ('"' + $serverPath + '"') -WorkingDirectory $PSScriptRoot -WindowStyle Hidden -RedirectStandardError (Join-Path $PSScriptRoot 'output\server-error.log') -RedirectStandardOutput (Join-Path $PSScriptRoot 'output\server.log')
        for ($attempt = 0; $attempt -lt 10; $attempt++) {
            Start-Sleep -Milliseconds 300
            if (Test-App) { break }
        }
    }
    if (-not (Test-App)) { throw 'サーバーに接続できません。output フォルダの server-error.log を確認してください。' }
    Set-Content -LiteralPath $log -Encoding UTF8 -Value ('起動確認成功 ' + (Get-Date))
    if (-not $CheckOnly) { Start-Process $url }
} catch {
    $message = $_.Exception.Message
    Set-Content -LiteralPath $log -Encoding UTF8 -Value $message
    if ($CheckOnly) { throw }
    Add-Type -AssemblyName System.Windows.Forms
    [System.Windows.Forms.MessageBox]::Show($message, 'PUZZLE GRAND TOUR 起動エラー') | Out-Null
}
