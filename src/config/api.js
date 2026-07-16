import axios from 'axios';

const API_BASE_URL = 'http://localhost:9999';

export const api = axios.create({
  baseURL: API_BASE_URL
});

export const getEmployees = () => api.get('/employees');
export const getEmployeeById = (id) => api.get(`/employees/${id}`);
export const createEmployee = (employeeData) => api.post('/employees', employeeData);
export const deleteEmployee = (id) => api.delete(`/employees/${id}`);
export const getDepartments = () => api.get('/departments');
export const getProjects = () => api.get('/projects');
export const getWorkons = () => api.get('/workons');
