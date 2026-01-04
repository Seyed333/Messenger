namespace Messenger.Backend.Contracts;

public class MessengerSessionOptions
{
    public string CookieName { get; set; } = "msgr.sid";
    public int IdleMinutes { get; set; } = 720;
}