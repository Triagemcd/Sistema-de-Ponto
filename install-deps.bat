@echo off
echo Instalando dependencias do projeto...
echo.

echo Instalando React e TypeScript...
npm install react@18.2.0 react-dom@18.2.0 --legacy-peer-deps
npm install @types/react@18.2.0 @types/react-dom@18.2.0 --legacy-peer-deps
npm install typescript@4.9.5 --legacy-peer-deps

echo Instalando React Router...
npm install react-router-dom@6.20.0 --legacy-peer-deps

echo Instalando React Scripts...
npm install react-scripts@5.0.1 --legacy-peer-deps

echo Instalando Firebase...
npm install firebase@10.7.0 --legacy-peer-deps

echo Instalando bibliotecas utilitarias...
npm install xlsx@0.18.5 --legacy-peer-deps
npm install lucide-react@0.294.0 --legacy-peer-deps
npm install date-fns@2.30.0 --legacy-peer-deps
npm install react-hot-toast@2.4.1 --legacy-peer-deps
npm install @types/node@20.0.0 --legacy-peer-deps

echo.
echo Instalacao concluida!
echo Execute: npm start
pause
