@echo off
title Inventory & Profit Management Web Server
echo ======================================================
echo   Starting Inventory & Profit Management Web Server...
echo ======================================================

javac Server.java
if %errorlevel% neq 0 (
    echo [ERROR] Failed to compile Server.java. Please check your Java JDK installation.
    pause
    exit /b %errorlevel%
)

echo.
echo Server starting at http://localhost:8080 ...
start http://localhost:8080
java Server
pause
