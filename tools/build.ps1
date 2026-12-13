# Fallback build for PCs without Node.js. Same result as tools\build.js (without the syntax check and tests).
# Usage: powershell -NoProfile -ExecutionPolicy Bypass -File tools\build.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding($false)
function Read-Text($p) { [System.IO.File]::ReadAllText($p, $utf8) }

$stamp = Get-Date -Format 'yyyy-MM-dd HH:mm:ss'

# ---- art embedded as data: URIs
$keys = @{ 'robot_master_red'='robot'; 'bg_podium'='bg_podium'; 'bg_station'='bg_station'; 'bg_title'='bg_title'; 'floor_goal'='floor_goal'; 'floor_ice'='floor_ice'; 'floor_metal'='floor_metal'; 'floor_platform'='floor_platform'; 'fx_burst'='fx_burst'; 'fx_confetti'='fx_confetti'; 'logo'='logo'; 'lvl_arena'='lvl_arena'; 'lvl_bolt'='lvl_bolt'; 'lvl_bootcamp'='lvl_bootcamp'; 'lvl_bump'='lvl_bump'; 'lvl_buzzer'='lvl_buzzer'; 'lvl_catch'='lvl_catch'; 'lvl_copy'='lvl_copy'; 'lvl_crown'='lvl_crown'; 'lvl_dash'='lvl_dash'; 'lvl_goal'='lvl_goal'; 'lvl_hot'='lvl_hot'; 'lvl_ice'='lvl_ice'; 'lvl_laser'='lvl_laser'; 'lvl_mines'='lvl_mines'; 'lvl_paint'='lvl_paint'; 'lvl_relay'='lvl_relay'; 'lvl_rush'='lvl_rush'; 'lvl_stamp'='lvl_stamp'; 'lvl_surge'='lvl_surge'; 'lvl_tug'='lvl_tug'; 'lvl_tt_fire'='lvl_tt_fire'; 'lvl_tt_tower'='lvl_tt_tower'; 'lvl_tt_garden'='lvl_tt_garden'; 'lvl_tt_cats'='lvl_tt_cats'; 'lvl_tt_bakery'='lvl_tt_bakery'; 'lvl_tt_ducks'='lvl_tt_ducks'; 'lvl_tt_bridge'='lvl_tt_bridge'; 'lvl_tt_space'='lvl_tt_space'; 'lvl_tt_treasure'='lvl_tt_treasure'; 'lvl_tt_boat'='lvl_tt_boat'; 'lvl_tt_shape'='lvl_tt_shape'; 'lvl_tt_sheep'='lvl_tt_sheep'; 'lvl_tt_crew'='lvl_tt_crew'; 'lvl_tt_teamall'='lvl_tt_teamall'; 'lvl_tt_playall'='lvl_tt_playall'; 'lvl_tt_wolf'='lvl_tt_wolf'; 'lvl_tt_light'='lvl_tt_light'; 'lvl_tt_statues'='lvl_tt_statues'; 'lvl_tt_chairs'='lvl_tt_chairs'; 'lvl_tt_parcel'='lvl_tt_parcel'; 'lvl_tt_tag'='lvl_tt_tag'; 'lvl_tt_mud'='lvl_tt_mud'; 'lvl_tt_goose'='lvl_tt_goose'; 'lvl_tt_simon'='lvl_tt_simon'; 'lvl_tt_hop'='lvl_tt_hop'; 'lvl_tt_egg'='lvl_tt_egg'; 'lvl_tt_flag'='lvl_tt_flag'; 'lvl_tt_dodge'='lvl_tt_dodge'; 'lvl_tt_sardines'='lvl_tt_sardines'; 'lvl_tt_playmix'='lvl_tt_playmix'; 'prop_ball'='prop_ball'; 'prop_baton'='prop_baton'; 'prop_battery'='prop_battery'; 'prop_battery_small'='prop_battery_small'; 'prop_bomb'='prop_bomb'; 'prop_cargo'='prop_cargo'; 'prop_cell'='prop_cell'; 'prop_checkpoint'='prop_checkpoint'; 'prop_crate_tug'='prop_crate_tug'; 'prop_crown'='prop_crown'; 'prop_gremlins'='prop_gremlins'; 'prop_hole'='prop_hole'; 'prop_junk'='prop_junk'; 'prop_laser'='prop_laser'; 'prop_mallet'='prop_mallet'; 'prop_mine'='prop_mine'; 'prop_parts'='prop_parts'; 'prop_pillar'='prop_pillar'; 'prop_rocket_scenery'='prop_rocket_scenery'; 'prop_stamp'='prop_stamp'; 'tile_crater'='tile_crater'; 'tile_floor'='tile_floor'; 'ui_badges'='ui_badges'; 'ui_button'='ui_button'; 'ui_buzzer'='ui_buzzer'; 'ui_chip'='ui_chip'; 'ui_pads'='ui_pads'; 'ui_panel'='ui_panel'; 'ui_timer'='ui_timer' }
$mime = @{ '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.webp'='image/webp' }
$artJs = '/* no art embedded */'
$artDir = Join-Path $root 'art'
$embedded = @()
if (Test-Path $artDir) {
  $parts = @()
  foreach ($f in (Get-ChildItem $artDir -File | Sort-Object Name)) {
    $ext = $f.Extension.ToLower(); $base = [System.IO.Path]::GetFileNameWithoutExtension($f.Name)
    if ($mime.ContainsKey($ext) -and $keys.ContainsKey($base)) {
      $b64 = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes($f.FullName))
      $parts += ('"' + $keys[$base] + '":"data:' + $mime[$ext] + ';base64,' + $b64 + '"')
      $embedded += $f.Name
    }
  }
  if ($parts.Count -gt 0) { $artJs = 'const EMBEDDED_ART={' + ($parts -join ',') + '};' }
}

# ---- scripts in file-name order
# Team Time (src\js\tt) is wrapped into ONE namespace, const TT, and spliced in as if it were src\js\29-teamtime.js (same as tools\build.js)
function Get-TeamTime {
  $dir = Join-Path $root 'src\js\tt'
  if (-not (Test-Path $dir)) { return '' }
  $files = Get-ChildItem $dir -Filter *.js | Where-Object { -not $_.Name.StartsWith('_') } | Sort-Object Name
  $host_ = (Read-Text (Join-Path $dir '_host.js')).Trim().TrimEnd(';')
  $body = ($files | ForEach-Object { Read-Text $_.FullName }) -join "`n"
  return "/* ===== Team Time (cooperative games), one namespace: TT (null if it fails to load; Robo Rumble then simply has no Team up style) ===== */`nconst TT=(()=>{try{return ((HOST)=>{`n'use strict';`n" + $body + "`n})(" + $host_ + ");}catch(e){if(typeof console!=='undefined')console.error('Team Time failed to load:',e);return null;}})();`n"
}
$js = ''
$tt = Get-TeamTime
$ttDone = ($tt -eq '')
foreach ($f in (Get-ChildItem (Join-Path $root 'src\js') -Filter *.js | Sort-Object Name)) {
  if (-not $ttDone -and $f.Name -gt '29-teamtime.js') { $js += $tt; $ttDone = $true }
  $js += (Read-Text $f.FullName)
}
if (-not $ttDone) { $js += $tt }

# ---- build stamp (output only)
$reStamp = "(?m)^const BUILD_STAMP='[^']*'; // BUILD_STAMP(?=\r?$)"
$reVer   = "(?m)^const BUILD_VERSION=[^;]*; // BUILD_VERSION(?=\r?$)"
if (-not [regex]::IsMatch($js, $reStamp) -or -not [regex]::IsMatch($js, $reVer)) { throw "BUILD_STAMP / BUILD_VERSION lines not found in src\js\00-core.js" }
$js = [regex]::Replace($js, $reStamp, "const BUILD_STAMP='$stamp'; // BUILD_STAMP")
$js = [regex]::Replace($js, $reVer, "const BUILD_VERSION=null; // BUILD_VERSION")

# ---- assemble
$html = Read-Text (Join-Path $root 'src\index.html')
$css  = (Read-Text (Join-Path $root 'src\styles.css')).TrimEnd("`n")
$html = $html.Replace('{{STYLE}}', $css).Replace('{{ART}}', $artJs).Replace('{{SCRIPT}}', $js.TrimEnd("`n"))
$outDir = Join-Path $root 'dist'
if (-not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir | Out-Null }
$out = Join-Path $outDir 'robo-rumble.html'
[System.IO.File]::WriteAllText($out, $html, $utf8)
Write-Host ("Built dist\robo-rumble.html  (" + [int]((Get-Item $out).Length / 1KB) + " KB)")
Write-Host ("  build stamp " + $stamp)
if ($embedded.Count -gt 0) { Write-Host ("  art embedded: " + ($embedded -join ', ')) } else { Write-Host "  art embedded: none" }
