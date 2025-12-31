# PowerShell script to create simple icon PNG files for Chrome extension
# Uses .NET System.Drawing to create proper sized PNG images

Add-Type -AssemblyName System.Drawing

$iconsDir = "icons"
if (-not (Test-Path $iconsDir)) {
    New-Item -ItemType Directory -Path $iconsDir
}

function CreateIcon($size, $filename) {
    $bitmap = New-Object System.Drawing.Bitmap($size, $size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    
    # Create gradient background (purple to violet)
    $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        [System.Drawing.Point]::new(0, 0),
        [System.Drawing.Point]::new($size, $size),
        [System.Drawing.Color]::FromArgb(102, 126, 234),  # #667eea
        [System.Drawing.Color]::FromArgb(118, 75, 162)    # #764ba2
    )
    $graphics.FillRectangle($brush, 0, 0, $size, $size)
    
    # Draw white shield shape
    $shieldPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $points = @(
        [System.Drawing.Point]::new($size / 2, [int]($size * 0.15)),
        [System.Drawing.Point]::new([int]($size * 0.25), [int]($size * 0.25)),
        [System.Drawing.Point]::new([int]($size * 0.25), [int]($size * 0.5)),
        [System.Drawing.Point]::new($size / 2, [int]($size * 0.85)),
        [System.Drawing.Point]::new([int]($size * 0.75), [int]($size * 0.5)),
        [System.Drawing.Point]::new([int]($size * 0.75), [int]($size * 0.25))
    )
    $shieldPath.AddPolygon($points)
    $graphics.FillPath([System.Drawing.Brushes]::White, $shieldPath)
    
    # Draw search icon in purple
    $pen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(102, 126, 234), [Math]::Max(1, $size / 20))
    $searchRadius = [int]($size * 0.12)
    $searchCenterX = $size / 2 - [int]($size * 0.1)
    $searchCenterY = $size / 2 + [int]($size * 0.05)
    $graphics.DrawEllipse($pen, $searchCenterX - $searchRadius, $searchCenterY - $searchRadius, $searchRadius * 2, $searchRadius * 2)
    
    $handleX1 = $size / 2 + [int]($size * 0.1)
    $handleY1 = $size / 2 + [int]($size * 0.2)
    $handleX2 = $size / 2 + [int]($size * 0.2)
    $handleY2 = $size / 2 + [int]($size * 0.3)
    $graphics.DrawLine($pen, $handleX1, $handleY1, $handleX2, $handleY2)
    
    $bitmap.Save("$iconsDir\$filename", [System.Drawing.Imaging.ImageFormat]::Png)
    $graphics.Dispose()
    $bitmap.Dispose()
    Write-Host "Created $filename"
}

# Create all icon sizes
CreateIcon 16 "icon16.png"
CreateIcon 48 "icon48.png"
CreateIcon 128 "icon128.png"

Write-Host "`nAll icons created successfully!"
Write-Host "You can now load the extension in Chrome."

