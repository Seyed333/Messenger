using System.Collections.Concurrent;
using Messenger.Backend.Contracts;
using Microsoft.Extensions.Options;

namespace Messenger.Backend.Services;

public class InMemorySessionStore : ISessionStore
{
    private readonly ConcurrentDictionary<string, (UserDto user, DateTimeOffset lastSeen)> _sessions = new();
    private readonly MessengerSessionOptions _opt;

    public InMemorySessionStore(IOptions<MessengerSessionOptions> opt)
    {
        _opt = opt.Value;
    }

    public string CreateSession(UserDto user)
    {
        var sid = Ids.Nanoid(24);
        _sessions[sid] = (user, DateTimeOffset.UtcNow);
        return sid;
    }

    public bool TryGetUser(string sessionId, out UserDto user)
    {
        user = default!;
        if (string.IsNullOrWhiteSpace(sessionId)) return false;

        if (_sessions.TryGetValue(sessionId, out var tuple))
        {
            var idle = DateTimeOffset.UtcNow - tuple.lastSeen;
            if (idle.TotalMinutes > _opt.IdleMinutes)
            {
                _sessions.TryRemove(sessionId, out _);
                return false;
            }

            _sessions[sessionId] = (tuple.user, DateTimeOffset.UtcNow);
            user = tuple.user;
            return true;
        }
        return false;
    }

    public void DeleteSession(string sessionId)
    {
        if (string.IsNullOrWhiteSpace(sessionId)) return;
        _sessions.TryRemove(sessionId, out _);
    }
}
