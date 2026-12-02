@echo off
rem Doppelklick startet die lokale Vorschau der Website im Browser.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\vorschau.ps1"
if errorlevel 1 pause
