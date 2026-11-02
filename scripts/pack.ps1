$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$stage = Join-Path ([IO.Path]::GetTempPath()) ('mybestpa-' + [guid]::NewGuid().ToString('N'))
$packageFolder = Join-Path $stage 'mybestpa'
New-Item -ItemType Directory -Path $packageFolder | Out-Null
try {
  $items = @('src','public','dist','scripts','package.json','package-lock.json','tsconfig.json','index.html','README.md','PROGRESS.md','DEMO.md')
  foreach ($item in $items) {
    $source = Join-Path $projectRoot $item
    if (Test-Path $source) { Copy-Item -Path $source -Destination $packageFolder -Recurse }
  }
  $destination = Join-Path (Split-Path -Parent $projectRoot) ('MyBestPA-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.zip')
  Compress-Archive -Path $packageFolder -DestinationPath $destination
  Write-Output $destination
} finally {
  Remove-Item -LiteralPath $stage -Recurse -Force
}
