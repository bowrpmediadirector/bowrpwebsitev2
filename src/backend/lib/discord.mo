import Map "mo:core/Map";
import Array "mo:core/Array";
import Nat8 "mo:core/Nat8";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import CommonTypes "../types/common";
import DiscordTypes "../types/discord";

module {
  public type DiscordConfig = DiscordTypes.DiscordConfig;
  public type DiscordLink = DiscordTypes.DiscordLink;
  public type Result<T, E> = CommonTypes.Result<T, E>;

  let CODE_CHARS : [Char] = ['A','B','C','D','E','F','G','H','J','K','L','M','N','P','Q','R','S','T','U','V','W','X','Y','Z','2','3','4','5','6','7','8','9'];

  // Generates a 6-char alphanumeric code from raw random bytes
  public func makeVerificationCode(randomBytes : Blob) : Text {
    var code = "";
    var i = 0;
    for (b in randomBytes.vals()) {
      if (i < 6) {
        let idx = b.toNat() % CODE_CHARS.size();
        code := code # Text.fromChar(CODE_CHARS[idx]);
        i += 1;
      };
    };
    code;
  };

  public func setDiscordConfig(
    configStore : Map.Map<Text, DiscordConfig>,
    config : DiscordConfig,
  ) : () {
    configStore.add("config", config);
  };

  public func getDiscordConfig(
    configStore : Map.Map<Text, DiscordConfig>,
  ) : ?DiscordConfig {
    configStore.get("config");
  };

  // Stores a pending link with the given verification code; returns #ok(code) or #err
  public func linkDiscordAccount(
    discordLinks : Map.Map<Principal, DiscordLink>,
    pendingCodes : Map.Map<Text, Principal>,
    caller : Principal,
    discordUserId : Text,
    code : Text,
    timestamp : Int,
  ) : Result<Text, Text> {
    let link : DiscordLink = {
      principal = caller;
      discordUserId = discordUserId;
      verificationCode = code;
      verified = false;
      timestamp = timestamp;
    };
    discordLinks.add(caller, link);
    pendingCodes.add(code, caller);
    #ok(code);
  };

  public func getCallerDiscordId(
    discordLinks : Map.Map<Principal, DiscordLink>,
    caller : Principal,
  ) : ?Text {
    switch (discordLinks.get(caller)) {
      case (null) { null };
      case (?link) {
        if (link.verified) { ?link.discordUserId } else { null };
      };
    };
  };

  public func buildDiscordRoleSyncPayload(
    configStore : Map.Map<Text, DiscordConfig>,
    discordUserId : Text,
  ) : ?{ botToken : Text; serverId : Text; discordUserId : Text } {
    switch (configStore.get("config")) {
      case (null) { null };
      case (?cfg) {
        ?{ botToken = cfg.botToken; serverId = cfg.serverId; discordUserId = discordUserId };
      };
    };
  };

  // Map Discord role names to site UserRole
  public func mapDiscordRoleToSiteRole(roleNames : [Text]) : CommonTypes.UserRole {
    let hasRole = func(name : Text) : Bool {
      roleNames.find(func(r : Text) : Bool { r == name }) != null
    };
    if (hasRole("Owner") or hasRole("Co-Owner")) { #superAdmin }
    else if (hasRole("Admin")) { #admin }
    else if (hasRole("Moderator")) { #moderator }
    else if (hasRole("Member")) { #member }
    else { #recruit };
  };
};
