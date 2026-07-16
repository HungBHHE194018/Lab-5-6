import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDepartments, createEmployee } from '../config/api';

function EmployeeCreate() {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [salary, setSalary] = useState('');
  const [gender, setGender] = useState('Male');
  const [birthDate, setBirthDate] = useState('1990-01-01');
  const [depId, setDepId] = useState('');
  const [departments, setDepartments] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res = await getDepartments();
        setDepartments(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchDepartments();
  }, []);

  const validate = () => {
    const newErrors = {};
    if (!lastName || !lastName.trim()) {
      newErrors.lastName = 'Last Name (Họ) is required and cannot be empty or contain only whitespace.';
    }
    if (!firstName || !firstName.trim()) {
      newErrors.firstName = 'First Name (Tên) is required and cannot be empty or contain only whitespace.';
    }
    if (!salary) {
      newErrors.salary = 'Salary (Mức lương) is required.';
    } else {
      const numSalary = Number(salary);
      if (isNaN(numSalary) || numSalary <= 0) {
        newErrors.salary = 'Salary (Mức lương) must be a positive number greater than 0.';
      }
    }
    if (!depId) {
      newErrors.depId = 'Please select a department.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const newEmployee = {
      empName: {
        firstName: firstName.trim(),
        lastName: lastName.trim()
      },
      empSalary: Number(salary),
      empGender: gender,
      empBirthdate: birthDate,
      depId: Number(depId),
      supervisorId: null,
      dependents: []
    };

    try {
      await createEmployee(newEmployee);
      alert('Thêm nhân viên mới thành công!');
      navigate('/');
    } catch (err) {
      console.error(err);
      alert('Đã xảy ra lỗi khi lưu nhân viên mới.');
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-6 col-lg-5">
        <div className="card my-5 shadow-sm p-4">
          <h2 className="text-center mb-4 fw-bold">Create New Employee</h2>
          
          <form onSubmit={handleSave}>
            {/* Last Name */}
            <div className="mb-3">
              <label className="form-label fw-semibold">Last Name (Họ)</label>
              <input
                type="text"
                className={`form-control ${errors.lastName ? 'is-invalid' : ''}`}
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
              {errors.lastName && (
                <div className="text-danger mt-1 small">{errors.lastName}</div>
              )}
            </div>

            {/* First Name */}
            <div className="mb-3">
              <label className="form-label fw-semibold">First Name (Tên)</label>
              <input
                type="text"
                className={`form-control ${errors.firstName ? 'is-invalid' : ''}`}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
              {errors.firstName && (
                <div className="text-danger mt-1 small">{errors.firstName}</div>
              )}
            </div>

            {/* Salary */}
            <div className="mb-3">
              <label className="form-label fw-semibold">Salary (Mức lương)</label>
              <input
                type="number"
                className={`form-control ${errors.salary ? 'is-invalid' : ''}`}
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
              />
              {errors.salary && (
                <div className="text-danger mt-1 small">{errors.salary}</div>
              )}
            </div>

            {/* Gender */}
            <div className="mb-3">
              <label className="form-label fw-semibold">Gender (Giới tính)</label>
              <select
                className="form-select"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            {/* Birthdate */}
            <div className="mb-3">
              <label className="form-label fw-semibold">Birthdate</label>
              <input
                type="date"
                className="form-control"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
              />
            </div>

            {/* Department */}
            <div className="mb-4">
              <label className="form-label fw-semibold">Department (Phòng ban)</label>
              <select
                className={`form-select ${errors.depId ? 'is-invalid' : ''}`}
                value={depId}
                onChange={(e) => setDepId(e.target.value)}
              >
                {departments.map(dep => (
                  <option key={dep.id} value={dep.id}>
                    {dep.depName}
                  </option>
                ))}
              </select>
              {errors.depId && (
                <div className="text-danger mt-1 small">{errors.depId}</div>
              )}
            </div>

            {/* Form Actions */}
            <div className="d-flex justify-content-between">
              <button type="submit" className="btn btn-secondary px-4">
                Save
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary px-4"
                onClick={() => navigate('/')}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EmployeeCreate;
