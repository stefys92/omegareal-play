@echo off
setlocal
cd /d "%~dp0"
where adb >nul 2>&1 || (echo ADB non trovato. Vedi LEGGIMI-VR.txt & pause & exit /b 1)
where py >nul 2>&1
if errorlevel 1 (set "PYTHON=python") else (set "PYTHON=py -3")
%PYTHON% -c "import sys; sys.exit(sys.version_info < (3,9))" || (echo Richiesto Python 3.9 o superiore. & pause & exit /b 1)
adb reverse --no-rebind tcp:8334 tcp:8334 || (echo Controlla il collegamento USB e la porta 8334. Vedi LEGGIMI-VR.txt & pause & exit /b 1)
echo Apri nel browser del Quest con il cavo collegato
echo http://localhost:8334/vr/?vrQuality=detail
echo Per terminare premi Ctrl+C nel server.
%PYTHON% avvia344.py --no-browser
adb reverse --remove tcp:8334
pause
