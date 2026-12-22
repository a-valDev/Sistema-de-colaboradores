using System;

namespace Proyecto
{
    public class Persona
    {
        public string Nombre { get; set; }
        public string Apellido1 { get; set; }
        public string Apellido2 { get; set; }
        public int Cedula { get; set; }
        public int Edad { get; set; }
        public string NombreCompleto { get; set; }
    }

    public class Empleado : Persona
    {
        public string Tipo { get; set; }
        public double SalarioBruto { get; set; }
        public double SalarioNeto { get; set; }
        public string Impuesto { get; set; }
        public double SalarioTrimestral { get; set; }
        public double SalarioSemestral { get; set; }
        public double SalarioAnual { get; set; }

        // Tasas históricas de un ejercicio académico, no normativa tributaria vigente.
        public string ImpuestoCCSSRenta()
        {
            if (SalarioBruto > 1500000) return "10.75%, 10%, 15%, 20%";
            if (SalarioBruto > 1000000) return "10.75%, 10%, 15%";
            if (SalarioBruto > 800000) return "10.75%, 10%";
            return "10.75%";
        }

        private static decimal RoundMoney(decimal amount)
        {
            return Math.Round(amount, 2, MidpointRounding.AwayFromZero);
        }

        public double CalcularSalarioTrimestral() { return (double)RoundMoney((decimal)SalarioNeto * 3); }
        public double CalcularSalarioSemestral() { return (double)RoundMoney((decimal)SalarioNeto * 6); }
        public double CalcularSalarioAnual() { return (double)RoundMoney((decimal)SalarioNeto * 12); }

        public double CalcularSalarioNeto()
        {
            decimal gross = (decimal)SalarioBruto;
            decimal social = RoundMoney(gross * 0.1075m);
            decimal rate10 = Math.Max(0m, Math.Min(gross, 1000000m) - 800000m);
            decimal rate15 = Math.Max(0m, Math.Min(gross, 1500000m) - 1000000m);
            decimal rate20 = Math.Max(0m, gross - 1500000m);
            decimal income = RoundMoney(rate10 * 0.10m + rate15 * 0.15m + rate20 * 0.20m);
            return (double)(gross - social - income);
        }
    }

    public class EmpleadoTiempoCompleto : Empleado
    {
        public int IdEmpeladoTiempoCompleto { get; set; }
    }

    public class EmpleadoTiempoParcial : Empleado
    {
        public int IdEmpeladoTiempoParcial { get; set; }
    }
}
