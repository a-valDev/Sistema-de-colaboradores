using System;
using System.Linq;
using System.Windows.Forms;

namespace Proyecto
{
    public partial class F3BuscarEmpleado : Form
    {
        private readonly LogicaNegocios LN = new LogicaNegocios();

        public F3BuscarEmpleado()
        {
            InitializeComponent();
            cboTipoEmpleado.DataSource = new[] { "Empleado de Tiempo Completo", "Empleado de Tiempo Parcial" };
            cboTipoEmpleado.SelectedIndex = -1;
            cboTipoEmpleado.DropDownStyle = ComboBoxStyle.DropDownList;
            cboSalarioBruto.DataSource = new[] { "Hasta 800000", "800000 a 1000000", "1000000 a 1500000", "Más de 1500000" };
            cboSalarioBruto.SelectedIndex = -1;
            cboSalarioBruto.DropDownStyle = ComboBoxStyle.DropDownList;
            lvListaBuscarEmpleados.FullRowSelect = true;
            lvListaBuscarEmpleados.MultiSelect = false;
            lvListaBuscarEmpleados.SelectedIndexChanged += (sender, args) => {
                if (lvListaBuscarEmpleados.SelectedItems.Count == 1)
                    txtEliminar.Text = lvListaBuscarEmpleados.SelectedItems[0].Text;
            };
        }

        private void F3BuscarEmpleado_Load(object sender, EventArgs e)
        {
            lvListaBuscarEmpleados.View = View.Details;
            string[] columns = { "ID", "Nombre completo", "Identificación", "Edad", "Salario bruto", "Salario neto",
                "Deducciones simuladas", "Trimestral", "Semestral", "Anual", "Jornada" };
            foreach (string column in columns) lvListaBuscarEmpleados.Columns.Add(column, column == "Nombre completo" ? 200 : 135);
        }

        private bool Matches(Empleado employee, string query)
        {
            if (cboTipoEmpleado.SelectedIndex == 0 && !(employee is EmpleadoTiempoCompleto)) return false;
            if (cboTipoEmpleado.SelectedIndex == 1 && !(employee is EmpleadoTiempoParcial)) return false;
            switch (cboSalarioBruto.SelectedIndex)
            {
                case 0: if (employee.SalarioBruto > 800000) return false; break;
                case 1: if (employee.SalarioBruto <= 800000 || employee.SalarioBruto > 1000000) return false; break;
                case 2: if (employee.SalarioBruto <= 1000000 || employee.SalarioBruto > 1500000) return false; break;
                case 3: if (employee.SalarioBruto <= 1500000) return false; break;
            }
            return query.Length == 0 || employee.NombreCompleto.IndexOf(query, StringComparison.OrdinalIgnoreCase) >= 0
                || employee.Cedula.ToString() == query || employee.Edad.ToString() == query
                || LogicaNegocios.ObtenerId(employee).ToString() == query;
        }

        private void btnBuscar_Click(object sender, EventArgs e)
        {
            try
            {
                var list = LN.ObtenerEmpleados().Where(employee => Matches(employee, txtBuscar.Text.Trim())).ToList();
                lvListaBuscarEmpleados.Items.Clear();
                foreach (Empleado employee in list)
                {
                    lvListaBuscarEmpleados.Items.Add(new ListViewItem(new[] {
                        LogicaNegocios.ObtenerId(employee).ToString(), employee.NombreCompleto,
                        employee.Cedula.ToString(), employee.Edad.ToString(), employee.SalarioBruto.ToString("N2"),
                        employee.SalarioNeto.ToString("N2"), employee.Impuesto, employee.SalarioTrimestral.ToString("N2"),
                        employee.SalarioSemestral.ToString("N2"), employee.SalarioAnual.ToString("N2"), employee.Tipo
                    }));
                }
            }
            catch (Exception ex) { MessageBox.Show("No se pudo buscar: " + ex.Message, "Error"); }
        }

        private void btnEliminarEmpleado_Click(object sender, EventArgs e)
        {
            int id;
            if (!int.TryParse(txtEliminar.Text.Trim(), out id) || id < 1)
            {
                MessageBox.Show("Seleccione un registro o ingrese el ID exacto.");
                return;
            }
            try
            {
                var employee = LN.ObtenerEmpleados().FirstOrDefault(item => LogicaNegocios.ObtenerId(item) == id);
                if (employee == null) { MessageBox.Show("No se encontró ese ID."); return; }
                if (MessageBox.Show("¿Eliminar a " + employee.NombreCompleto + " (ID " + id + ")?",
                    "Confirmar eliminación", MessageBoxButtons.YesNo, MessageBoxIcon.Warning) != DialogResult.Yes) return;
                string path = employee is EmpleadoTiempoCompleto ? DataPaths.FullTime : DataPaths.PartTime;
                bool deleted = LN.BorrarEmpleado(path, id.ToString());
                MessageBox.Show(deleted ? "Empleado eliminado." : "No se encontró ese ID.");
                if (deleted) { txtEliminar.Clear(); btnBuscar_Click(sender, e); }
            }
            catch (Exception ex) { MessageBox.Show("No se pudo eliminar: " + ex.Message, "Error"); }
        }

        private void btnLimpiar_Click(object sender, EventArgs e)
        {
            cboTipoEmpleado.SelectedIndex = -1;
            cboSalarioBruto.SelectedIndex = -1;
            txtBuscar.Clear();
            txtEliminar.Clear();
        }

        private void btnLimpiarLista_Click(object sender, EventArgs e) { lvListaBuscarEmpleados.Items.Clear(); }
        private void btnMenu_Click(object sender, EventArgs e) { Hide(); }
        private void txtBuscar_TextChanged(object sender, EventArgs e) { }
        private void cboSalarioBruto_SelectedIndexChanged(object sender, EventArgs e) { }
    }
}
