@echo off
set "PATH=%LOCALAPPDATA%\Programs\Git\cmd;C:\Program Files\GitHub CLI;%PATH%"
cd /d "c:\Users\acer\Desktop\My official Website"

echo ========================================================
echo   GitHub Pages Automated Deployer for dipsanbhusal.com.np
echo ========================================================
echo.

gh auth status >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [1/3] First time setup: Logging into GitHub...
    echo A browser window will open to authenticate.
    echo.
    gh auth login --web --git-protocol https --hostname github.com
    gh auth setup-git
)

echo.
echo [2/3] Pushing source code (source branch)...
git push -u origin source

echo.
echo [3/3] Pushing compiled live website (main branch)...
cd dist
git push -u origin main --force
cd ..

echo.
echo ========================================================
echo   SUCCESS! Your site is pushed to GitHub!
echo   Visit https://dipsanbhusal.com.np in 1-2 minutes.
echo ========================================================
pause
