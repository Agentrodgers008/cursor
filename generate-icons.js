// Node.js script to generate icon files for Chrome extension
// Run with: node generate-icons.js

const fs = require('fs');
const path = require('path');

// Simple base64 encoded 1x1 pixel PNG (will be used as fallback)
// For actual icons, we'll use a canvas-based approach
const createIconScript = `
const fs = require('fs');
const { createCanvas } = require('canvas');

function generateIcon(size) {
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');
    
    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, '#667eea');
    gradient.addColorStop(1, '#764ba2');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    
    // Draw shield with search icon
    ctx.strokeStyle = 'white';
    ctx.fillStyle = 'white';
    ctx.lineWidth = Math.max(1, size / 16);
    
    const centerX = size / 2;
    const centerY = size / 2;
    
    // Shield shape
    ctx.beginPath();
    ctx.moveTo(centerX, size * 0.15);
    ctx.lineTo(size * 0.25, size * 0.25);
    ctx.lineTo(size * 0.25, size * 0.5);
    ctx.quadraticCurveTo(size * 0.25, size * 0.7, centerX, size * 0.85);
    ctx.quadraticCurveTo(size * 0.75, size * 0.7, size * 0.75, size * 0.5);
    ctx.lineTo(size * 0.75, size * 0.25);
    ctx.lineTo(centerX, size * 0.15);
    ctx.closePath();
    ctx.fill();
    
    // Search icon inside
    ctx.strokeStyle = '#667eea';
    ctx.fillStyle = '#667eea';
    ctx.lineWidth = Math.max(1, size / 20);
    
    const searchSize = size * 0.3;
    ctx.beginPath();
    ctx.arc(centerX - size * 0.1, centerY + size * 0.05, searchSize * 0.4, 0, 2 * Math.PI);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(centerX + size * 0.1, centerY + size * 0.2);
    ctx.lineTo(centerX + size * 0.2, centerY + size * 0.3);
    ctx.stroke();
    
    return canvas.toBuffer('image/png');
}

const sizes = [16, 48, 128];
const iconsDir = path.join(__dirname, 'icons');

if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir);
}

sizes.forEach(size => {
    const buffer = generateIcon(size);
    fs.writeFileSync(path.join(iconsDir, \`icon\${size}.png\`), buffer);
    console.log(\`Generated icon\${size}.png\`);
});

console.log('All icons generated successfully!');
`;

// Check if canvas package is available, if not provide alternative
try {
    require('canvas');
    eval(createIconScript);
} catch (e) {
    console.log('Canvas package not found. Creating icons using HTML method...');
    console.log('\nPlease do one of the following:');
    console.log('1. Open icons/create-icons.html in your browser and download the icons');
    console.log('2. Or install canvas: npm install canvas');
    console.log('3. Or make icons optional in manifest.json temporarily');
    
    // Alternative: Create a simpler solution - update manifest to make icons optional
    const manifestPath = path.join(__dirname, 'manifest.json');
    let manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    
    // Comment: We can't actually make icons optional in manifest v3, but we can create placeholder files
    // Instead, let's create minimal valid PNG files
    
    // Minimal 1x1 transparent PNG (base64)
    const minimalPNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
    
    [16, 48, 128].forEach(size => {
        // For now, create a simple colored square
        // In production, use the HTML generator or canvas library
        const iconPath = path.join(__dirname, 'icons', `icon${size}.png`);
        
        // Create a simple script that browsers can use
        console.log(`\nTo fix the error, please:`);
        console.log(`1. Open icons/create-icons.html in your browser`);
        console.log(`2. Click "Download All Icons"`);
        console.log(`3. Save them to the icons folder`);
    });
}




