using System;
using System.Linq;
using System.Windows.Forms;

namespace Proyecto
{
    public partial class F4ListaEmpleados : Form
    {
        private readonly LogicaNegocios LN = new LogicaNegocios();

        public F4ListaEmpleados()
        {
            InitializeComponent();
            cboEmpleado.DataSource = new[] { "Lista general", "Tiempo completo", "Tiempo parcial" };
            cboEmpleado.SelectedIndex = 0;
            cboEmpleado.DropDownStyle = ComboBoxStyle.DropDownList;
        }

        private void ListaEmpleados_Load(object sender, EventArgs e)
        {
            lvListaEmpleados.View = View.Details;
            string[] columns = { "Jornada", "ID", "Nombre completo", "Edad", "Identificación", "Salario bruto", "Salario neto",
                "Deducciones simuladas", "Trimestral", "Semestral", "Anual" };
            foreach (string column in columns) lvListaEmpleados.Columns.Add(column, column == "Nombre completo" ? 200 : 135);
            btnMostrar_Click(sender, e);
        }

        private void btnMostrar_Click(object sender, EventArgs e)
        {
            try
            {
                var list = LN.ObtenerEmpleados().Where(employee =>
                    cboEmpleado.SelectedIndex <= 0 ||
                    (cboEmpleado.SelectedIndex == 1 && employee is EmpleadoTiempoCompleto) ||
                    (cboEmpleado.SelectedIndex == 2 && employee is EmpleadoTiempoParcial));
                lvListaEmpleados.Items.Clear();
                foreach (Empleado employee in list)
                {
                    lvListaEmpleados.Items.Add(new ListViewItem(new[] {
                        employee.Tipo, LogicaNegocios.ObtenerId(employee).ToString(), employee.NombreCompleto,
                        employee.Edad.ToString(), employee.Cedula.ToString(), employee.SalarioBruto.ToString("N2"),
                        employee.SalarioNeto.ToString("N2"), employee.Impuesto, employee.SalarioTrimestral.ToString("N2"),
                        employee.SalarioSemestral.ToString("N2"), employee.SalarioAnual.ToString("N2")
                    }));
                }
            }
            catch (Exception ex) { MessageBox.Show("No se pudo cargar: " + ex.Message, "Error"); }
        }

        private void btnLimpiar_Click(object sender, EventArgs e) { cboEmpleado.SelectedIndex = 0; lvListaEmpleados.Items.Clear(); }
        private void btnMenu_Click(object sender, EventArgs e) { Hide(); }
    }
}
