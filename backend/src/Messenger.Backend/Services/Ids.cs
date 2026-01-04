namespace Messenger.Backend.Services;

public static class Ids
{
    private const string Chars = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

    public static string Nanoid(int len = 12)
    {
        Span<char> buf = stackalloc char[len];
        for (var i = 0; i < len; i++)
        {
            buf[i] = Chars[Random.Shared.Next(Chars.Length)];
        }
        return new string(buf);
    }

    public static string IsoNow() => DateTimeOffset.UtcNow.ToString("o");
}
