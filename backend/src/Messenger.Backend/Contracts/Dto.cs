namespace Messenger.Backend.Contracts;

public record UserDto(string Id, string DisplayName, string AvatarSeed);

public record AuthSessionDto(UserDto User, string Token);

public record ChatDto(
    string Id,
    string Title,
    string[] ParticipantIds,
    bool? IsPinned,
    string LastMessageAt,
    string LastMessagePreview,
    int UnreadCount
);

public record AttachmentDto(
    string Id,
    string Kind,
    string Name,
    string Mime,
    long Size,
    string Url
);

public record MessageDto(
    string Id,
    string ChatId,
    string SenderId,
    string Text,
    string CreatedAt,
    string Status,
    AttachmentDto[]? Attachments
);

public record LoginRequest(string DisplayName);
public record CreateChatRequest(string Title);
public record SendMessageRequest(string Text, AttachmentDto[]? Attachments);
