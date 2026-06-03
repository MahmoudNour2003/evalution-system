import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Department, CreateDepartmentDto } from '../models/department.model';

@Injectable({ providedIn: 'root' })
export class DepartmentService {
  private readonly baseUrl = `${environment.apiUrl}/departments`;

  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get<Department[]>(this.baseUrl);
  }

  getById(id: number) {
    return this.http.get<Department>(`${this.baseUrl}/${id}`);
  }

  create(dto: CreateDepartmentDto) {
    return this.http.post<Department>(this.baseUrl, dto);
  }

  update(id: number, dto: CreateDepartmentDto) {
    return this.http.put<Department>(`${this.baseUrl}/${id}`, dto);
  }

  delete(id: number) {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
