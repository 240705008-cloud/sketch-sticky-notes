@echo off
rem Buka Sketch Sticky Notes versi web dari hosting lokal (http://127.0.0.1:8765)
powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0host-web.ps1"
