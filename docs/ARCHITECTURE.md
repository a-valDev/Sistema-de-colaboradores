# Arquitectura

Existen dos aplicaciones independientes que muestran el mismo problema académico.

## Escritorio (C#)

```mermaid
flowchart LR
    A[Windows Forms] --> B[LogicaNegocios]
    B --> C[Entidades POO]
    B --> D[AccesoDatos]
    D --> E[TXT jornada completa]
    D --> F[TXT jornada parcial]
```

Las clases Persona, Empleado, EmpleadoTiempoCompleto y EmpleadoTiempoParcial conservan el diseño de herencia original. Los formularios delegan el registro, consulta y eliminación en la capa de lógica y acceso a datos. Se preserva el formato TXT de 13 campos separados por barras, con formato numérico invariante y rutas de almacenamiento por usuario.

## Demostración web (JavaScript)

```mermaid
flowchart LR
    A[Interfaz web] -->|JSON| B[API HTTP local]
    B --> C[Dominio POO]
    B --> D[EmployeeStore]
    D --> E[Archivo de texto JSON]
```

- `domain.js`: Persona, Empleado y especializaciones por jornada; validación, filtros y cálculo de nómina.
- `store.js`: registro, consulta y eliminación por ID. Escritura mediante archivo temporal y cambio de nombre, con validación del estado leído y rechazo de identificaciones duplicadas.
- `server.js`: rutas HTTP, entrega de archivos estáticos y manejo de errores.
- `app.js`: eventos de la interfaz, llamadas API y presentación segura mediante texto en el DOM.

Los montos se almacenan en centavos enteros. La aplicación utiliza un archivo JSON en lugar de SQL para preservar la naturaleza del ejercicio de archivos. La demostración está diseñada para un único proceso local. Los dos programas no sincronizan datos entre sí.

## Contrato REST

| Método | Ruta | Resultado |
| --- | --- | --- |
| GET | /api/health | Estado del servicio |
| GET | /api/employees | Lista y resumen global. Filtros q, type, range opcionales |
| GET | /api/employees/:id | Detalle individual |
| POST | /api/employees | Registro válido, ID generado y datos salariales calculados |
| DELETE | /api/employees/:id | Eliminación por ID exacto |
| POST | /api/demo | Carga ficticia en lista vacía |

Ejemplo de registro:

```json
{
  "firstName": "Persona",
  "lastName": "Demo",
  "secondLastName": "Uno",
  "document": "DEMO-006",
  "age": 25,
  "type": "full-time",
  "grossSalary": "950000"
}
```

Se espera moneda CRC, valores positivos y máximo dos decimales. El salario neto y las deducciones se calculan en el servidor. Los porcentajes históricos de la tarea se aplican como una simulación de tramos progresivos, sin afirmar que sean válidos en la legislación vigente.
