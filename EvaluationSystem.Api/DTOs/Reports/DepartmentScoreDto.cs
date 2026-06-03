namespace EvaluationSystem.Api.DTOs.Reports;

public class DepartmentScoreDto
{
    public string DepartmentName { get; set; } = string.Empty;
    public decimal AverageScore { get; set; }
    public int EvaluationCount { get; set; }
}
