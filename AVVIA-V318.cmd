@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (python avvia318.py) else (py -3 avvia318.py)
if errorlevel 1 pause
