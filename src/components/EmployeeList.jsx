import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getEmployees, getDepartments, getProjects, getWorkons, deleteEmployee } from '../config/api';

function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [projects, setProjects] = useState([]);
  const [workons, setWorkons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartments, setSelectedDepartments] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [empRes, depRes, projRes, workRes] = await Promise.all([
          getEmployees(),
          getDepartments(),
          getProjects(),
          getWorkons()
        ]);
        setEmployees(empRes.data);
        setDepartments(depRes.data);
        setProjects(projRes.data);
        setWorkons(workRes.data);
      } catch (err) {
        console.error(err);
        setError('Có lỗi xảy ra khi tải dữ liệu từ máy chủ.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa nhân viên này không?')) {
      try {
        await deleteEmployee(id);
        setEmployees(employees.filter(emp => emp.id !== id));
      } catch (err) {
        console.error(err);
        alert('Xóa nhân viên thất bại.');
      }
    }
  };

  const getDepartmentName = (depId) => {
    const dept = departments.find(d => String(d.id) === String(depId));
    return dept ? dept.depName : 'Chưa xác định';
  };

  const formatProjectHours = (empId) => {
    const empWorkons = workons.filter(w => String(w.empId) === String(empId));
    if (empWorkons.length === 0) return 'Chưa tham gia';
    
    return empWorkons.map(w => {
      const proj = projects.find(p => String(p.id) === String(w.proId));
      const projName = proj ? proj.proName : 'Dự án không xác định';
      return `${projName} (${w.workHours} giờ)`;
    }).join('; ');
  };

  // Sort employees by empSalary descending by default
  const sortedEmployees = [...employees].sort((a, b) => b.empSalary - a.empSalary);

  // Filter employees based on search and selected departments
  const filteredEmployees = sortedEmployees.filter(emp => {
    const fullName = emp.empName ? `${emp.empName.lastName} ${emp.empName.firstName}`.toLowerCase() : '';
    const matchesSearch = fullName.includes(searchQuery.toLowerCase());
    
    const matchesDep = selectedDepartments.length === 0 || selectedDepartments.includes(String(emp.depId));
    
    return matchesSearch && matchesDep;
  });

  if (loading) {
    return <div className="text-center mt-5"><h4>Đang tải dữ liệu...</h4></div>;
  }

  if (error) {
    return <div className="alert alert-danger mt-5">{error}</div>;
  }

  return (
    <div>
      <h2 className="text-center my-4 fw-bold">EMPLOYEE MANAGEMENT SYSTEM</h2>
      
      {/* Search and Create Row */}
      <div className="row mb-4 justify-content-between align-items-center">
        <div className="col-md-6 offset-md-3">
          <input
            type="text"
            className="form-control"
            placeholder="Tìm kiếm nhân viên theo họ tên..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="col-md-3 text-end">
          <Link to="/employee/create" className="btn btn-secondary">
            Create Employee
          </Link>
        </div>
      </div>

      <div className="row">
        {/* Sidebar Filter */}
        <div className="col-md-3">
          <div className="card p-3 shadow-sm">
            <h5 className="border-bottom pb-2 mb-3">Departments</h5>
            {departments.map(dep => (
              <div key={dep.id} className="form-check mb-2">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id={`dep-check-${dep.id}`}
                  checked={selectedDepartments.includes(String(dep.id))}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedDepartments([...selectedDepartments, String(dep.id)]);
                    } else {
                      setSelectedDepartments(selectedDepartments.filter(id => id !== String(dep.id)));
                    }
                  }}
                />
                <label className="form-check-label ms-2" htmlFor={`dep-check-${dep.id}`}>
                  {dep.depName}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Main Content Table */}
        <div className="col-md-9">
          <div className="table-responsive">
            <table className="table table-bordered table-striped align-middle">
              <thead className="table-dark">
                <tr>
                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Salary</th>
                  <th>Gender</th>
                  <th>Department</th>
                  <th>Dependents</th>
                  <th>Projects (Total Hours)</th>
                  <th style={{ width: '160px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.length > 0 ? (
                  filteredEmployees.map(emp => (
                    <tr key={emp.id}>
                      <td>{emp.id}</td>
                      <td>{emp.empName ? `${emp.empName.lastName} ${emp.empName.firstName}` : ''}</td>
                      <td>
                        {new Intl.NumberFormat('vi-VN').format(emp.empSalary)} VND
                      </td>
                      <td>{emp.empGender}</td>
                      <td>{getDepartmentName(emp.depId)}</td>
                      <td>{emp.dependents ? emp.dependents.length : 0} người</td>
                      <td>{formatProjectHours(emp.id)}</td>
                      <td>
                        <Link to={`/employee/detail/${emp.id}`} className="btn btn-secondary btn-sm me-2">
                          Detail
                        </Link>
                        <button onClick={() => handleDelete(emp.id)} className="btn btn-secondary btn-sm">
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center py-4">Không tìm thấy nhân viên nào</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EmployeeList;
