@echo off
chcp 65001 >nul
title PARKA - Backend Spring Boot
cd /d "%~dp0"

echo ============================================
echo    PARKA - Build propre puis demarrage
echo ============================================
echo.

rem Build complet (nettoie un eventuel target corrompu) puis jar executable
call mvnw.cmd clean package -DskipTests
if errorlevel 1 (
    echo.
    echo [Erreur] Le build a echoue. Corrigez les erreurs ci-dessus puis relancez.
    pause
    exit /b 1
)

echo.
echo Demarrage de l'API sur http://localhost:8081 ...
java -jar target\parking-0.0.1-SNAPSHOT.jar
