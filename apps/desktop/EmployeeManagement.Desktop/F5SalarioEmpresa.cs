using System;
using System.Linq;
using System.Windows.Forms;

namespace Proyecto
{
    public partial class F5SalarioEmpresa : Form
    {
        private readonly LogicaNegocios LN = new LogicaNegocios();

        public F5SalarioEmpresa()
        {
            InitializeComponent();
            txtTotalSalarioBruto.ReadOnly = true;
            txtTotalSalarioNeto.ReadOnly = true;
            Text = "Nómina simulada (ejercicio académico)";
        }

        private void SalarioEmpresa_Load(object sender, EventArgs e)
        {
            lvSalarioEmpresa.View = View.Details;
            lvSalarioEmpresa.Columns.Add("Salario bruto", 140);
            lvSalarioEmpresa.Columns.Add("Salario neto simulado", 160);
            lvSalarioEmpresa.Columns.Add("Nombre completo", 200);
            lvSalarioEmpresa.Columns.Add("Jornada", 200);
            btnCalcularSalarioEmpresa_Click(sender, e);
        }

        private void btnCalcularSalarioEmpresa_Click(object sender, EventArgs e)
        {
            try
            {
                var employees = LN.ObtenerEmpleados();
                lvSalarioEmpresa.Items.Clear();
                foreach (Empleado employee in employees)
                    lvSalarioEmpresa.Items.Add(new ListViewItem(new[] { employee.SalarioBruto.ToString("N2"),
                        employee.SalarioNeto.ToString("N2"), employee.NombreCompleto, employee.Tipo }));
                txtTotalSalarioBruto.Text = employees.Sum(employee => (decimal)employee.SalarioBruto).ToString("N2");
                txtTotalSalarioNeto.Text = employees.Sum(employee => (decimal)employee.SalarioNeto).ToString("N2");
            }
            catch (Exception ex) { MessageBox.Show("No se pudo calcular: " + ex.Message, "Error"); }
        }

        private void btnMenu_Click(object sender, EventArgs e) { Hide(); }
    }
}
