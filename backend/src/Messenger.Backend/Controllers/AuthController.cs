using Messenger.Backend.Contracts;
using Messenger.Backend.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

namespace Messenger.Backend.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly ISessionStore _sessions;
    private readonly MessengerSessionOptions _opt;

    public AuthController(
        ISessionStore sessions,
        IOptions<MessengerSessionOptions> opt)
    {
        _sessions = sessions;
        _opt = opt.Value ?? throw new InvalidOperationException(
            "MessengerSessionOptions are not configured correctly.");
    }

    [HttpPost("login")]
    public ActionResult<AuthSessionDto> Login([FromBody] LoginRequest req)
    {
        if (req == null)
            return BadRequest("Invalid request");

        var displayName = string.IsNullOrWhiteSpace(req.DisplayName)
            ? "You"
            : req.DisplayName.Trim();

        var user = new UserDto(
            Ids.Nanoid(),
            displayName,
            Ids.Nanoid(6));

        var sid = _sessions.CreateSession(user);

        Response.Cookies.Append(_opt.CookieName, sid, new CookieOptions
        {
            HttpOnly = true,
            SameSite = SameSiteMode.Lax,
            Secure = false, // local dev
            IsEssential = true,
            Expires = DateTimeOffset.UtcNow.AddMinutes(_opt.IdleMinutes)
        });

        return Ok(new AuthSessionDto(user, Token: "cookie-session"));
    }

    [HttpGet("me")]
    public ActionResult<AuthSessionDto?> Me()
    {
        var user = HttpContext.CurrentUser();
        if (user is null) return Ok(null);
        return Ok(new AuthSessionDto(user, Token: "cookie-session"));
    }

    [HttpPost("logout")]
    public ActionResult Logout()
    {
        var sid = HttpContext.SessionId();
        if (!string.IsNullOrWhiteSpace(sid))
            _sessions.DeleteSession(sid);

        Response.Cookies.Delete(_opt.CookieName);
        return Ok();
    }
}
