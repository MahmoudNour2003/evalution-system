using AutoMapper;
using EvaluationSystem.Api.Data;
using EvaluationSystem.Api.DTOs.Templates;
using EvaluationSystem.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EvaluationSystem.Api.Controllers;

[ApiController]
[Route("api/evaluation-sections")]
[Authorize(Roles = "Admin")]
public class EvaluationSectionsController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IMapper _mapper;

    public EvaluationSectionsController(ApplicationDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    [HttpPost("template/{templateId}")]
    public async Task<IActionResult> Create(int templateId, [FromBody] CreateSectionDto dto)
    {
        var template = await _context.EvaluationTemplates.FindAsync(templateId);
        if (template == null) return NotFound(new { message = "Template not found." });
        var section = _mapper.Map<EvaluationSection>(dto);
        section.TemplateId = templateId;
        _context.EvaluationSections.Add(section);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(Update), new { id = section.Id }, _mapper.Map<SectionDetailDto>(section));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] CreateSectionDto dto)
    {
        var section = await _context.EvaluationSections.FindAsync(id);
        if (section == null) return NotFound();
        section.Title = dto.Title;
        section.Description = dto.Description;
        section.OrderNo = dto.OrderNo;
        await _context.SaveChangesAsync();
        return Ok(_mapper.Map<SectionDetailDto>(section));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var section = await _context.EvaluationSections.FindAsync(id);
        if (section == null) return NotFound();
        _context.EvaluationSections.Remove(section);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
