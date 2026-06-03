namespace EvaluationSystem.Api.DTOs.Assignments;

public class AssignmentListDto
{
    public int Id { get; set; }
    public string TemplateName { get; set; } = string.Empty;
    public string EvaluatorName { get; set; } = string.Empty;
    public string EvaluateeName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime DueDate { get; set; }
    public DateTime CreatedAt { get; set; }
}
