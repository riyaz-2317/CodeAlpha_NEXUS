# Nexus Setup Script for Windows PowerShell
Write-Host ""
Write-Host "  🎥  Nexus Video Conferencing - Windows Setup" -ForegroundColor Cyan
Write-Host "  =============================================" -ForegroundColor Cyan
Write-Host ""

# Check Node
try {
    $nodeVersion = node -v
    Write-Host "  ✅  Node $nodeVersion detected" -ForegroundColor Green
} catch {
    Write-Host "  ❌  Node.js not found. Download from https://nodejs.org" -ForegroundColor Red
    exit 1
}

# Copy .env
if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "  📄  Created .env file (MongoDB optional)" -ForegroundColor Yellow
}

# Install server deps
Write-Host ""
Write-Host "  📦  Installing server dependencies..." -ForegroundColor Yellow
npm install

# Install client deps
Write-Host ""
Write-Host "  📦  Installing client dependencies..." -ForegroundColor Yellow
Set-Location client
npm install
Set-Location ..

Write-Host ""
Write-Host "  ✅  All dependencies installed!" -ForegroundColor Green
Write-Host ""
Write-Host "  🚀  Starting Nexus..." -ForegroundColor Cyan
Write-Host "  → Open http://localhost:3000 in your browser" -ForegroundColor White
Write-Host ""

npm run dev
