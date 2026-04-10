import CommonTypes "common";

module {
  public type DiscordConfig = {
    botToken : Text;
    serverId : Text;
    alertWebhookUrl : Text;
    notificationWebhookUrl : Text;
  };

  public type DiscordLink = {
    principal : CommonTypes.UserId;
    discordUserId : Text;
    verificationCode : Text;
    verified : Bool;
    timestamp : CommonTypes.Timestamp;
  };
};
