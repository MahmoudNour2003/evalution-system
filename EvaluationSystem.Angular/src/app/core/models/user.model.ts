export interface User {
  id: number;
  fullName: string;
  email: string;
  roleId: number;
  roleName: string;
  departmentId: number;
  departmentName: string;
  isActive: boolean;
  createdAt: string;
}

export interface CreateUserDto {
  fullName: string;
  email: string;
  password: string;
  roleId: number;
  departmentId: number;
}

export interface UpdateUserDto {
  fullName: string;
  email: string;
  roleId: number;
  departmentId: number;
  isActive: boolean;
}
