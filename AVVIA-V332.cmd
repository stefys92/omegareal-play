@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (python avvia332.py) else (py -3 avvia332.py)
if errorlevel 1 pause

