using Messenger.Backend.Contracts;

namespace Messenger.Backend.Services;

public interface ISessionStore
{
    string CreateSession(UserDto user);
    bool TryGetUser(string sessionId, out UserDto user);
    void DeleteSession(string sessionId);
}
