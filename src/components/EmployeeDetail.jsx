import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getEmployeeById, getDepartments, getProjects, getWorkons } from '../config/api';

function EmployeeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [departmentName, setDepartmentName] = useState('');
  const [employeeProjects, setEmployeeProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEmployeeDetails = async () => {
      try {
        setLoading(true);
        // Fetch employee data
        let empRes;
        try {
          empRes = await getEmployeeById(id);
        } catch (err) {
          // Employee not found or network error for this ID
          alert('Nhân viên không tồn tại hoặc ID không hợp lệ!');
          navigate('/');
          return;
        }

        const empData = empRes.data;
        if (!empData || !empData.id) {
          alert('Nhân viên không tồn tại!');
          navigate('/');
          return;
        }

        setEmployee(empData);

        // Fetch related tables
        const [depRes, projRes, workRes] = await Promise.all([
          getDepartments(),
          getProjects(),
          getWorkons()
        ]);

        // Map department name
        const departments = depRes.data;
        const dept = departments.find(d => String(d.id) === String(empData.depId));
        setDepartmentName(dept ? dept.depName : 'Chưa xác định');

        // Map projects employee works on
        const allProjects = projRes.data;
        const allWorkons = workRes.data;

        const matchedWorkons = allWorkons.filter(w => String(w.empId) === String(empData.id));
        const projectsList = matchedWorkons.map(w => {
          const proj = allProjects.find(p => String(p.id) === String(w.proId));
          return {
            proName: proj ? proj.proName : 'Dự án không xác định',
            workHours: w.workHours
          };
        });
        setEmployeeProjects(projectsList);

      } catch (err) {
        console.error(err);
        setError('Có lỗi xảy ra khi tải thông tin chi tiết nhân viên.');
      } finally {
        setLoading(false);
      }
    };

    fetchEmployeeDetails();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="text-center mt-5">
        <h4>Loading information...</h4>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger mt-5">
        {error}
        <div className="mt-3">
          <button className="btn btn-secondary" onClick={() => navigate('/')}>
            Quay lại trang chủ
          </button>
        </div>
      </div>
    );
  }

  if (!employee) return null;

  const fullName = employee.empName
    ? `${employee.empName.lastName} ${employee.empName.firstName}`
    : '';

  return (
    <div className="row justify-content-center">
      <div className="col-md-8 col-lg-7">
        <div className="card my-5 shadow-sm p-4">
          <h2 className="text-center border-bottom pb-3 mb-4 fw-bold text-secondary">
            Employee Profile: {fullName}
          </h2>

          {/* Employee Details Grid */}
          <div className="row mb-4">
            <div className="col-sm-6 mb-3">
              <span className="fw-semibold">Mã nhân viên: </span>
              <span>{employee.id}</span>
            </div>
            <div className="col-sm-6 mb-3">
              <span className="fw-semibold">Giới tính: </span>
              <span>{employee.empGender}</span>
            </div>
            <div className="col-sm-6 mb-3">
              <span className="fw-semibold">Ngày sinh: </span>
              <span>{employee.empBirthdate}</span>
            </div>
            <div className="col-sm-6 mb-3">
              <span className="fw-semibold">Mức lương: </span>
              <span>{new Intl.NumberFormat('vi-VN').format(employee.empSalary)} VNĐ</span>
            </div>
            <div className="col-sm-6 mb-3">
              <span className="fw-semibold">Phòng ban: </span>
              <span>{departmentName}</span>
            </div>
            <div className="col-sm-6 mb-3">
              <span className="fw-semibold">Mã người giám sát: </span>
              <span>{employee.supervisorId !== null && employee.supervisorId !== undefined ? employee.supervisorId : '-'}</span>
            </div>
          </div>

          {/* Dependents Section */}
          <div className="mb-4">
            <h5 className="fw-bold border-bottom pb-2 text-dark">
              Người phụ thuộc ({employee.dependents ? employee.dependents.length : 0})
            </h5>
            {employee.dependents && employee.dependents.length > 0 ? (
              <div className="table-responsive">
                <table className="table table-bordered table-sm align-middle mt-2">
                  <thead className="table-secondary">
                    <tr>
                      <th>Họ và tên</th>
                      <th>Ngày sinh</th>
                      <th>Quan hệ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employee.dependents.map((dep, index) => (
                      <tr key={index}>
                        <td>{dep.fullName}</td>
                        <td>{dep.birthDate}</td>
                        <td>{dep.relationship}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-muted my-2 italic">No dependents</div>
            )}
          </div>

          {/* Projects Participating Section */}
          <div className="mb-4">
            <h5 className="fw-bold border-bottom pb-2 text-dark">
              Dự án đang tham gia
            </h5>
            {employeeProjects.length > 0 ? (
              <ul className="list-group list-group-flush mt-2">
                {employeeProjects.map((proj, index) => (
                  <li key={index} className="list-group-item ps-0 py-2 border-0">
                    <span className="fw-semibold">{proj.proName}</span> - Assigned hours: {proj.workHours} hours
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-muted my-2 italic">Has not participated in any project</div>
            )}
          </div>

          {/* Actions */}
          <div className="text-center mt-4">
            <button className="btn btn-secondary px-4" onClick={() => navigate('/')}>
              Quay lại danh sách
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EmployeeDetail;
