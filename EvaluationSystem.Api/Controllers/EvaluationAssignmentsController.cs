using AutoMapper;
using EvaluationSystem.Api.Data;
using EvaluationSystem.Api.DTOs.Assignments;
using EvaluationSystem.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace EvaluationSystem.Api.Controllers;

[ApiController]
[Route("api/evaluation-assignments")]
[Authorize]
public class EvaluationAssignmentsController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IMapper _mapper;

    public EvaluationAssignmentsController(ApplicationDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    private IQueryable<EvaluationAssignment> BaseQuery() =>
        _context.EvaluationAssignments
            .Include(a => a.Template)
            .Include(a => a.Evaluator)
            .Include(a => a.Evaluatee)
            .Include(a => a.AssignedBy);

    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAll([FromQuery] string? status)
    {
        var query = BaseQuery();
        if (!string.IsNullOrEmpty(status))
            query = query.Where(a => a.Status == status);
        var result = await query.OrderByDescending(a => a.CreatedAt).ToListAsync();
        return Ok(_mapper.Map<List<AssignmentListDto>>(result));
    }

    [HttpGet("my-pending")]
    [Authorize(Roles = "Evaluator")]
    public async Task<IActionResult> GetMyPending()
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var assignments = await BaseQuery()
            .Where(a => a.EvaluatorId == userId && (a.Status == "Pending" || a.Status == "InProgress"))
            .OrderBy(a => a.DueDate)
            .ToListAsync();
        return Ok(_mapper.Map<List<AssignmentListDto>>(assignments));
    }

    [HttpGet("submitted")]
    [Authorize(Roles = "Reviewer")]
    public async Task<IActionResult> GetSubmitted()
    {
        var assignments = await BaseQuery()
            .Where(a => a.Status == "Submitted")
            .OrderBy(a => a.SubmittedAt)
            .ToListAsync();
        return Ok(_mapper.Map<List<AssignmentListDto>>(assignments));
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var assignment = await _context.EvaluationAssignments
            .Include(a => a.Template)
                .ThenInclude(t => t.Sections.OrderBy(s => s.OrderNo))
                    .ThenInclude(s => s.Criteria.OrderBy(c => c.OrderNo))
            .Include(a => a.Evaluator)
            .Include(a => a.Evaluatee)
            .Include(a => a.AssignedBy)
            .FirstOrDefaultAsync(a => a.Id == id);
        if (assignment == null) return NotFound();
        return Ok(_mapper.Map<AssignmentDetailDto>(assignment));
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] CreateAssignmentDto dto)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var assignment = _mapper.Map<EvaluationAssignment>(dto);
        assignment.AssignedById = userId;
        assignment.CreatedAt = DateTime.UtcNow;
        _context.EvaluationAssignments.Add(assignment);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = assignment.Id }, new { assignment.Id, assignment.Status });
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(int id, [FromBody] CreateAssignmentDto dto)
    {
        var assignment = await _context.EvaluationAssignments.FindAsync(id);
        if (assignment == null) return NotFound();
        assignment.TemplateId = dto.TemplateId;
        assignment.EvaluatorId = dto.EvaluatorId;
        assignment.EvaluateeId = dto.EvaluateeId;
        assignment.DueDate = dto.DueDate;
        await _context.SaveChangesAsync();
        return Ok(new { assignment.Id, assignment.Status });
    }
}
