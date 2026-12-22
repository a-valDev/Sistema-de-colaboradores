using System;
using System.IO;

namespace Proyecto
{
    internal static class DataPaths
    {
        private static string Root
        {
            get
            {
                var path = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "EmployeeManagement", "Data");
                Directory.CreateDirectory(path);
                return path;
            }
        }

        public static string FullTime { get { return EnsureFile("employees-full-time.txt"); } }
        public static string PartTime { get { return EnsureFile("employees-part-time.txt"); } }

        private static string EnsureFile(string fileName)
        {
            string path = Path.Combine(Root, fileName);
            if (!File.Exists(path))
                using (File.Create(path)) { }
            return path;
        }
    }
}
