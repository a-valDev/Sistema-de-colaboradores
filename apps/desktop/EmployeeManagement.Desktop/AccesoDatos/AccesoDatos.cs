using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Text;

namespace Proyecto
{
    public class AccesoDatos
    {
        private static readonly CultureInfo Format = CultureInfo.InvariantCulture;

        private static bool Save(Empleado employee, int id, string path)
        {
            string[] data = {
                employee.Tipo, employee.Nombre, employee.Apellido1, employee.Apellido2,
                employee.Cedula.ToString(Format), employee.Edad.ToString(Format),
                employee.SalarioBruto.ToString(Format), employee.SalarioNeto.ToString(Format),
                employee.Impuesto, employee.SalarioTrimestral.ToString(Format),
                employee.SalarioSemestral.ToString(Format), employee.SalarioAnual.ToString(Format),
                id.ToString(Format)
            };
            foreach (string field in data)
                if (field == null || field.IndexOfAny(new[] { '/', '\r', '\n' }) >= 0)
                    throw new ArgumentException("Los campos no pueden contener barras ni saltos de línea.");

            File.AppendAllText(path, string.Join("/", data) + Environment.NewLine, Encoding.UTF8);
            return true;
        }

        public bool GuardarEmpleadoTiempoCompleto(EmpleadoTiempoCompleto employee, string path)
        {
            return Save(employee, employee.IdEmpeladoTiempoCompleto, path);
        }

        public bool GuardarEmpleadoTiempoParcial(EmpleadoTiempoParcial employee, string path)
        {
            return Save(employee, employee.IdEmpeladoTiempoParcial, path);
        }

        private static List<T> Load<T>(string path, Action<T, int> setId) where T : Empleado, new()
        {
            var result = new List<T>();
            int lineNumber = 0;
            foreach (string line in File.ReadLines(path, Encoding.UTF8))
            {
                lineNumber++;
                if (string.IsNullOrWhiteSpace(line)) continue;
                string[] c = line.Split('/');
                if (c.Length != 13)
                    throw new IOException("Registro inválido en la línea " + lineNumber + ".");
                try
                {
                    var employee = new T {
                        Tipo = c[0], Nombre = c[1], Apellido1 = c[2], Apellido2 = c[3],
                        NombreCompleto = string.Join(" ", c[1], c[2], c[3]),
                        Cedula = int.Parse(c[4], Format), Edad = int.Parse(c[5], Format),
                        SalarioBruto = double.Parse(c[6], Format), SalarioNeto = double.Parse(c[7], Format),
                        Impuesto = c[8], SalarioTrimestral = double.Parse(c[9], Format),
                        SalarioSemestral = double.Parse(c[10], Format), SalarioAnual = double.Parse(c[11], Format)
                    };
                    setId(employee, int.Parse(c[12], Format));
                    result.Add(employee);
                }
                catch (FormatException ex) { throw new IOException("Registro inválido en la línea " + lineNumber + ".", ex); }
                catch (OverflowException ex) { throw new IOException("Registro fuera de rango en la línea " + lineNumber + ".", ex); }
            }
            return result;
        }

        public List<EmpleadoTiempoCompleto> LeerRegistrosEmpleadosTiempoCompleto(string path)
        {
            return Load<EmpleadoTiempoCompleto>(path, (employee, id) => employee.IdEmpeladoTiempoCompleto = id);
        }

        public List<EmpleadoTiempoParcial> LeerRegistrosEmpleadoTiempoParcial(string path)
        {
            return Load<EmpleadoTiempoParcial>(path, (employee, id) => employee.IdEmpeladoTiempoParcial = id);
        }
    }
}
