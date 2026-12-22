# Registro de cambios · 2.0.0

## Windows Forms
- Solución y proyecto renombrados; recursos, eventos y diseñador originales conservados.
- Se corrigieron rutas absolutas dependientes del equipo original.
- Se añadió inicialización automática de los archivos TXT en la carpeta local del usuario.
- Registro validado; identificación única y generación de ID secuencial para los registros existentes.
- Eliminación por ID exacto con confirmación, y mensaje de error cuando no se encuentra.
- Refactorización de listados, búsqueda y cálculo de nómina para evitar duplicación de lógica y filas.
- Formato numérico estable y redondeo monetario explícito.
- Retirada de los registros de ejemplo originales, archivos binarios y resultados de compilación.

## Demostración web
- Panel responsivo con navegación, directorio, búsqueda, filtros y resumen de nómina.
- Implementación portable con API REST local y persistencia de archivos JSON.
- Herencia por tipos de jornada, validación, IDs secuenciales persistentes y datos de demostración ficticios.
- Cálculo de montos en centavos enteros y proyecciones.
- Pruebas de dominio, API, persistencia y estructura.
- Configuración para VS Code y GitHub Actions. El pipeline de Windows está preparado para compilar la solución de escritorio tras la publicación.
