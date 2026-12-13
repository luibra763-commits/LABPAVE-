@echo off
setlocal
cd /d "%~dp0"
set "PHP=C:\xampp\php\php.exe"
if not exist "%PHP%" (
  where php >nul 2>nul
  if errorlevel 1 (
    echo PHP was not found. Install XAMPP, or add php.exe to PATH.
    echo Expected location: C:\xampp\php\php.exe
    pause
    exit /b 1
  )
  set "PHP=php"
)
echo Starting PAVELAB at http://localhost:8123/ ...
start "PAVELAB local server" /min "%PHP%" -S localhost:8123 -t "%~dp0."
timeout /t 2 /nobreak >nul
start "" "http://localhost:8123/"
endlocal
