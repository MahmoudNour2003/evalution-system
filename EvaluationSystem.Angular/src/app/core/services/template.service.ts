import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import {
  TemplateList,
  TemplateDetail,
  CreateTemplateDto,
  CreateSectionDto,
  CreateCriterionDto
} from '../models/template.model';

@Injectable({ providedIn: 'root' })
export class TemplateService {
  private readonly baseUrl = `${environment.apiUrl}/evaluation-templates`;

  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get<TemplateList[]>(this.baseUrl);
  }

  getById(id: number) {
    return this.http.get<TemplateDetail>(`${this.baseUrl}/${id}`);
  }

  create(dto: CreateTemplateDto) {
    return this.http.post<TemplateDetail>(this.baseUrl, dto);
  }

  update(id: number, dto: CreateTemplateDto) {
    return this.http.put<TemplateDetail>(`${this.baseUrl}/${id}`, dto);
  }

  delete(id: number) {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }

  toggleActive(id: number) {
    return this.http.patch(`${this.baseUrl}/${id}/toggle-active`, {});
  }

  // Sections
  addSection(templateId: number, dto: CreateSectionDto) {
    return this.http.post(`${this.baseUrl}/${templateId}/sections`, dto);
  }

  updateSection(templateId: number, sectionId: number, dto: CreateSectionDto) {
    return this.http.put(`${this.baseUrl}/${templateId}/sections/${sectionId}`, dto);
  }

  deleteSection(templateId: number, sectionId: number) {
    return this.http.delete(`${this.baseUrl}/${templateId}/sections/${sectionId}`);
  }

  // Criteria
  addCriterion(templateId: number, sectionId: number, dto: CreateCriterionDto) {
    return this.http.post(`${this.baseUrl}/${templateId}/sections/${sectionId}/criteria`, dto);
  }

  updateCriterion(templateId: number, sectionId: number, criterionId: number, dto: CreateCriterionDto) {
    return this.http.put(`${this.baseUrl}/${templateId}/sections/${sectionId}/criteria/${criterionId}`, dto);
  }

  deleteCriterion(templateId: number, sectionId: number, criterionId: number) {
    return this.http.delete(`${this.baseUrl}/${templateId}/sections/${sectionId}/criteria/${criterionId}`);
  }

  saveFullTemplate(templateId: number, sections: any[]) {
    return this.http.put(`${this.baseUrl}/${templateId}/full`, { sections });
  }
}
