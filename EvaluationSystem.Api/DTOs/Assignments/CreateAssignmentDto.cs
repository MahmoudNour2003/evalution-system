namespace EvaluationSystem.Api.DTOs.Assignments;

public class CreateAssignmentDto
{
    public int TemplateId { get; set; }
    public int EvaluatorId { get; set; }
    public int EvaluateeId { get; set; }
    public DateTime DueDate { get; set; }
}
