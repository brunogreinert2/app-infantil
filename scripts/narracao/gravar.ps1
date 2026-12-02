<#
  gravar.ps1 — grava em lote, no VoiceStudio do PC, as falas do roteiro.

  Uso (na raiz do app-infantil, com o VoiceStudio aberto):
    node scripts/narracao/roteiro.mjs                       # 1. atualiza o roteiro
    .\scripts\narracao\gravar.ps1 -Voz Princesa -Grupos 'jogos-*' -Simular
    .\scripts\narracao\gravar.ps1 -Voz Princesa -Grupos 'jogos-*'
    .\scripts\narracao\gravar.ps1 -Voz Principe -Grupos 'historia-a-princesa-e-a-ervilha'

  -Voz        a voz SALVA no VoiceStudio (nome ou id), ex.: Princesa
  -Pasta      a pasta no app (public/narracao/<pasta>); padrão: o nome da voz em minúsculas, sem acento
  -Grupos     quais grupos do roteiro (aceita *): 'jogos-*', 'historia-*', 'cores', 'ler-o-mundo-*'...
  -Motor     omnivoice (padrão do VoiceStudio, ~5 s por fala) ou voxcpm2 (mais fiel à voz desenhada, ~4 min por fala)
  -Velocidade  ex.: 0.9 para falar um pouco mais devagar (padrão 1.0)
  -Instrucao  estilo para a voz clonada (VoxCPM2), em inglês, ex.: 'cheerful, playful storytelling'
  -Limite     no máximo N falas nesta rodada (bom para testar)
  -Refazer    grava de novo mesmo o que já existe
  -SemConferir  não transcreve para conferir (mais rápido, sem rede de segurança)
  -Simular    só mostra o que faria

  Retomável: o que já está gravado é pulado. Ctrl+C a qualquer hora e rode de novo.
  O WAV original fica em C:\Claude\SUNO\vozes\<pasta>\app-wav\ (a matriz);
  o app recebe um MP3 mono, sem silêncio nas pontas e com volume igualado.
#>
param(
  [Parameter(Mandatory)] [string]$Voz,
  [string]$Pasta,
  [string[]]$Grupos = @('*'),
  [string]$Instrucao,
  [string]$Motor,
  [string]$Velocidade,
  [int]$Limite = 0,
  [switch]$Refazer,
  [switch]$SemConferir,
  [switch]$Simular
)

$ErrorActionPreference = 'Stop'
$raiz = Resolve-Path (Join-Path $PSScriptRoot '..\..')
$cli = "$env:LOCALAPPDATA\Programs\VoiceStudio\resources\cli\voicestudio.exe"
$appVS = "$env:LOCALAPPDATA\Programs\VoiceStudio\VoiceStudio.exe"
$api = 'http://127.0.0.1:3900'
$utf8 = New-Object System.Text.UTF8Encoding($false)

if (-not $Pasta) {
  $Pasta = ($Voz.Normalize([Text.NormalizationForm]::FormD) -replace '\p{Mn}', '').ToLowerInvariant() -replace '[^a-z0-9]+', '-'
}
$destino = Join-Path $raiz "public\narracao\$Pasta"
$matriz = "C:\Claude\SUNO\vozes\$Pasta\app-wav"
$roteiro = Join-Path $PSScriptRoot 'roteiro.tsv'
if (-not (Test-Path $roteiro)) { throw 'Falta o roteiro: rode antes  node scripts/narracao/roteiro.mjs' }
if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) { throw 'ffmpeg não encontrado no PATH.' }

$linhas = [IO.File]::ReadAllLines($roteiro, $utf8) | Select-Object -Skip 1 | Where-Object { $_ } | ForEach-Object {
  $c = $_ -split "`t", 3
  [pscustomobject]@{ grupo = $c[0]; arquivo = $c[1]; texto = $c[2] }
}
$escolhidas = $linhas | Where-Object { $g = $_.grupo; ($Grupos | Where-Object { $g -like $_ }).Count -gt 0 }
$faltam = $escolhidas | Where-Object { $Refazer -or -not (Test-Path (Join-Path $destino $_.arquivo)) }
if ($Limite -gt 0) { $faltam = $faltam | Select-Object -First $Limite }
$faltam = @($faltam)

$totalLetras = ($faltam | ForEach-Object { $_.texto.Length } | Measure-Object -Sum).Sum
Write-Host ("{0} falas escolhidas, {1} por gravar ({2} letras) → {3}" -f @($escolhidas).Count, $faltam.Count, [int]$totalLetras, $destino)

if ($Simular) {
  $faltam | Select-Object -First 15 | ForEach-Object { Write-Host ("  [{0}] {1}" -f $_.grupo, $_.texto) }
  if ($faltam.Count -gt 15) { Write-Host "  ... e mais $($faltam.Count - 15)" }
  return
}
if ($faltam.Count -eq 0) { Write-Host 'Nada a gravar.' }

function Test-Backend { try { (Invoke-WebRequest "$api/health" -UseBasicParsing -TimeoutSec 5).StatusCode -eq 200 } catch { $false } }
if ($faltam.Count -gt 0 -and -not (Test-Backend)) {
  Write-Host 'VoiceStudio fechado: abrindo...'
  Start-Process $appVS
  for ($i = 0; $i -lt 40 -and -not (Test-Backend); $i++) { Start-Sleep 5 }
  if (-not (Test-Backend)) { throw 'VoiceStudio não respondeu em 200 s.' }
}

New-Item -ItemType Directory -Force $destino, $matriz | Out-Null
$tmpTexto = Join-Path $env:TEMP 'historinhas-narracao.txt'
$filtro = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,adelay=60,apad=pad_dur=0.12,loudnorm=I=-16:TP=-1.5:LRA=11'
$relogio = [Diagnostics.Stopwatch]::StartNew()
$feitas = 0; $falhas = 0

# A conferência: o próprio VoiceStudio transcreve a gravação e compara com o
# texto. Palavra solta tem de bater exata; frase longa, 85% das palavras
# (nomes próprios e pontuação a transcrição às vezes erra). Errou: grava de
# novo com outra semente, até 3 vezes. Se nenhuma serve, a fala fica SEM
# gravação (o app usa a voz sintética) e entra em revisar.tsv para o ouvido.
function Get-Base([string]$s) {
  $s = $s.Normalize([Text.NormalizationForm]::FormD) -replace '\p{Mn}', ''
  (($s.ToLowerInvariant() -replace '[^a-z0-9 ]+', ' ') -replace '\s+', ' ').Trim()
}
function Test-Confere([string]$esperado, [string]$ouvido) {
  $a = Get-Base $esperado; $b = Get-Base $ouvido
  if ($a -eq $b) { return $true }
  $pa = $a -split ' '; if ($pa.Count -le 3) { return $false }
  $resto = [Collections.Generic.List[string]]::new(); $b -split ' ' | ForEach-Object { $resto.Add($_) }
  $achadas = 0; foreach ($w in $pa) { if ($resto.Remove($w)) { $achadas++ } }
  return ($achadas / $pa.Count) -ge 0.85
}
$revisar = Join-Path $matriz 'revisar.tsv'

foreach ($f in $faltam) {
  $wav = Join-Path $matriz ($f.arquivo -replace '\.mp3$', '.wav')
  $mp3 = Join-Path $destino $f.arquivo
  [IO.File]::WriteAllText($tmpTexto, $f.texto, $utf8)
  $ok = $false; $ouvido = ''
  for ($tentativa = 1; $tentativa -le 3 -and -not $ok; $tentativa++) {
    $argumentos = @('speak', '--voice', $Voz, '--language', 'Portuguese', '--text-file', $tmpTexto, '-o', $wav, '--overwrite', '--seed', "$tentativa")
    if ($Instrucao) { $argumentos += @('--instruct', $Instrucao) }
    if ($Motor) { $argumentos += @('--engine', $Motor) }
    if ($Velocidade) { $argumentos += @('--speed', $Velocidade) }
    & $cli @argumentos | Out-Null
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path $wav)) { continue }
    if ($SemConferir) { $ok = $true; break }
    $ouvido = (& $cli transcribe $wav --language pt 2>$null | Out-String).Trim()
    $ok = Test-Confere $f.texto $ouvido
    if (-not $ok) { Write-Host ("   tentativa {0} saiu «{1}»" -f $tentativa, $ouvido) }
  }
  if (-not $ok) {
    $falhas++
    if (Test-Path $mp3) { Remove-Item $mp3 }
    Write-Warning ("ficou sem gravação: [{0}] {1}  (ouvido: «{2}»)" -f $f.grupo, $f.texto, $ouvido)
    [IO.File]::AppendAllText($revisar, ("{0}`t{1}`t{2}`t{3}`n" -f $f.grupo, $f.arquivo, $f.texto, $ouvido), $utf8)
    continue
  }
  & ffmpeg -hide_banner -loglevel error -y -i $wav -af $filtro -ac 1 -ar 24000 -c:a libmp3lame -b:a 48k $mp3
  if ($LASTEXITCODE -ne 0) { $falhas++; Write-Warning "ffmpeg falhou em $wav"; continue }
  $feitas++
  $media = $relogio.Elapsed.TotalSeconds / ($feitas + $falhas)
  $resta = [TimeSpan]::FromSeconds($media * ($faltam.Count - $feitas - $falhas))
  Write-Host ("{0}/{1}  {2}  (falta ~{3:hh\:mm\:ss})" -f ($feitas + $falhas), $faltam.Count, $f.texto.Substring(0, [Math]::Min(60, $f.texto.Length)), $resta)
}
Write-Host ("Gravadas: {0}. Falhas: {1}. Tempo: {2:hh\:mm\:ss}." -f $feitas, $falhas, $relogio.Elapsed)
Push-Location $raiz
try { node scripts/narracao/roteiro.mjs --indice } finally { Pop-Location }
