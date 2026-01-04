using Messenger.Backend.Contracts;

namespace Messenger.Backend.Services;

public interface IChatStore
{
    Task<IReadOnlyList<ChatDto>> ListChatsAsync(string userId);
    Task<ChatDto?> GetChatAsync(string userId, string chatId);
    Task<ChatDto> CreateDirectChatAsync(string userId, string title);
    Task MarkReadAsync(string userId, string chatId);

    Task<IReadOnlyList<MessageDto>> ListMessagesAsync(string userId, string chatId);
    Task<MessageDto> SendMessageAsync(string userId, string chatId, SendMessageRequest req);

    Task<MessageDto?> SimulateIncomingAsync(string userId, string chatId);
    Task<UserDto?> GetUserAsync(string userId);
}
