@echo off
chcp 65001 >nul
title Projet Parking - Lancement

echo ============================================
echo    Projet Parking - Lancement en une fois
echo ============================================
echo.

rem --- Backend Spring Boot (port 8080) ---
where java >nul 2>nul
if errorlevel 1 (
    echo [Info] Java non detecte : le backend ne sera pas lance.
    echo        Le front fonctionne quand meme en mode simule.
) else (
    echo Demarrage du backend Spring Boot sur le port 8080...
    start "Parking - Backend" /d "%~dp0parking" cmd /k "mvnw.cmd spring-boot:run"
)

rem --- Front Angular (port 4200) ---
echo Demarrage du front Angular sur le port 4200...
start "Parking - Front" /d "%~dp0parking-frontend" cmd /k "npm start"

rem --- Ouverture du navigateur ---
echo Ouverture du site dans le navigateur (patientez ~15 s)...
timeout /t 15 /nobreak >nul
start http://localhost:4200

echo.
echo Termine. Gardez ouvertes les fenetres "Parking - Backend" et "Parking - Front".
echo Pour arreter : fermez ces deux fenetres.
timeout /t 10 >nul
