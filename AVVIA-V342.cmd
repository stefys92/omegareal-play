@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (python avvia342.py) else (py -3 avvia342.py)
if errorlevel 1 pause
