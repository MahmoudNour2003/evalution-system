namespace EvaluationSystem.Api.DTOs.Evaluations;

public class SubmitEvaluationDto
{
    public List<ResponseItemDto> Responses { get; set; } = [];
}

public class ResponseItemDto
{
    public int CriterionId { get; set; }
    public decimal? Score { get; set; }
    public string? TextAnswer { get; set; }
    public string? SelectedOption { get; set; }
    public string? Comment { get; set; }
}
