using EvaluationSystem.Api.DTOs.Templates;

namespace EvaluationSystem.Api.DTOs.Assignments;

public class AssignmentDetailDto : AssignmentListDto
{
    public TemplateDetailDto? Template { get; set; }
}
