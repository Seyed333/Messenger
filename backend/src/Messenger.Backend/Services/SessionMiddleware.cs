using Messenger.Backend.Contracts;
using Microsoft.Extensions.Options;

namespace Messenger.Backend.Services;

public class SessionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ISessionStore _sessions;
    private readonly MessengerSessionOptions _opt;

    public SessionMiddleware(
        RequestDelegate next,
        ISessionStore sessions,
        IOptions<MessengerSessionOptions> opt)
    {
        _next = next;
        _sessions = sessions;
        _opt = opt.Value;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        // Safety guard: if options are missing, skip session logic
        if (_opt == null || string.IsNullOrWhiteSpace(_opt.CookieName))
        {
            await _next(context);
            return;
        }

        if (context.Request.Cookies.TryGetValue(_opt.CookieName, out var sid))
        {
            if (!string.IsNullOrWhiteSpace(sid) &&
                _sessions.TryGetUser(sid, out var user))
            {
                context.Items["user"] = user;
                context.Items["sessionId"] = sid;
            }
        }

        await _next(context);
    }
}

public static class HttpContextSessionExtensions
{
    public static UserDto? CurrentUser(this HttpContext ctx)
        => ctx.Items.TryGetValue("user", out var u) ? (UserDto?)u : null;

    public static string? SessionId(this HttpContext ctx)
        => ctx.Items.TryGetValue("sessionId", out var s) ? (string?)s : null;
}
