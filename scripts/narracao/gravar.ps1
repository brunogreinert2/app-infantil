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
  -SoConverter  refaz só os MP3 a partir dos WAV guardados (depois de mudar o corte)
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
  [switch]$SoConverter,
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
if ($faltam.Count -eq 0 -and -not $SoConverter) { Write-Host 'Nada a gravar.' }

function Test-Backend { try { (Invoke-WebRequest "$api/health" -UseBasicParsing -TimeoutSec 5).StatusCode -eq 200 } catch { $false } }
if ($faltam.Count -gt 0 -and -not $SoConverter -and -not (Test-Backend)) {
  Write-Host 'VoiceStudio fechado: abrindo...'
  Start-Process $appVS
  for ($i = 0; $i -lt 40 -and -not (Test-Backend); $i++) { Start-Sleep 5 }
  if (-not (Test-Backend)) { throw 'VoiceStudio não respondeu em 200 s.' }
}

New-Item -ItemType Directory -Force $destino, $matriz | Out-Null
$tmpTexto = Join-Path $env:TEMP 'historinhas-narracao.txt'
$relogio = [Diagnostics.Stopwatch]::StartNew()
$feitas = 0; $falhas = 0

# Do WAV da voz ao MP3 do app. O modelo às vezes solta um ruído curto
# ("tss", "tsi", um "pã") separado da fala por um silêncio, antes ou depois
# dela. Aqui se acham os trechos de som (silencedetect), se jogam fora os
# pedacinhos soltos nas pontas (< 0,25 s, isolados por silêncio) e se corta
# com uma rampa curta (sem estalo). Palavra solta fica só com o trecho mais longo. Depois: respiro de 60 ms, volume igualado.
function Convert-Fala([string]$wav, [string]$mp3, [string]$texto) {
  $ErrorActionPreference = 'Continue'  # o ffmpeg escreve o relatório no stderr
  $dur = [double](& ffprobe -v error -show_entries format=duration -of csv=p=0 $wav)
  $linhas = & ffmpeg -hide_banner -i $wav -af 'silencedetect=noise=-42dB:d=0.1' -f null - 2>&1 | Out-String
  $ini = @([regex]::Matches($linhas, 'silence_start: ([\d.]+)') | ForEach-Object { [double]$_.Groups[1].Value })
  $fim = @([regex]::Matches($linhas, 'silence_end: ([\d.]+)') | ForEach-Object { [double]$_.Groups[1].Value })
  # trechos de som = o que fica entre os silêncios
  $sons = [Collections.Generic.List[object]]::new(); $cursor = 0.0
  for ($i = 0; $i -lt @($ini).Count; $i++) {
    if ($ini[$i] - $cursor -gt 0.02) { $sons.Add(@($cursor, $ini[$i])) }
    $cursor = if ($i -lt @($fim).Count) { $fim[$i] } else { $dur }
  }
  if ($dur - $cursor -gt 0.02) { $sons.Add(@($cursor, $dur)) }
  while ($sons.Count -gt 1 -and ($sons[0][1] - $sons[0][0]) -lt 0.25) { $sons.RemoveAt(0) }
  while ($sons.Count -gt 1 -and ($sons[$sons.Count - 1][1] - $sons[$sons.Count - 1][0]) -lt 0.25) { $sons.RemoveAt($sons.Count - 1) }
  $a = 0.0; $b = $dur
  if ($sons.Count -gt 0) { $a = [Math]::Max(0.0, $sons[0][0] - 0.03); $b = [Math]::Min($dur, $sons[$sons.Count - 1][1] + 0.06) }
  if ($texto -notmatch '\s') {
    # Palavra solta: o respiro e o "tss" do modelo às vezes colam nela, quase
    # sem silêncio no meio. Então se mede o volume de 10 em 10 ms, acha-se o
    # ponto mais forte da palavra e se cresce para os lados enquanto o som
    # fica a menos de 30 dB dele (o "f" de "sofá" é fraco), aceitando buracos de até 150 ms (o "t" de
    # "porta"). O que está além disso fica de fora.
    $rms = @(& ffmpeg -hide_banner -i $wav -af 'asetnsamples=240,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-' -f null - 2>$null |
      Select-String 'RMS_level=' | ForEach-Object { $v = $_.Line -replace '.*=', ''; if ($v -match 'inf') { -120.0 } else { [double]::Parse($v, [Globalization.CultureInfo]::InvariantCulture) } })
    if ($rms.Count -gt 5) {
      # o centro da palavra: a janela de 200 ms com mais energia (um estalo
      # curto e forte não ganha de uma vogal comprida)
      $pot = @($rms | ForEach-Object { [Math]::Pow(10, $_ / 10) })
      $janela = [Math]::Min(20, $pot.Count); $soma = 0.0
      for ($k = 0; $k -lt $janela; $k++) { $soma += $pot[$k] }
      $melhor = $soma; $inicio = 0
      for ($k = $janela; $k -lt $pot.Count; $k++) { $soma += $pot[$k] - $pot[$k - $janela]; if ($soma -gt $melhor) { $melhor = $soma; $inicio = $k - $janela + 1 } }
      $pico = $inicio; for ($k = $inicio; $k -lt $inicio + $janela; $k++) { if ($rms[$k] -gt $rms[$pico]) { $pico = $k } }
      $limiar = $rms[$pico] - 30
      # trechos acima do limiar (com o máximo de cada um)
      $trechos = [Collections.Generic.List[object]]::new(); $k = 0
      while ($k -lt $rms.Count) {
        if ($rms[$k] -gt $limiar) { $s = $k; $mx = -200.0; while ($k -lt $rms.Count -and $rms[$k] -gt $limiar) { if ($rms[$k] -gt $mx) { $mx = $rms[$k] }; $k++ }; $trechos.Add(@($s, ($k - 1), $mx)) } else { $k++ }
      }
      $central = 0; for ($j = 0; $j -lt $trechos.Count; $j++) { if ($pico -ge $trechos[$j][0] -and $pico -le $trechos[$j][1]) { $central = $j } }
      # junta um vizinho se o buraco é curto (até 150 ms) e o vizinho é forte como a
      # palavra (a sílaba depois do "t" de "porta"). Respiro e "tss", mais fracos, ficam fora.
      $junta = { param($buraco, $vizinho) if ($buraco.Count -gt 15) { return $false }; return ($vizinho[2] -ge $rms[$pico] - 12) }
      $e = $central; while ($e -gt 0 -and (& $junta @($rms[($trechos[$e - 1][1] + 1)..($trechos[$e][0] - 1)]) $trechos[$e - 1])) { $e-- }
      $d = $central; while ($d -lt $trechos.Count - 1 -and (& $junta @($rms[($trechos[$d][1] + 1)..($trechos[$d + 1][0] - 1)]) $trechos[$d + 1])) { $d++ }
      $esq = $trechos[$e][0]; $dir = $trechos[$d][1]
      $a = [Math]::Max(0.0, $esq * 0.01 - 0.03); $b = [Math]::Min($dur, ($dir + 1) * 0.01 + 0.08)
    }
  }
  $len = $b - $a
  $cult = [Globalization.CultureInfo]::InvariantCulture
  $filtro = ('afade=t=in:d=0.015,afade=t=out:st={0}:d=0.04,adelay=60,apad=pad_dur=0.12,loudnorm=I=-16:TP=-1.5:LRA=11' -f ([Math]::Max(0.0, $len - 0.04)).ToString('0.000', $cult))
  & ffmpeg -hide_banner -loglevel error -y -ss $a.ToString('0.000', $cult) -t $len.ToString('0.000', $cult) -i $wav -af $filtro -ac 1 -ar 24000 -c:a libmp3lame -b:a 48k $mp3
  return ($LASTEXITCODE -eq 0)
}

if ($SoConverter) {
  # refaz só os MP3 a partir dos WAV guardados (nada é gerado de novo)
  $n = 0
  foreach ($f in $escolhidas) {
    $wav = Join-Path $matriz ($f.arquivo -replace '\.mp3$', '.wav')
    if ((Test-Path $wav) -and (Test-Path (Join-Path $destino $f.arquivo))) { if (Convert-Fala $wav (Join-Path $destino $f.arquivo) $f.texto) { $n++ } }
  }
  Write-Host "Reconvertidas: $n."
  $faltam = @()
}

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
  if (-not (Convert-Fala $wav $mp3 $f.texto)) { $falhas++; Write-Warning "ffmpeg falhou em $wav"; continue }
  $feitas++
  $media = $relogio.Elapsed.TotalSeconds / ($feitas + $falhas)
  $resta = [TimeSpan]::FromSeconds($media * ($faltam.Count - $feitas - $falhas))
  Write-Host ("{0}/{1}  {2}  (falta ~{3:hh\:mm\:ss})" -f ($feitas + $falhas), $faltam.Count, $f.texto.Substring(0, [Math]::Min(60, $f.texto.Length)), $resta)
}
Write-Host ("Gravadas: {0}. Falhas: {1}. Tempo: {2:hh\:mm\:ss}." -f $feitas, $falhas, $relogio.Elapsed)
Push-Location $raiz
try { node scripts/narracao/roteiro.mjs --indice } finally { Pop-Location }
