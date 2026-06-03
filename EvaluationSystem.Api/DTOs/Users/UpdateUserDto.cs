namespace EvaluationSystem.Api.DTOs.Users;

public class UpdateUserDto
{
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public int RoleId { get; set; }
    public int DepartmentId { get; set; }
    public bool IsActive { get; set; }
}
