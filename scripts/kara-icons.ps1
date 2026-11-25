param([string]$Res)
# Draws Kara (same shapes as src/ui.jsx, viewBox 0 0 200 180) on deep green, as legacy launcher PNGs.
Add-Type -AssemblyName System.Drawing

function C([string]$hex) { [System.Drawing.ColorTranslator]::FromHtml($hex) }
function B([string]$hex) { New-Object System.Drawing.SolidBrush (C $hex) }

function Draw-Kara($g) {
  # horns
  foreach ($pts in @(@(64,62, 30,60, 12,40, 20,12, 30,34, 46,42, 74,44), @(136,62, 170,60, 188,40, 180,12, 170,34, 154,42, 126,44))) {
    $p = New-Object System.Drawing.Drawing2D.GraphicsPath
    $p.AddBezier($pts[0],$pts[1],$pts[2],$pts[3],$pts[4],$pts[5],$pts[6],$pts[7])
    $p.AddBezier($pts[6],$pts[7],$pts[8],$pts[9],$pts[10],$pts[11],$pts[12],$pts[13])
    $p.CloseFigure(); $g.FillPath((B '#FBF1DF'), $p)
  }
  # ears (rotated ellipses)
  foreach ($e in @(@(48,-18), @(152,18))) {
    $s = $g.Save(); $g.TranslateTransform($e[0], 80); $g.RotateTransform($e[1])
    $g.FillEllipse((B '#3B3F45'), -15, -8, 30, 16); $g.Restore($s)
  }
  $g.FillEllipse((B '#4A4E55'), 48, 46, 104, 96)                      # head
  $band = New-Object System.Drawing.Drawing2D.GraphicsPath             # headband, rounded
  $band.AddArc(50, 58, 15, 15, 90, 180); $band.AddArc(135, 58, 15, 15, 270, 180); $band.CloseFigure()
  $g.FillPath((B '#A6E07A'), $band)
  $g.FillPolygon((B '#A6E07A'), [System.Drawing.PointF[]]@((New-Object System.Drawing.PointF 146,62), (New-Object System.Drawing.PointF 172,50), (New-Object System.Drawing.PointF 166,70)))
  foreach ($x in 81,119) { $g.FillEllipse((B '#FFFFFF'), $x-11, 81, 22, 22) }
  foreach ($x in 83,117) { $g.FillEllipse((B '#111111'), $x-6, 88, 12, 12) }
  foreach ($x in 85,119) { $g.FillEllipse((B '#FFFFFF'), $x-2, 89, 4, 4) }
  $g.FillEllipse((B '#A39E96'), 71, 105, 58, 38)                      # muzzle
  $m = New-Object System.Drawing.Drawing2D.GraphicsPath                # open smile (quadratic as cubic)
  $m.AddBezier(86,128, 95.3,140, 104.7,140, 114,128); $m.CloseFigure()
  $g.FillPath((B '#2B2E33'), $m)
}

$sizes = @{ 'mdpi' = 48; 'hdpi' = 72; 'xhdpi' = 96; 'xxhdpi' = 144; 'xxxhdpi' = 192 }
foreach ($d in $sizes.Keys) {
  $n = $sizes[$d]
  foreach ($round in $false, $true) {
    $bmp = New-Object System.Drawing.Bitmap $n, $n
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = 'AntiAlias'; $g.Clear([System.Drawing.Color]::Transparent)
    $pad = $n * 0.04; $w = $n - 2 * $pad
    if ($round) { $g.FillEllipse((B '#0F5C45'), $pad, $pad, $w, $w) }
    else {
      $r = $w * 0.22; $bg = New-Object System.Drawing.Drawing2D.GraphicsPath
      $bg.AddArc($pad, $pad, 2*$r, 2*$r, 180, 90); $bg.AddArc($pad+$w-2*$r, $pad, 2*$r, 2*$r, 270, 90)
      $bg.AddArc($pad+$w-2*$r, $pad+$w-2*$r, 2*$r, 2*$r, 0, 90); $bg.AddArc($pad, $pad+$w-2*$r, 2*$r, 2*$r, 90, 90); $bg.CloseFigure()
      $g.FillPath((B '#0F5C45'), $bg)
    }
    # Kara content spans x 12..188, y 12..146: fit ~74% of the icon, centered.
    $k = ($w * 0.74) / 176
    $g.TranslateTransform($n/2 - 100*$k, $n/2 - 79*$k); $g.ScaleTransform($k, $k)
    Draw-Kara $g
    $name = if ($round) { 'ic_launcher_round.png' } else { 'ic_launcher.png' }
    $bmp.Save((Join-Path $Res "mipmap-$d\$name"), [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose(); $bmp.Dispose()
  }
}
"done"
