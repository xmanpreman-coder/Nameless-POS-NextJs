# Install Dependencies Script
# This script will install required dependencies with proper cleanup

Write-Host "=== Nameless POS - Dependency Installation ===" -ForegroundColor Cyan
Write-Host ""

# Step 1: Kill any running Node processes
Write-Host "Step 1: Stopping Node processes..." -ForegroundColor Yellow
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 2

# Step 2: Clean npm cache
Write-Host "Step 2: Cleaning npm cache..." -ForegroundColor Yellow
npm cache clean --force

# Step 3: Install dependencies
Write-Host "Step 3: Installing dependencies..." -ForegroundColor Yellow
Write-Host "This may take a few minutes..." -ForegroundColor Gray
npm install bcryptjs react-barcode react-to-print xlsx --legacy-peer-deps

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✓ Dependencies installed successfully!" -ForegroundColor Green
    
    # Step 4: Generate Prisma Client
    Write-Host ""
    Write-Host "Step 4: Generating Prisma Client..." -ForegroundColor Yellow
    node node_modules/prisma/build/index.js generate
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "✓ Prisma Client generated successfully!" -ForegroundColor Green
        Write-Host ""
        Write-Host "=== Installation Complete ===" -ForegroundColor Green
        Write-Host ""
        Write-Host "Next steps:" -ForegroundColor Cyan
        Write-Host "1. Restart VS Code (Ctrl+Shift+P -> 'Developer: Reload Window')" -ForegroundColor White
        Write-Host "2. Run: npm run dev" -ForegroundColor White
        Write-Host "3. Login with: admin@example.com / password123" -ForegroundColor White
    }
    else {
        Write-Host ""
        Write-Host "✗ Prisma generation failed" -ForegroundColor Red
        Write-Host "Try running manually: node node_modules/prisma/build/index.js generate" -ForegroundColor Yellow
    }
}
else {
    Write-Host ""
    Write-Host "✗ Installation failed" -ForegroundColor Red
    Write-Host ""
    Write-Host "Alternative solution:" -ForegroundColor Yellow
    Write-Host "1. Close VS Code completely" -ForegroundColor White
    Write-Host "2. Restart your computer" -ForegroundColor White
    Write-Host "3. Run this script again" -ForegroundColor White
}
