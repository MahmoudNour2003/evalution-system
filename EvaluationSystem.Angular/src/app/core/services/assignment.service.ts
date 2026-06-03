import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AssignmentList, AssignmentDetail, CreateAssignmentDto } from '../models/assignment.model';

@Injectable({ providedIn: 'root' })
export class AssignmentService {
  private readonly baseUrl = `${environment.apiUrl}/evaluation-assignments`;

  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get<AssignmentList[]>(this.baseUrl);
  }

  getById(id: number) {
    return this.http.get<AssignmentDetail>(`${this.baseUrl}/${id}`);
  }

  getMyEvaluations() {
    return this.http.get<AssignmentList[]>(`${this.baseUrl}/my-pending`);
  }

  getSubmitted() {
    return this.http.get<AssignmentList[]>(`${this.baseUrl}/submitted`);
  }

  create(dto: CreateAssignmentDto) {
    return this.http.post<AssignmentDetail>(this.baseUrl, dto);
  }

  delete(id: number) {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
