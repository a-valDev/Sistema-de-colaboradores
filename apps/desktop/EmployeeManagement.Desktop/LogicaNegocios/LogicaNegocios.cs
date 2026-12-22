using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;

namespace Proyecto
{
    public class LogicaNegocios
    {
        private readonly AccesoDatos AD = new AccesoDatos();

        public bool ObtenerINFOEmpleadoTiempoCompleto(EmpleadoTiempoCompleto employee, string path)
        {
            return AD.GuardarEmpleadoTiempoCompleto(employee, path);
        }

        public bool ObtenerINFOEmpleadoTiempoParcial(EmpleadoTiempoParcial employee, string path)
        {
            return AD.GuardarEmpleadoTiempoParcial(employee, path);
        }

        public List<EmpleadoTiempoCompleto> ObtenerListaEmpleadoTiempoCompleto(string path)
        {
            return AD.LeerRegistrosEmpleadosTiempoCompleto(path);
        }

        public List<EmpleadoTiempoParcial> ObtenerListaEmpleadoTiempoParcial(string path)
        {
            return AD.LeerRegistrosEmpleadoTiempoParcial(path);
        }

        public List<Empleado> ObtenerEmpleados()
        {
            return ObtenerListaEmpleadoTiempoCompleto(DataPaths.FullTime).Cast<Empleado>()
                .Concat(ObtenerListaEmpleadoTiempoParcial(DataPaths.PartTime).Cast<Empleado>())
                .OrderBy(ObtenerId).ToList();
        }

        public static int ObtenerId(Empleado employee)
        {
            var fullTime = employee as EmpleadoTiempoCompleto;
            if (fullTime != null) return fullTime.IdEmpeladoTiempoCompleto;
            return ((EmpleadoTiempoParcial)employee).IdEmpeladoTiempoParcial;
        }

        public bool CedulaExiste(int cedula)
        {
            return ObtenerListaEmpleadoTiempoCompleto(DataPaths.FullTime).Any(e => e.Cedula == cedula)
                || ObtenerListaEmpleadoTiempoParcial(DataPaths.PartTime).Any(e => e.Cedula == cedula);
        }

        public int GenerarId()
        {
            var ids = ObtenerListaEmpleadoTiempoCompleto(DataPaths.FullTime).Select(e => e.IdEmpeladoTiempoCompleto)
                .Concat(ObtenerListaEmpleadoTiempoParcial(DataPaths.PartTime).Select(e => e.IdEmpeladoTiempoParcial));
            return checked(ids.DefaultIfEmpty(99).Max() + 1);
        }

        public bool BorrarEmpleado(string path, string idText)
        {
            int id;
            if (!int.TryParse(idText.Trim(), out id) || id < 1) return false;
            var lines = File.ReadAllLines(path, Encoding.UTF8).ToList();
            int index = lines.FindIndex(line => {
                string[] fields = line.Split('/');
                int storedId;
                return fields.Length == 13 && int.TryParse(fields[12], NumberStyles.Integer,
                    CultureInfo.InvariantCulture, out storedId) && storedId == id;
            });
            if (index < 0) return false;
            lines.RemoveAt(index);
            string temporary = path + ".tmp";
            try
            {
                File.WriteAllLines(temporary, lines, Encoding.UTF8);
                File.Replace(temporary, path, null);
            }
            finally
            {
                if (File.Exists(temporary)) File.Delete(temporary);
            }
            return true;
        }
    }
}
