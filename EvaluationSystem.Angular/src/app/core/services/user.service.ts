import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { User, CreateUserDto, UpdateUserDto } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly baseUrl = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get<User[]>(this.baseUrl);
  }

  getById(id: number) {
    return this.http.get<User>(`${this.baseUrl}/${id}`);
  }

  create(dto: CreateUserDto) {
    return this.http.post<User>(this.baseUrl, dto);
  }

  update(id: number, dto: UpdateUserDto) {
    return this.http.put<User>(`${this.baseUrl}/${id}`, dto);
  }

  delete(id: number) {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }

  toggleActive(id: number) {
    return this.http.patch(`${this.baseUrl}/${id}/toggle-active`, {});
  }

  getByRole(role: string) {
    return this.http.get<User[]>(`${this.baseUrl}?role=${role}`);
  }
}
