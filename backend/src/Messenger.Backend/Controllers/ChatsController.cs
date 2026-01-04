using Messenger.Backend.Contracts;
using Messenger.Backend.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;

namespace Messenger.Backend.Controllers;

[ApiController]
[Route("api/chats")]
public class ChatsController : ControllerBase
{
    private readonly IChatStore _store;
    private readonly IHubContext<ChatHub> _hub;

    public ChatsController(IChatStore store, IHubContext<ChatHub> hub)
    {
        _store = store;
        _hub = hub;
    }

    private UserDto RequireUser()
        => HttpContext.CurrentUser() ?? throw new UnauthorizedAccessException("Not authenticated");

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<ChatDto>>> List()
    {
        var user = RequireUser();
        return Ok(await _store.ListChatsAsync(user.Id));
    }

    [HttpGet("{chatId}")]
    public async Task<ActionResult<ChatDto>> Get(string chatId)
    {
        var user = RequireUser();
        var chat = await _store.GetChatAsync(user.Id, chatId);
        return chat is null ? NotFound() : Ok(chat);
    }

    [HttpPost]
    public async Task<ActionResult<ChatDto>> Create([FromBody] CreateChatRequest req)
    {
        var user = RequireUser();
        return Ok(await _store.CreateDirectChatAsync(user.Id, req.Title));
    }
    
    [HttpPost("{chatId}/read")]
    public async Task<ActionResult> MarkRead(string chatId)
    {
        var user = RequireUser();
        await _store.MarkReadAsync(user.Id, chatId);
        return Ok();
    }

    [HttpGet("{chatId}/messages")]
    public async Task<ActionResult<IEnumerable<MessageDto>>> ListMessages(string chatId)
    {
        var user = RequireUser();
        return Ok(await _store.ListMessagesAsync(user.Id, chatId));
    }

    [HttpPost("{chatId}/messages")]
    public async Task<ActionResult<MessageDto>> SendMessage(string chatId, [FromBody] SendMessageRequest req)
    {
        var user = RequireUser();
        var msg = await _store.SendMessageAsync(user.Id, chatId, req);
        await _hub.Clients.Group(chatId).SendAsync("message:new", msg);
        return Ok(msg);
    }

    [HttpPost("{chatId}/simulate-incoming")]
    public async Task<ActionResult<MessageDto>> SimulateIncoming(string chatId)
    {
        var user = RequireUser();
        var msg = await _store.SimulateIncomingAsync(user.Id, chatId);
        if (msg is null) return NotFound();
        await _hub.Clients.Group(chatId).SendAsync("message:new", msg);
        return Ok(msg);
    }
}
