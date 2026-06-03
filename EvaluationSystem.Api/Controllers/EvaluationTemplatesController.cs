using AutoMapper;
using EvaluationSystem.Api.Data;
using EvaluationSystem.Api.DTOs.Templates;
using EvaluationSystem.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace EvaluationSystem.Api.Controllers;

[ApiController]
[Route("api/evaluation-templates")]
[Authorize]
public class EvaluationTemplatesController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IMapper _mapper;

    public EvaluationTemplatesController(ApplicationDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAll()
    {
        var templates = await _context.EvaluationTemplates
            .Include(t => t.CreatedBy)
            .Include(t => t.Sections).ThenInclude(s => s.Criteria)
            .ToListAsync();
        return Ok(_mapper.Map<List<TemplateListDto>>(templates));
    }

    [HttpGet("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetById(int id)
    {
        var template = await _context.EvaluationTemplates
            .Include(t => t.CreatedBy)
            .Include(t => t.Sections.OrderBy(s => s.OrderNo))
                .ThenInclude(s => s.Criteria.OrderBy(c => c.OrderNo))
            .FirstOrDefaultAsync(t => t.Id == id);
        if (template == null) return NotFound();
        return Ok(_mapper.Map<TemplateDetailDto>(template));
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] CreateTemplateDto dto)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var template = _mapper.Map<EvaluationTemplate>(dto);
        template.CreatedById = userId;
        template.CreatedAt = DateTime.UtcNow;
        _context.EvaluationTemplates.Add(template);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = template.Id }, new { template.Id, template.Title });
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(int id, [FromBody] CreateTemplateDto dto)
    {
        var template = await _context.EvaluationTemplates.FindAsync(id);
        if (template == null) return NotFound();
        template.Title = dto.Title;
        template.Description = dto.Description;
        await _context.SaveChangesAsync();
        return Ok(new { template.Id, template.Title, template.Description });
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var template = await _context.EvaluationTemplates.FindAsync(id);
        if (template == null) return NotFound();
        _context.EvaluationTemplates.Remove(template);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpPatch("{id}/toggle")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Toggle(int id)
    {
        var template = await _context.EvaluationTemplates.FindAsync(id);
        if (template == null) return NotFound();
        template.IsActive = !template.IsActive;
        await _context.SaveChangesAsync();
        return Ok(new { template.Id, template.IsActive });
    }
}
