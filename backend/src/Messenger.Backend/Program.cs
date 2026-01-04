using Messenger.Backend.Contracts;
using Messenger.Backend.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var allowedOrigins = builder.Configuration.GetSection("Cors:Origins").Get<string[]>() ?? Array.Empty<string>();
builder.Services.AddCors(options =>
{
    options.AddPolicy("Dev", policy =>
    {
        policy
            .SetIsOriginAllowed(_ => true)
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});


builder.Services
    .AddOptions<MessengerSessionOptions>()
    .Bind(builder.Configuration.GetSection("Session"))
    .Validate(o => !string.IsNullOrWhiteSpace(o.CookieName),
        "Session CookieName must be provided")
    .Validate(o => o.IdleMinutes > 0,
        "IdleMinutes must be greater than 0")
    .ValidateOnStart();

builder.Services.ConfigureApplicationCookie(options =>
{
    options.Cookie.SameSite = SameSiteMode.None;
    options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
});
builder.Services.AddSingleton<ISessionStore, InMemorySessionStore>();
builder.Services.AddSingleton<IChatStore, InMemoryChatStore>();

builder.Services.AddSignalR();

var app = builder.Build();

app.UseCors("Dev");
app.UseSwagger();
app.UseSwaggerUI();

app.UseCors("Frontend");
app.UseHttpsRedirection();

app.UseMiddleware<SessionMiddleware>();

app.MapControllers();
app.MapHub<ChatHub>("/hubs/chat");

app.Run();
