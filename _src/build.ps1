<#
  Сборка статичных страниц на трёх языках из шаблонов _src/pages/*.html.
  Сайт после сборки — обычный HTML/CSS/JS, этот скрипт нужен только для правок вёрстки.

  Запуск:  powershell -ExecutionPolicy Bypass -File _src/build.ps1

  Синтаксис шаблонов:
    [[қазақша|русский|english]]   — перевод (берётся часть по языку)
    <!--#include name-->            — вставка _src/partials/name.html
    {{A}}                           — путь до корня с ассетами: '' или '../'
    {{lang}} {{locale}} {{site}} {{base}}
    {{url:catalog.html}}            — абсолютный URL страницы на текущем языке
    {{hreflang:catalog.html}}       — <link rel="alternate" hreflang> для всех языков
    {{switch:catalog.html:header}}  — переключатель языка (модификатор header|nav)
    {{cur:catalog.html}}            — aria-current="page" для активного пункта меню
    {{cards:new}} {{cards:all}} {{cards:related}} — карточки товаров из data/products.json
    {{count:sofas}}                 — число товаров в категории
#>
param([string]$Root = (Split-Path $PSScriptRoot -Parent))
$ErrorActionPreference = 'Stop'

$utf8 = New-Object System.Text.UTF8Encoding($false)
function Read-Text([string]$p) { [IO.File]::ReadAllText($p, [Text.Encoding]::UTF8) }
function Write-Text([string]$p, [string]$s) {
  $dir = Split-Path $p
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force $dir | Out-Null }
  [IO.File]::WriteAllText($p, $s, $utf8)
}

$site = 'https://example.kz'
$langs = @(
  @{ code = 'kk'; idx = 0; dir = '';    up = '';    locale = 'kk_KZ' },
  @{ code = 'ru'; idx = 1; dir = 'ru/'; up = '../'; locale = 'ru_RU' },
  @{ code = 'en'; idx = 2; dir = 'en/'; up = '../'; locale = 'en_US' }
)
$langNames = @{ kk = 'Қазақша'; ru = 'Русский'; en = 'English' }
$langShort = @{ kk = 'ҚАЗ'; ru = 'РУС'; en = 'ENG' }

$dataRaw = Read-Text "$PSScriptRoot/data/products.json"
$data = $dataRaw | ConvertFrom-Json
$products = @($data.products)

# products.js для браузера — те же данные
Write-Text "$Root/assets/js/common/products.js" (
  "/* Демо-каталог. Генерируется из _src/data/products.json — правьте JSON и пересоберите. " +
  "В WooCommerce не нужен: товары выводит WC. */`n" +
  "(function () {`n  'use strict';`n  var data = " + $dataRaw.Trim() + ";`n" +
  "  window.Shop = window.Shop || {};`n  Shop.products = data.products;`n  Shop.colors = data.colors;`n  Shop.categories = data.categories;`n})();`n")

$cardTpl = Read-Text "$PSScriptRoot/partials/card.html"

function Format-Money([double]$n) {
  ([long]$n).ToString('#,0', [Globalization.CultureInfo]::InvariantCulture).Replace(',', '&nbsp;') + '&nbsp;₸'
}
function Get-Img([string]$id, [int]$w, [string]$ar = '1:1') {
  "https://images.unsplash.com/photo-${id}?auto=format&amp;fit=crop&amp;ar=${ar}&amp;w=${w}&amp;q=75"
}
function Get-Tr([string]$s, [int]$i) {
  [regex]::Replace($s, '\[\[(.*?)\]\]', { param($m) ($m.Groups[1].Value -split '\|')[$i] }, 'Singleline')
}

function Get-Card($p, $L) {
  $lc = $L.code
  $href = if ($p.id -eq 'dala') { 'product.html' } else { "product.html?id=$($p.id)" }
  $badge = ''
  if ($p.oldPrice) {
    $pct = [math]::Round((1 - $p.price / $p.oldPrice) * 100)
    $badge = "<span class=`"product-card__badge product-card__badge--sale`">&minus;$pct%</span>"
  } elseif ($p.isNew) {
    $badge = '<span class="product-card__badge">[[Жаңа|Новинка|New]]</span>'
  }
  $old = if ($p.oldPrice) { "<s class=`"product-card__price-old price`">$(Format-Money $p.oldPrice)</s>" } else { '' }
  $nowMod = if ($p.oldPrice) { ' product-card__price-now--sale' } else { '' }
  $sw = ($p.colors | ForEach-Object {
    $c = $data.colors.$_
    "<span class=`"product-card__swatch`" style=`"--swatch: $($c.hex)`" title=`"$($c.name.$lc)`"></span>"
  }) -join ''
  $srcset = "$(Get-Img $p.img 360) 360w, $(Get-Img $p.img 600) 600w, $(Get-Img $p.img 900) 900w"

  $out = $cardTpl
  $map = [ordered]@{
    '{{c.id}}' = $p.id; '{{c.href}}' = $href; '{{c.name}}' = $p.name.$lc; '{{c.alt}}' = $p.alt.$lc
    '{{c.src}}' = (Get-Img $p.img 600); '{{c.srcset}}' = $srcset; '{{c.badge}}' = $badge
    '{{c.category}}' = $p.category; '{{c.room}}' = $p.room; '{{c.material}}' = $p.material
    '{{c.colors}}' = ($p.colors -join ' '); '{{c.price}}' = [string]$p.price; '{{c.isnew}}' = $(if ($p.isNew) { '1' } else { '0' })
    '{{c.sale}}' = $(if ($p.oldPrice) { '1' } else { '0' }); '{{c.width}}' = [string]$p.dims.w
    '{{c.dims}}' = "$($p.dims.w) × $($p.dims.d) × $($p.dims.h)"; '{{c.swatches}}' = $sw
    '{{c.now}}' = (Format-Money $p.price); '{{c.nowmod}}' = $nowMod; '{{c.old}}' = $old
  }
  foreach ($k in $map.Keys) { $out = $out.Replace($k, [string]$map[$k]) }
  $out.Trim()
}

function Get-PageUrl($L, [string]$page) {
  $tail = if ($page -eq 'index.html') { '' } else { $page }
  "$site/$($L.dir)$tail"
}

function Get-Hreflang([string]$page) {
  $lines = foreach ($L in $langs) { "  <link rel=`"alternate`" hreflang=`"$($L.code)`" href=`"$(Get-PageUrl $L $page)`">" }
  $lines += "  <link rel=`"alternate`" hreflang=`"x-default`" href=`"$(Get-PageUrl $langs[0] $page)`">"
  ($lines -join "`n").TrimStart()
}

function Get-Switch($cur, [string]$page, [string]$mod) {
  $links = foreach ($L in $langs) {
    # относительный путь от папки текущего языка до папки языка L
    $href = if ($L.code -eq $cur.code) { $page } else { $cur.up + $L.dir + $page }
    $isCur = if ($L.code -eq $cur.code) { ' aria-current="true"' } else { '' }
    "<a class=`"lang-switch__link`" href=`"$href`" hreflang=`"$($L.code)`" lang=`"$($L.code)`" title=`"$($langNames[$L.code])`"$isCur>$($langShort[$L.code])</a>"
  }
  "<nav class=`"lang-switch lang-switch--$mod`" aria-label=`"[[Тіл|Язык|Language]]`">" + ($links -join '') + '</nav>'
}

$partials = @{}
Get-ChildItem "$PSScriptRoot/partials/*.html" | ForEach-Object { $partials[$_.BaseName] = (Read-Text $_.FullName) }

$pages = Get-ChildItem "$PSScriptRoot/pages/*.html"
foreach ($file in $pages) {
  $page = $file.Name
  $tpl = Read-Text $file.FullName

  # include (до двух уровней вложенности)
  for ($n = 0; $n -lt 2; $n++) {
    $tpl = [regex]::Replace($tpl, '<!--#include ([\w-]+)-->', { param($m) $partials[$m.Groups[1].Value].TrimEnd() })
  }
  # в общих частях (шапка) переключатель языка ведёт на текущую страницу
  $tpl = $tpl.Replace('{{switch:PAGE:', "{{switch:${page}:")

  foreach ($L in $langs) {
    $html = $tpl

    $html = [regex]::Replace($html, '\{\{cards:(\w+)\}\}', {
      param($m)
      $set = switch ($m.Groups[1].Value) {
        'new'     { $products | Where-Object { $_.isNew } | Select-Object -First 4 }
        'related' { $products | Where-Object { @('tumar', 'aspan', 'shyraq', 'kun') -contains $_.id } }
        default   { $products }
      }
      (($set | ForEach-Object { Get-Card $_ $L }) -join "`n")
    })
    $html = [regex]::Replace($html, '\{\{count:(\w+)\}\}', {
      param($m) [string]@($products | Where-Object { $_.category -eq $m.Groups[1].Value }).Count
    })
    $html = [regex]::Replace($html, '\{\{switch:([\w.]+):(\w+)\}\}', { param($m) Get-Switch $L $m.Groups[1].Value $m.Groups[2].Value })
    $html = [regex]::Replace($html, '\{\{hreflang:([\w.]+)\}\}', { param($m) Get-Hreflang $m.Groups[1].Value })
    $html = [regex]::Replace($html, '\{\{url:([\w.]*)\}\}', { param($m) Get-PageUrl $L $m.Groups[1].Value })
    $html = [regex]::Replace($html, '\{\{cur:([\w.]+)\}\}', {
      param($m) if ($m.Groups[1].Value -eq $page) { ' aria-current="page"' } else { '' }
    })

    $html = Get-Tr $html $L.idx
    $html = $html.Replace('{{A}}', $L.up).Replace('{{lang}}', $L.code).Replace('{{locale}}', $L.locale)
    $html = $html.Replace('{{site}}', $site).Replace('{{base}}', '/' + $L.dir)

    if ($html -match '\{\{[\w:.]+\}\}|\[\[') { Write-Warning "$($L.code)/$page — остались необработанные метки: $($Matches[0])" }
    Write-Text "$Root/$($L.dir)$page" $html
  }
  Write-Host "ok  $page"
}
