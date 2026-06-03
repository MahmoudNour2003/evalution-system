using EvaluationSystem.Api.Models;

namespace EvaluationSystem.Api.Helpers;

public static class ScoreCalculator
{
    public static EvaluationResult Calculate(EvaluationAssignment assignment)
    {
        decimal total = 0, max = 0;
        foreach (var response in assignment.Responses)
        {
            var criterion = response.Criterion;
            if (criterion.QuestionType == "Text") continue;
            var score = response.Score ?? 0;
            total += score * criterion.Weight;
            max += criterion.MaxScore * criterion.Weight;
        }
        var percentage = max > 0 ? Math.Round((total / max) * 100, 2) : 0;
        var grade = percentage >= 90 ? "Excellent"
            : percentage >= 75 ? "Very Good"
            : percentage >= 60 ? "Good"
            : percentage >= 50 ? "Pass"
            : "Fail";
        return new EvaluationResult
        {
            AssignmentId = assignment.Id,
            TotalScore = total,
            MaxPossibleScore = max,
            Percentage = percentage,
            Grade = grade
        };
    }
}
