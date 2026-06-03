using AutoMapper;
using EvaluationSystem.Api.Data;
using EvaluationSystem.Api.DTOs.Templates;
using EvaluationSystem.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EvaluationSystem.Api.Controllers;

[ApiController]
[Route("api/evaluation-criteria")]
[Authorize(Roles = "Admin")]
public class EvaluationCriteriaController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IMapper _mapper;

    public EvaluationCriteriaController(ApplicationDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    [HttpPost("section/{sectionId}")]
    public async Task<IActionResult> Create(int sectionId, [FromBody] CreateCriterionDto dto)
    {
        var section = await _context.EvaluationSections.FindAsync(sectionId);
        if (section == null) return NotFound(new { message = "Section not found." });
        var criterion = _mapper.Map<EvaluationCriterion>(dto);
        criterion.SectionId = sectionId;
        _context.EvaluationCriteria.Add(criterion);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(Update), new { id = criterion.Id }, _mapper.Map<CriterionDetailDto>(criterion));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateCriterionDto dto)
    {
        var criterion = await _context.EvaluationCriteria.FindAsync(id);
        if (criterion == null) return NotFound();
        _mapper.Map(dto, criterion);
        await _context.SaveChangesAsync();
        return Ok(_mapper.Map<CriterionDetailDto>(criterion));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var criterion = await _context.EvaluationCriteria.FindAsync(id);
        if (criterion == null) return NotFound();
        _context.EvaluationCriteria.Remove(criterion);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
