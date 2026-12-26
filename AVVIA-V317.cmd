@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (python avvia317.py) else (py -3 avvia317.py)
if errorlevel 1 pause
