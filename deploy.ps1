$env:Path = "$env:LOCALAPPDATA\Programs\Git\cmd;C:\Program Files\GitHub CLI;" + [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
Set-Location "c:\Users\acer\Desktop\My official Website"

Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  GitHub Pages Automated Deployer for dipsanbhusal.com.np" -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host ""

& "C:\Program Files\GitHub CLI\gh.exe" auth status 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "[1/3] First-time setup: Logging in to GitHub via browser..." -ForegroundColor Yellow
    & "C:\Program Files\GitHub CLI\gh.exe" auth login --web --git-protocol https --hostname github.com
    & "C:\Program Files\GitHub CLI\gh.exe" auth setup-git
}

Write-Host ""
Write-Host "[2/3] Pushing source code ('source' branch)..." -ForegroundColor Yellow
& "$env:LOCALAPPDATA\Programs\Git\cmd\git.exe" push -u origin source

Write-Host ""
Write-Host "[3/3] Pushing live compiled site ('main' branch)..." -ForegroundColor Yellow
Set-Location dist
& "$env:LOCALAPPDATA\Programs\Git\cmd\git.exe" push -u origin main --force
Set-Location ..

Write-Host ""
Write-Host "========================================================" -ForegroundColor Green
Write-Host "  SUCCESS! Deployed to GitHub Pages." -ForegroundColor Green
Write-Host "  Visit: https://dipsanbhusal.com.np" -ForegroundColor Green
Write-Host "========================================================" -ForegroundColor Green
