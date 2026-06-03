namespace EvaluationSystem.Api.Models;

public class EvaluationAssignment
{
    public int Id { get; set; }
    public int TemplateId { get; set; }
    public EvaluationTemplate Template { get; set; } = null!;
    public int EvaluatorId { get; set; }
    public User Evaluator { get; set; } = null!;
    public int EvaluateeId { get; set; }
    public User Evaluatee { get; set; } = null!;
    public int AssignedById { get; set; }
    public User AssignedBy { get; set; } = null!;
    public string Status { get; set; } = "Pending"; // Pending, InProgress, Submitted, Reviewed, Rejected, Expired
    public DateTime DueDate { get; set; }
    public DateTime? SubmittedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<EvaluationResponse> Responses { get; set; } = [];
    public EvaluationResult? Result { get; set; }
    public EvaluationReview? Review { get; set; }
}
