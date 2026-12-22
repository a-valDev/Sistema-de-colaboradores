using System;
using System.Globalization;
using System.Windows.Forms;

namespace Proyecto
{
    public partial class F2AgregarEmpleado : Form
    {
        private readonly LogicaNegocios LN = new LogicaNegocios();

        public F2AgregarEmpleado()
        {
            InitializeComponent();
            cboTipoEmpleado.DataSource = new[] { "Empleado de Tiempo Completo", "Empleado de Tiempo Parcial" };
            cboTipoEmpleado.SelectedIndex = -1;
            cboTipoEmpleado.DropDownStyle = ComboBoxStyle.DropDownList;
            txtId.ReadOnly = true;
        }

        private static bool ValidName(string name)
        {
            return !string.IsNullOrWhiteSpace(name) && name.Trim().Length <= 100
                && name.IndexOfAny(new[] { '/', '\r', '\n' }) < 0;
        }

        private void btnAgregarEmpleado_Click(object sender, EventArgs e)
        {
            int age, cedula;
            decimal salary;
            if (cboTipoEmpleado.SelectedIndex < 0 ||
                !ValidName(txtNombre.Text) || !ValidName(txtApellido1.Text) || !ValidName(txtApellido2.Text) ||
                !int.TryParse(txtEdad.Text, out age) || age < 18 || age > 100 ||
                !int.TryParse(txtCedula.Text, out cedula) || cedula <= 0 ||
                !decimal.TryParse(txtSalarioBruto.Text, NumberStyles.AllowDecimalPoint, CultureInfo.CurrentCulture, out salary) ||
                salary <= 0 || salary > 100000000 || decimal.Round(salary, 2) != salary)
            {
                MessageBox.Show("Revise el tipo, nombres, cédula numérica, edad (18–100) y salario positivo (hasta dos decimales, sin separadores de miles).",
                    "Datos inválidos", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return;
            }
            try
            {
                if (LN.CedulaExiste(cedula))
                {
                    MessageBox.Show("La cédula ya está registrada.", "Registro duplicado", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                    return;
                }
                int id = LN.GenerarId();
                Empleado employee = cboTipoEmpleado.SelectedIndex == 0
                    ? (Empleado)new EmpleadoTiempoCompleto { IdEmpeladoTiempoCompleto = id }
                    : new EmpleadoTiempoParcial { IdEmpeladoTiempoParcial = id };
                employee.Tipo = cboTipoEmpleado.Text;
                employee.Nombre = txtNombre.Text.Trim();
                employee.Apellido1 = txtApellido1.Text.Trim();
                employee.Apellido2 = txtApellido2.Text.Trim();
                employee.Cedula = cedula;
                employee.Edad = age;
                employee.SalarioBruto = (double)salary;
                employee.SalarioNeto = employee.CalcularSalarioNeto();
                employee.Impuesto = employee.ImpuestoCCSSRenta();
                employee.SalarioTrimestral = employee.CalcularSalarioTrimestral();
                employee.SalarioSemestral = employee.CalcularSalarioSemestral();
                employee.SalarioAnual = employee.CalcularSalarioAnual();
                if (employee is EmpleadoTiempoCompleto)
                    LN.ObtenerINFOEmpleadoTiempoCompleto((EmpleadoTiempoCompleto)employee, DataPaths.FullTime);
                else
                    LN.ObtenerINFOEmpleadoTiempoParcial((EmpleadoTiempoParcial)employee, DataPaths.PartTime);
                MessageBox.Show("Empleado registrado correctamente. ID: " + id, "Registro", MessageBoxButtons.OK, MessageBoxIcon.Information);
                btnLimpiar_Click(sender, e);
            }
            catch (Exception ex)
            {
                MessageBox.Show("No se pudo guardar: " + ex.Message, "Error", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }

        private void btnGenerarId_Click(object sender, EventArgs e)
        {
            try { txtId.Text = LN.GenerarId().ToString(); }
            catch (Exception ex) { MessageBox.Show(ex.Message, "Error"); }
        }

        private void btnLimpiar_Click(object sender, EventArgs e)
        {
            cboTipoEmpleado.SelectedIndex = -1;
            txtNombre.Clear();
            txtApellido1.Clear();
            txtApellido2.Clear();
            txtCedula.Clear();
            txtEdad.Clear();
            txtSalarioBruto.Clear();
            txtId.Clear();
        }

        private void btnMenu_Click(object sender, EventArgs e) { Hide(); }
    }
}
