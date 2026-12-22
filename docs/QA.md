# Guía de pruebas

## Pruebas automatizadas ejecutadas

Ejecutar `npm test` con Node.js 24. Las pruebas usan archivos temporales y no modifican los registros locales del usuario.

Se validan el dominio POO, límites salariales históricos, redondeo, entradas inválidas, duplicados, registro, búsqueda, filtros, eliminación por ID, aislamiento del archivo de datos, errores de archivos corruptos, persistencia después de reiniciar y carga ficticia no destructiva. También se comprueba la existencia de los recursos y selectores del frontend y las rutas de la solución C#.

**Resultado de la revisión: 14 pruebas aprobadas.**

El entorno no disponía de Chromium utilizable ni de Visual Studio/MSBuild para Windows. No se completaron las pruebas de interfaz en navegador real ni la compilación de Windows Forms en este entorno. El workflow incluye compilación de escritorio en Windows para comprobarla al publicar.

## Verificación manual de la web

1. Ejecutar `npm start` y abrir 127.0.0.1:3001.
2. Cargar ejemplos ficticios; comprobar 5 registros (3 de tiempo completo y 2 de tiempo parcial).
3. Buscar por nombre, identificación e ID; combinar filtros.
4. Registrar otro empleado y confirmar rechazo de la misma identificación.
5. Abrir detalle y revisar importes individuales.
6. Consultar Nómina y confirmar totales.
7. Eliminar un registro por su botón Eliminar; confirmar y verificar la lista.
8. Reiniciar el servidor y comprobar persistencia.
9. Revisar presentación en escritorio y pantalla móvil (390 px).

## Prueba opcional de navegador

En una copia del repositorio:
```bash
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/browser-smoke.mjs
```
El script utiliza un archivo temporal y no altera los registros habituales.

## Verificación en Windows Forms

Abrir la solución con Visual Studio, compilar y ejecutar. Agregar dos registros con identificaciones numéricas diferentes, consultar listas y buscar por ID, eliminar un registro con confirmación y calcular los totales. Reabrir la aplicación y comprobar que los datos persisten en los archivos locales.

No es una prueba de conformidad fiscal ni una auditoría de seguridad.
