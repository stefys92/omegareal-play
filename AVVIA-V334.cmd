@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (python avvia334.py) else (py -3 avvia334.py)
if errorlevel 1 pause

