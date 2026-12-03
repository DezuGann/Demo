@echo off
setlocal enabledelayedexpansion
title Instalador Automatico - Proyecto Demo (Expo)

echo ============================================================
echo   AUTOINSTALACION DE DEPENDENCIAS - PROYECTO DEMO
echo ============================================================
echo.

:: 1. Verificar Node.js
where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js no esta instalado o no esta en el PATH.
    echo Descargalo desde: https://nodejs.org/
    pause
    exit /b 1
)
for /f "delims=" %%v in ('node -v') do set NODE_VER=%%v
echo [OK] Node.js detectado: %NODE_VER%

:: 2. Verificar npm
where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm no esta disponible en el PATH.
    pause
    exit /b 1
)
for /f "delims=" %%v in ('npm -v') do set NPM_VER=%%v
echo [OK] npm detectado: v%NPM_VER%

:: 3. Verificar Git
where git >nul 2>&1
if errorlevel 1 (
    echo [AVISO] Git no esta instalado. Instalalo desde: https://git-scm.com/
) else (
    for /f "delims=" %%v in ('git --version') do set GIT_VER=%%v
    echo [OK] !GIT_VER!
)

echo.
echo [1/3] Instalando dependencias de Node (package.json)...
if exist "package-lock.json" (
    call npm ci
    if errorlevel 1 (
        echo [AVISO] npm ci fallo, intentando con npm install...
        call npm install
    )
) else (
    call npm install
)

if errorlevel 1 (
    echo [ERROR] Fallo la instalacion de dependencias npm.
    pause
    exit /b 1
)

echo.
echo [2/3] Verificando extension expo.vscode-expo-tools...
where code >nul 2>&1
if not errorlevel 1 (
    if exist "expo.vscode-expo-tools-1.6.3.vsix" (
        call code --install-extension "expo.vscode-expo-tools-1.6.3.vsix"
    ) else (
        call code --install-extension expo.vscode-expo-tools
    )
)

set "AGY_IDE=%LOCALAPPDATA%\Programs\Antigravity IDE\bin\antigravity-ide.cmd"
if exist "%AGY_IDE%" (
    if exist "expo.vscode-expo-tools-1.6.3.vsix" (
        call "%AGY_IDE%" --install-extension "expo.vscode-expo-tools-1.6.3.vsix"
    ) else (
        call "%AGY_IDE%" --install-extension expo.vscode-expo-tools
    )
)

echo.
echo [3/3] Verificando archivo .env...
if not exist ".env" (
    if exist ".env.example" (
        copy ".env.example" ".env" >nul
        echo [INFO] Se creo .env desde .env.example. Completa tus credenciales.
    ) else (
        echo [INFO] No existe .env aun (se creara cuando configures Supabase/Gemini).
    )
)

echo.
echo ============================================================
echo   INSTALACION COMPLETADA CORRECTAMENTE
echo   Comandos utiles:
echo     npm run web      -^> Probar en Simulador Movil PC
echo     npm run android  -^> Probar en Android / Emulador
echo ============================================================
pause
