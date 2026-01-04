using System.Collections.Concurrent;
using Messenger.Backend.Contracts;

namespace Messenger.Backend.Services;

public class InMemoryChatStore : IChatStore
{
    private readonly ConcurrentDictionary<string, UserDto> _users = new();
    private readonly ConcurrentDictionary<string, ChatDto> _chats = new();
    private readonly ConcurrentDictionary<string, List<MessageDto>> _messages = new();

    public InMemoryChatStore()
    {
        var me = new UserDto(Ids.Nanoid(), "You", Ids.Nanoid(6));
        var alice = new UserDto(Ids.Nanoid(), "Alice", Ids.Nanoid(6));
        var bob = new UserDto(Ids.Nanoid(), "Bob", Ids.Nanoid(6));

        _users[me.Id] = me;
        _users[alice.Id] = alice;
        _users[bob.Id] = bob;

        var chat1 = new ChatDto(
            Id: Ids.Nanoid(),
            Title: "Alice",
            ParticipantIds: new[] { me.Id, alice.Id },
            IsPinned: true,
            LastMessageAt: Ids.IsoNow(),
            LastMessagePreview: "Hey! Welcome 👋",
            UnreadCount: 1
        );

        var chat2 = new ChatDto(
            Id: Ids.Nanoid(),
            Title: "Bob",
            ParticipantIds: new[] { me.Id, bob.Id },
            IsPinned: false,
            LastMessageAt: Ids.IsoNow(),
            LastMessagePreview: "Send me a photo when you can.",
            UnreadCount: 0
        );

        _chats[chat1.Id] = chat1;
        _chats[chat2.Id] = chat2;

        _messages[chat1.Id] = new List<MessageDto>
        {
            new MessageDto(
                Id: Ids.Nanoid(),
                ChatId: chat1.Id,
                SenderId: alice.Id,
                Text: "Hey! Welcome 👋\nThis is the .NET backend demo (in-memory).",
                CreatedAt: DateTimeOffset.UtcNow.AddMinutes(-6).ToString("o"),
                Status: "delivered",
                Attachments: null
            )
        };

        _messages[chat2.Id] = new List<MessageDto>
        {
            new MessageDto(
                Id: Ids.Nanoid(),
                ChatId: chat2.Id,
                SenderId: bob.Id,
                Text: "Send me a photo when you can.",
                CreatedAt: DateTimeOffset.UtcNow.AddMinutes(-12).ToString("o"),
                Status: "read",
                Attachments: null
            )
        };
    }

    private static bool IsParticipant(ChatDto chat, string userId)
        => chat.ParticipantIds.Contains(userId);

    public Task<UserDto?> GetUserAsync(string userId)
    {
        _users.TryGetValue(userId, out var u);
        return Task.FromResult<UserDto?>(u);
    }

    public Task<IReadOnlyList<ChatDto>> ListChatsAsync(string userId)
    {
        var chats = _chats.Values
            .Where(c => IsParticipant(c, userId))
            .OrderByDescending(c => c.LastMessageAt)
            .ToList();
        return Task.FromResult<IReadOnlyList<ChatDto>>(chats);
    }

    public Task<ChatDto?> GetChatAsync(string userId, string chatId)
    {
        if (_chats.TryGetValue(chatId, out var chat) && IsParticipant(chat, userId))
            return Task.FromResult<ChatDto?>(chat);

        return Task.FromResult<ChatDto?>(null);
    }

    public Task<ChatDto> CreateDirectChatAsync(string userId, string title)
    {
        var other = new UserDto(Ids.Nanoid(), title.Trim().Length > 0 ? title.Trim() : "New chat", Ids.Nanoid(6));
        _users[other.Id] = other;

        var chat = new ChatDto(
            Id: Ids.Nanoid(),
            Title: other.DisplayName,
            ParticipantIds: new[] { userId, other.Id },
            IsPinned: false,
            LastMessageAt: Ids.IsoNow(),
            LastMessagePreview: "",
            UnreadCount: 0
        );

        _chats[chat.Id] = chat;
        _messages[chat.Id] = new List<MessageDto>();
        return Task.FromResult(chat);
    }

    public Task MarkReadAsync(string userId, string chatId)
    {
        if (_chats.TryGetValue(chatId, out var chat) && IsParticipant(chat, userId))
        {
            _chats[chatId] = chat with { UnreadCount = 0 };
        }
        return Task.CompletedTask;
    }

    public Task<IReadOnlyList<MessageDto>> ListMessagesAsync(string userId, string chatId)
    {
        if (!_chats.TryGetValue(chatId, out var chat) || !IsParticipant(chat, userId))
            throw new InvalidOperationException("Chat not found");

        var list = _messages.TryGetValue(chatId, out var msgs) ? msgs : new List<MessageDto>();
        var ordered = list.OrderBy(m => m.CreatedAt).ToList();
        return Task.FromResult<IReadOnlyList<MessageDto>>(ordered);
    }

    public Task<MessageDto> SendMessageAsync(string userId, string chatId, SendMessageRequest req)
    {
        if (!_chats.TryGetValue(chatId, out var chat) || !IsParticipant(chat, userId))
            throw new InvalidOperationException("Chat not found");

        var msg = new MessageDto(
            Id: Ids.Nanoid(),
            ChatId: chatId,
            SenderId: userId,
            Text: req.Text ?? "",
            CreatedAt: Ids.IsoNow(),
            Status: "sent",
            Attachments: req.Attachments
        );

        var list = _messages.GetOrAdd(chatId, _ => new List<MessageDto>());
        lock (list) { list.Add(msg); }

        var preview = !string.IsNullOrWhiteSpace(msg.Text)
            ? (msg.Text.Length > 60 ? msg.Text[..60] : msg.Text)
            : (msg.Attachments?.FirstOrDefault()?.Name ?? "Attachment");

        _chats[chatId] = chat with { LastMessageAt = msg.CreatedAt, LastMessagePreview = preview };

        return Task.FromResult(msg);
    }

    public Task<MessageDto?> SimulateIncomingAsync(string userId, string chatId)
    {
        if (!_chats.TryGetValue(chatId, out var chat) || !IsParticipant(chat, userId))
            return Task.FromResult<MessageDto?>(null);

        var otherId = chat.ParticipantIds.First(id => id != userId);

        var samples = new[]
        {
            "Nice! 👍", "Got it.", "Can you send a photo?", "Let's continue later.", "😂", "That looks great.", "Where are you now?"
        };

        var msg = new MessageDto(
            Id: Ids.Nanoid(),
            ChatId: chatId,
            SenderId: otherId,
            Text: samples[Random.Shared.Next(samples.Length)],
            CreatedAt: Ids.IsoNow(),
            Status: "delivered",
            Attachments: null
        );

        var list = _messages.GetOrAdd(chatId, _ => new List<MessageDto>());
        lock (list) { list.Add(msg); }

        _chats[chatId] = chat with
        {
            LastMessageAt = msg.CreatedAt,
            LastMessagePreview = msg.Text,
            UnreadCount = chat.UnreadCount + 1
        };

        return Task.FromResult<MessageDto?>(msg);
    }
}
