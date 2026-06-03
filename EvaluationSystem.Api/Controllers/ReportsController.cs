using EvaluationSystem.Api.Data;
using EvaluationSystem.Api.DTOs.Reports;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EvaluationSystem.Api.Controllers;

[ApiController]
[Route("api/reports")]
[Authorize(Roles = "Admin")]
public class ReportsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ReportsController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("dashboard")]
    public async Task<IActionResult> Dashboard()
    {
        var totalUsers = await _context.Users.CountAsync(u => u.IsActive);
        var totalTemplates = await _context.EvaluationTemplates.CountAsync();
        var pending = await _context.EvaluationAssignments.CountAsync(a => a.Status == "Pending");
        var inProgress = await _context.EvaluationAssignments.CountAsync(a => a.Status == "InProgress");
        var submitted = await _context.EvaluationAssignments.CountAsync(a => a.Status == "Submitted");
        var reviewed = await _context.EvaluationAssignments.CountAsync(a => a.Status == "Reviewed");
        var avgScore = await _context.EvaluationResults.AnyAsync()
            ? await _context.EvaluationResults.AverageAsync(r => r.Percentage)
            : 0;

        return Ok(new DashboardDto
        {
            TotalUsers = totalUsers,
            TotalTemplates = totalTemplates,
            PendingCount = pending + inProgress,
            SubmittedCount = submitted,
            ReviewedCount = reviewed,
            CompletedCount = reviewed,
            AverageScore = Math.Round(avgScore, 2)
        });
    }

    [HttpGet("by-department")]
    public async Task<IActionResult> ByDepartment()
    {
        var data = await _context.EvaluationResults
            .Include(r => r.Assignment).ThenInclude(a => a.Evaluatee).ThenInclude(u => u.Department)
            .ToListAsync();

        var grouped = data
            .GroupBy(r => r.Assignment.Evaluatee.Department.Name)
            .Select(g => new DepartmentScoreDto
            {
                DepartmentName = g.Key,
                AverageScore = Math.Round(g.Average(r => r.Percentage), 2),
                EvaluationCount = g.Count()
            })
            .OrderByDescending(d => d.AverageScore)
            .ToList();

        return Ok(grouped);
    }

    [HttpGet("monthly-trends")]
    public async Task<IActionResult> MonthlyTrends()
    {
        var sixMonthsAgo = DateTime.UtcNow.AddMonths(-6);
        var assignments = await _context.EvaluationAssignments
            .Where(a => a.CreatedAt >= sixMonthsAgo)
            .ToListAsync();

        var trends = assignments
            .GroupBy(a => new { a.CreatedAt.Year, a.CreatedAt.Month })
            .OrderBy(g => g.Key.Year).ThenBy(g => g.Key.Month)
            .Select(g => new MonthlyTrendDto
            {
                Month = new DateTime(g.Key.Year, g.Key.Month, 1).ToString("MMM yyyy"),
                Count = g.Count()
            })
            .ToList();

        return Ok(trends);
    }

    [HttpGet("completion-rate")]
    public async Task<IActionResult> CompletionRate()
    {
        var pending = await _context.EvaluationAssignments.CountAsync(a => a.Status == "Pending");
        var inProgress = await _context.EvaluationAssignments.CountAsync(a => a.Status == "InProgress");
        var submitted = await _context.EvaluationAssignments.CountAsync(a => a.Status == "Submitted");
        var reviewed = await _context.EvaluationAssignments.CountAsync(a => a.Status == "Reviewed");

        return Ok(new { pending, inProgress, submitted, reviewed });
    }
}
