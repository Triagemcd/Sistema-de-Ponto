@echo off
echo ========================================
echo   DEPLOY - Sistema de Controle de Ponto
echo ========================================
echo.

echo [1/4] Verificando dependencias...
if not exist "node_modules" (
    echo Instalando dependencias...
    npm install --legacy-peer-deps
    if errorlevel 1 (
        echo ERRO: Falha ao instalar dependencias
        pause
        exit /b 1
    )
)

echo [2/4] Fazendo build do projeto...
npm run build
if errorlevel 1 (
    echo ERRO: Falha no build
    pause
    exit /b 1
)

echo [3/4] Verificando Firebase CLI...
firebase --version >nul 2>&1
if errorlevel 1 (
    echo Firebase CLI nao encontrado. Instalando...
    npm install -g firebase-tools
)

echo [4/4] Fazendo deploy para Firebase...
firebase deploy
if errorlevel 1 (
    echo ERRO: Falha no deploy
    pause
    exit /b 1
)

echo.
echo ========================================
echo   DEPLOY CONCLUIDO COM SUCESSO!
echo ========================================
echo.
echo Seu sistema esta disponivel em:
echo https://bipagem-sistema-v2.web.app
echo.
pause
