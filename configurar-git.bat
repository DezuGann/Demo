@echo off
setlocal
title Configurar Cuenta Git Local y Git Pull - Demo

echo ============================================================
echo   CONFIGURACION DE CUENTA GIT LOCAL (SOLO ESTE REPO)
echo ============================================================
echo.

set /p GIT_NAME="Ingresa el nombre de usuario Git (ej. Tu Nombre): "
set /p GIT_EMAIL="Ingresa el correo de la cuenta Git (ej. cuenta@correo.com): "
set /p GIT_URL="Ingresa la URL del repositorio remoto (https://github.com/usuario/repo.git): "
set /p GIT_BRANCH="Rama principal a sincronizar [Enter para 'main']: "
if "%GIT_BRANCH%"=="" set GIT_BRANCH=main

echo.
echo Aplicando configuracion local (sin alterar otras cuentas globales)...
git config --local user.name "%GIT_NAME%"
git config --local user.email "%GIT_EMAIL%"
git config --local credential.useHttpPath true
git config --local pull.rebase false

if not "%GIT_URL%"=="" (
    git remote get-url origin >nul 2>&1
    if errorlevel 1 (
        git remote add origin "%GIT_URL%"
    ) else (
        git remote set-url origin "%GIT_URL%"
    )
    echo [OK] Remoto origin configurado: %GIT_URL%
    echo.
    echo Ejecutando git fetch y git pull desde origin/%GIT_BRANCH%...
    git fetch origin
    git branch -M %GIT_BRANCH%
    git pull origin %GIT_BRANCH% --allow-unrelated-histories
) else (
    echo [AVISO] No ingresaste URL remota. Solo se configuro user.name y user.email locales.
)

echo.
echo Configuracion local actual:
git config --local --list | findstr /i "user. remote. credential. pull."
echo.
pause
