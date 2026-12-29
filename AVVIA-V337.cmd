@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (python avvia337.py) else (py -3 avvia337.py)
if errorlevel 1 pause
