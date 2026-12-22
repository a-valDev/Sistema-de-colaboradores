# Employee Management System

Sistema académico de gestión de empleados desarrollado originalmente como aplicación de escritorio en C# y Windows Forms para el curso de Programación Orientada a Objetos. La edición de portafolio reorganiza el código, corrige problemas de persistencia y añade una demostración web local, sin eliminar la aplicación de escritorio.

## Funcionalidades

- Registro de personal con identificadores generados automáticamente.
- Clasificación entre tiempo completo y tiempo parcial.
- Consulta por nombre, identificación, edad, ID, jornada y rango salarial.
- Listado y eliminación por ID exacto, con confirmación.
- Cálculo académico de salario bruto, neto, deducciones y proyecciones trimestral, semestral y anual.
- Consolidación de la nómina de la empresa.
- Persistencia local en archivos de texto, sin base de datos externa.

## Ejecutar la demostración web

**Requisito:** Node.js 24 (LTS). No requiere instalación de paquetes externos ni conexión a Internet para la ejecución.

1. Abrir la carpeta `employee-management` en Visual Studio Code.
2. Abrir la terminal integrada.
3. Ejecutar:

```bash
npm start
```

Abrir [http://127.0.0.1:3001](http://127.0.0.1:3001). Se utiliza el puerto 3001 para que pueda coexistir con el proyecto de restaurante.

La pantalla comienza sin empleados. El botón **Cargar datos de ejemplo** agrega cinco registros ficticios. También es posible crear registros manualmente y consultar la nómina.

| Comando | Descripción |
| --- | --- |
| `npm start` | Abre el servidor web local |
| `npm run dev` | Ejecuta con recarga del servidor |
| `npm test` | Ejecuta pruebas de dominio, API y estructura |

La información se conserva en `data/employees.json`, excluido de Git. Para reiniciar la demostración, detener el servidor y borrar ese archivo únicamente si se desea perder todos los registros locales.

En caso de que el puerto esté ocupado, PowerShell permite configurarlo antes de arrancar:

```powershell
$env:PORT = "3002"
npm start
```

## Ejecutar la aplicación original de C#

1. En Windows, instalar Visual Studio con la carga de trabajo de desarrollo de escritorio de .NET y el Developer/Targeting Pack de .NET Framework 4.7.2.
2. Abrir `apps/desktop/EmployeeManagement.sln`.
3. Compilar y ejecutar la solución.

La aplicación de escritorio usa su interfaz Windows Forms original. Se conservan los formularios y se refactorizan sus capas de entidades, acceso a datos y lógica de negocio. Guarda dos archivos de texto (por jornada) en la carpeta `%LOCALAPPDATA%\EmployeeManagement\Data`, sin depender de rutas personales de otro equipo. Esta versión no comparte datos con la demostración web.

La compilación y ejecución de Windows Forms necesitan Windows; en la revisión de entrega solo se comprobó estáticamente la estructura del proyecto C#.

## Estructura del proyecto

```text
employee-management/
├── apps/
│   ├── desktop/           # Solución original C# Windows Forms refactorizada
│   ├── api/src/           # Dominio POO, persistencia de archivos y API web local
│   └── web/               # Panel de gestión HTML, CSS y JavaScript
├── samples/               # Cinco registros de ejemplo ficticios
├── docs/
├── tests/
├── .github/workflows/
├── .vscode/
├── LICENSE
├── package.json
└── README.md
```

## Tecnologías

| Componente | Tecnologías |
| --- | --- |
| Aplicación académica de escritorio | C#, .NET Framework 4.7.2, Windows Forms, archivos TXT |
| Demostración web | HTML5, CSS, JavaScript, Node.js 24, API REST, archivo JSON |
| Calidad | Pruebas automáticas con Node.js, pipeline de GitHub Actions |

- [Arquitectura y modelo de dominio](docs/ARCHITECTURE.md)
- [Guía de pruebas y alcance](docs/QA.md)
- [Registro de cambios](docs/CHANGELOG.md)

## Alcance y créditos

La nómina utiliza los tramos y porcentajes de un ejercicio académico histórico. No calcula impuestos, salarios ni obligaciones legales vigentes y no debe utilizarse para una planilla real. La demostración web opera únicamente en el equipo local, sin autenticación ni control de acceso de producción.

Se retiraron los registros originales, ejecutables y archivos de compilación del repositorio. Utilice los registros ficticios incluidos y no ingrese información real de empleados.

Se conserva la licencia MIT y el aviso de copyright del archivo fuente, atribuido a Sebastián Quirós Esquivel. La edición de portafolio se basa en el proyecto facilitado y contiene refactorización y una adaptación web posterior. Antes de publicar o incluir como proyecto individual, confirme los créditos y contribuciones del proyecto original. Consulte `LICENSE`.
