#!/usr/bin/env python3
"""
Generate icon files for Chrome extension.
This script creates simple PNG icons with a gradient background and shield/search icon.
"""

try:
    from PIL import Image, ImageDraw
    HAS_PIL = True
except ImportError:
    HAS_PIL = False
    print("PIL/Pillow not found. Install with: pip install Pillow")
    print("\nAlternatively, open icons/create-icons.html in your browser to generate icons.")
    exit(1)

def create_icon(size):
    """Create an icon of the specified size."""
    # Create image with gradient background
    img = Image.new('RGB', (size, size), color='#667eea')
    draw = ImageDraw.Draw(img)
    
    # Draw gradient-like effect (simplified)
    for i in range(size):
        # Create gradient from #667eea to #764ba2
        r = int(102 + (118 - 102) * i / size)
        g = int(126 + (75 - 126) * i / size)
        b = int(234 + (162 - 234) * i / size)
        draw.line([(i, 0), (i, size)], fill=(r, g, b))
    
    # Draw shield shape
    shield_points = [
        (size * 0.5, size * 0.15),  # Top
        (size * 0.25, size * 0.25),
        (size * 0.25, size * 0.5),
        (size * 0.5, size * 0.85),  # Bottom center
        (size * 0.75, size * 0.5),
        (size * 0.75, size * 0.25),
    ]
    draw.polygon(shield_points, fill='white')
    
    # Draw search icon inside shield
    center_x = int(size * 0.5)
    center_y = int(size * 0.5)
    
    # Search circle
    search_radius = int(size * 0.12)
    bbox = [
        center_x - size * 0.1 - search_radius,
        center_y + size * 0.05 - search_radius,
        center_x - size * 0.1 + search_radius,
        center_y + size * 0.05 + search_radius
    ]
    draw.ellipse(bbox, outline='#667eea', width=max(1, size // 20))
    
    # Search handle
    handle_start = (center_x + int(size * 0.1), center_y + int(size * 0.2))
    handle_end = (center_x + int(size * 0.2), center_y + int(size * 0.3))
    draw.line([handle_start, handle_end], fill='#667eea', width=max(1, size // 20))
    
    return img

def main():
    """Generate all required icon sizes."""
    import os
    
    icons_dir = 'icons'
    if not os.path.exists(icons_dir):
        os.makedirs(icons_dir)
    
    sizes = [16, 48, 128]
    
    print("Generating icons...")
    for size in sizes:
        icon = create_icon(size)
        filename = f'icons/icon{size}.png'
        icon.save(filename, 'PNG')
        print(f"Created {filename}")
    
    print("\nAll icons generated successfully!")
    print("You can now load the extension in Chrome.")

if __name__ == '__main__':
    main()




