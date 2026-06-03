export interface Department {
  id: number;
  name: string;
  description?: string;
  userCount: number;
}

export interface CreateDepartmentDto {
  name: string;
  description?: string;
}
