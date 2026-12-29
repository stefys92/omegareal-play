@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (python avvia348.py) else (py -3 avvia348.py)
if errorlevel 1 pause
