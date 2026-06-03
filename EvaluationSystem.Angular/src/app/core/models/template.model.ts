export interface TemplateList {
  id: number;
  title: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  createdByName: string;
  sectionCount: number;
  criteriaCount: number;
}

export interface CriterionDto {
  id: number;
  title: string;
  description?: string;
  questionType: string;
  maxScore: number;
  weight: number;
  isRequired: boolean;
  orderNo: number;
}

export interface SectionDto {
  id: number;
  title: string;
  description?: string;
  orderNo: number;
  criteria: CriterionDto[];
}

export interface TemplateDetail {
  id: number;
  title: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  createdByName: string;
  sections: SectionDto[];
}

export interface CreateTemplateDto {
  title: string;
  description?: string;
}

export interface CreateSectionDto {
  title: string;
  description?: string;
  orderNo: number;
}

export interface CreateCriterionDto {
  title: string;
  description?: string;
  questionType: string;
  maxScore: number;
  weight: number;
  isRequired: boolean;
  orderNo: number;
}
