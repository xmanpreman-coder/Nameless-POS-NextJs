$env:DATABASE_URL = "file:./dev.db"
Write-Host "Setting DATABASE_URL to: $env:DATABASE_URL"
Write-Host "Running prisma db push..."
npx prisma db push
Write-Host "Done."
