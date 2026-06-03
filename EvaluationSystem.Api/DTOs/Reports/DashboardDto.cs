namespace EvaluationSystem.Api.DTOs.Reports;

public class DashboardDto
{
    public int TotalUsers { get; set; }
    public int TotalTemplates { get; set; }
    public int PendingCount { get; set; }
    public int SubmittedCount { get; set; }
    public int ReviewedCount { get; set; }
    public int CompletedCount { get; set; }
    public decimal AverageScore { get; set; }
}
