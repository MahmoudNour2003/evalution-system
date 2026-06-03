using AutoMapper;
using EvaluationSystem.Api.DTOs.Assignments;
using EvaluationSystem.Api.DTOs.Departments;
using EvaluationSystem.Api.DTOs.Evaluations;
using EvaluationSystem.Api.DTOs.Reviews;
using EvaluationSystem.Api.DTOs.Templates;
using EvaluationSystem.Api.DTOs.Users;
using EvaluationSystem.Api.Models;

namespace EvaluationSystem.Api;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        // User
        CreateMap<User, UserDto>()
            .ForMember(d => d.RoleName, o => o.MapFrom(s => s.Role.Name))
            .ForMember(d => d.DepartmentName, o => o.MapFrom(s => s.Department.Name));
        CreateMap<CreateUserDto, User>();
        CreateMap<UpdateUserDto, User>();

        // Department
        CreateMap<Department, DepartmentDto>()
            .ForMember(d => d.UserCount, o => o.MapFrom(s => s.Users.Count));
        CreateMap<CreateDepartmentDto, Department>();

        // Template
        CreateMap<EvaluationTemplate, TemplateListDto>()
            .ForMember(d => d.CreatedByName, o => o.MapFrom(s => s.CreatedBy.FullName))
            .ForMember(d => d.SectionCount, o => o.MapFrom(s => s.Sections.Count))
            .ForMember(d => d.CriteriaCount, o => o.MapFrom(s => s.Sections.Sum(sec => sec.Criteria.Count)));
        CreateMap<EvaluationTemplate, TemplateDetailDto>()
            .ForMember(d => d.CreatedByName, o => o.MapFrom(s => s.CreatedBy.FullName));
        CreateMap<CreateTemplateDto, EvaluationTemplate>();

        // Section
        CreateMap<EvaluationSection, SectionDetailDto>();
        CreateMap<CreateSectionDto, EvaluationSection>();

        // Criterion
        CreateMap<EvaluationCriterion, CriterionDetailDto>();
        CreateMap<CreateCriterionDto, EvaluationCriterion>();
        CreateMap<UpdateCriterionDto, EvaluationCriterion>();

        // Assignment
        CreateMap<EvaluationAssignment, AssignmentListDto>()
            .ForMember(d => d.TemplateName, o => o.MapFrom(s => s.Template.Title))
            .ForMember(d => d.EvaluatorName, o => o.MapFrom(s => s.Evaluator.FullName))
            .ForMember(d => d.EvaluateeName, o => o.MapFrom(s => s.Evaluatee.FullName));
        CreateMap<EvaluationAssignment, AssignmentDetailDto>()
            .ForMember(d => d.TemplateName, o => o.MapFrom(s => s.Template.Title))
            .ForMember(d => d.EvaluatorName, o => o.MapFrom(s => s.Evaluator.FullName))
            .ForMember(d => d.EvaluateeName, o => o.MapFrom(s => s.Evaluatee.FullName));
        CreateMap<CreateAssignmentDto, EvaluationAssignment>();

        // Response
        CreateMap<EvaluationResponse, EvaluationResponseDto>()
            .ForMember(d => d.CriterionTitle, o => o.MapFrom(s => s.Criterion.Title))
            .ForMember(d => d.QuestionType, o => o.MapFrom(s => s.Criterion.QuestionType));

        // Result
        CreateMap<EvaluationResult, EvaluationResultDto>()
            .ForMember(d => d.EvaluateeName, o => o.MapFrom(s => s.Assignment.Evaluatee.FullName))
            .ForMember(d => d.TemplateName, o => o.MapFrom(s => s.Assignment.Template.Title));

        // Review
        CreateMap<EvaluationReview, ReviewDto>()
            .ForMember(d => d.ReviewerName, o => o.MapFrom(s => s.Reviewer.FullName));
        CreateMap<CreateReviewDto, EvaluationReview>();
    }
}
