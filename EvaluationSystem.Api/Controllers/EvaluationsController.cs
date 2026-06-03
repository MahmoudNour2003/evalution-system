using AutoMapper;
using EvaluationSystem.Api.Data;
using EvaluationSystem.Api.DTOs.Evaluations;
using EvaluationSystem.Api.DTOs.Reviews;
using EvaluationSystem.Api.Helpers;
using EvaluationSystem.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace EvaluationSystem.Api.Controllers;

[ApiController]
[Route("api/evaluations")]
[Authorize]
public class EvaluationsController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IMapper _mapper;

    public EvaluationsController(ApplicationDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    [HttpPost("{assignmentId}/submit")]
    [Authorize(Roles = "Evaluator")]
    public async Task<IActionResult> Submit(int assignmentId, [FromBody] SubmitEvaluationDto dto)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var assignment = await _context.EvaluationAssignments
            .Include(a => a.Responses)
            .Include(a => a.Template)
            .FirstOrDefaultAsync(a => a.Id == assignmentId);

        if (assignment == null) return NotFound();
        if (assignment.EvaluatorId != userId) return Forbid();
        if (assignment.Status != "Pending" && assignment.Status != "InProgress")
            return BadRequest(new { message = "Assignment cannot be submitted in its current status." });

        // Remove old responses
        _context.EvaluationResponses.RemoveRange(assignment.Responses);

        // Add new responses
        var responses = dto.Responses.Select(r => new EvaluationResponse
        {
            AssignmentId = assignmentId,
            CriterionId = r.CriterionId,
            Score = r.Score,
            TextAnswer = r.TextAnswer,
            SelectedOption = r.SelectedOption,
            Comment = r.Comment
        }).ToList();
        _context.EvaluationResponses.AddRange(responses);
        await _context.SaveChangesAsync();

        // Load responses with criteria for calculation
        var fullAssignment = await _context.EvaluationAssignments
            .Include(a => a.Responses).ThenInclude(r => r.Criterion)
            .FirstAsync(a => a.Id == assignmentId);

        // Calculate result
        var result = ScoreCalculator.Calculate(fullAssignment);
        var existingResult = await _context.EvaluationResults.FirstOrDefaultAsync(r => r.AssignmentId == assignmentId);
        if (existingResult != null)
        {
            existingResult.TotalScore = result.TotalScore;
            existingResult.MaxPossibleScore = result.MaxPossibleScore;
            existingResult.Percentage = result.Percentage;
            existingResult.Grade = result.Grade;
        }
        else
        {
            _context.EvaluationResults.Add(result);
        }

        assignment.Status = "Submitted";
        assignment.SubmittedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return Ok(new { message = "Evaluation submitted successfully.", assignmentId, result.Grade, result.Percentage });
    }

    [HttpGet("{assignmentId}/responses")]
    [Authorize(Roles = "Evaluator,Reviewer")]
    public async Task<IActionResult> GetResponses(int assignmentId)
    {
        var responses = await _context.EvaluationResponses
            .Include(r => r.Criterion)
            .Where(r => r.AssignmentId == assignmentId)
            .ToListAsync();
        return Ok(_mapper.Map<List<EvaluationResponseDto>>(responses));
    }

    [HttpGet("{assignmentId}/result")]
    public async Task<IActionResult> GetResult(int assignmentId)
    {
        var result = await _context.EvaluationResults
            .Include(r => r.Assignment).ThenInclude(a => a.Evaluatee)
            .Include(r => r.Assignment).ThenInclude(a => a.Template)
            .FirstOrDefaultAsync(r => r.AssignmentId == assignmentId);
        if (result == null) return NotFound();
        return Ok(_mapper.Map<EvaluationResultDto>(result));
    }

    [HttpPost("{assignmentId}/review")]
    [Authorize(Roles = "Reviewer")]
    public async Task<IActionResult> Review(int assignmentId, [FromBody] CreateReviewDto dto)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var assignment = await _context.EvaluationAssignments
            .Include(a => a.Review)
            .FirstOrDefaultAsync(a => a.Id == assignmentId);

        if (assignment == null) return NotFound();
        if (assignment.Status != "Submitted")
            return BadRequest(new { message = "Only submitted assignments can be reviewed." });

        if (assignment.Review != null)
        {
            assignment.Review.Status = dto.Status;
            assignment.Review.ReviewComment = dto.ReviewComment;
            assignment.Review.ReviewedAt = DateTime.UtcNow;
            assignment.Review.ReviewerId = userId;
        }
        else
        {
            var review = _mapper.Map<EvaluationReview>(dto);
            review.AssignmentId = assignmentId;
            review.ReviewerId = userId;
            review.ReviewedAt = DateTime.UtcNow;
            _context.EvaluationReviews.Add(review);
        }

        assignment.Status = dto.Status == "Rejected" ? "Rejected" : "Reviewed";
        await _context.SaveChangesAsync();

        return Ok(new { message = "Review submitted.", assignmentId, dto.Status });
    }

    [HttpGet("{assignmentId}/review")]
    public async Task<IActionResult> GetReview(int assignmentId)
    {
        var review = await _context.EvaluationReviews
            .Include(r => r.Reviewer)
            .FirstOrDefaultAsync(r => r.AssignmentId == assignmentId);
        if (review == null) return NotFound();
        return Ok(_mapper.Map<ReviewDto>(review));
    }
}
