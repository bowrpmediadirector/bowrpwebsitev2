import Map "mo:core/Map";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import CommonTypes "../types/common";
import DiscordTypes "../types/discord";
import DiscordLib "../lib/discord";

mixin (
  discordConfigStore : Map.Map<Text, DiscordTypes.DiscordConfig>,
  discordLinks : Map.Map<Principal, DiscordTypes.DiscordLink>,
  pendingVerificationCodes : Map.Map<Text, Principal>,
  userRoles : Map.Map<Principal, CommonTypes.UserRole>,
) {

  // IC management canister for HTTP outcalls
  let ic = actor "aaaaa-aa" : actor {
    http_request : ({
      url : Text;
      max_response_bytes : ?Nat64;
      method : { #get; #head; #post };
      headers : [{ name : Text; value : Text }];
      body : ?Blob;
      transform : ?{
        function : shared query ({ response : { status : Nat; headers : [{ name : Text; value : Text }]; body : Blob }; context : Blob }) -> async { status : Nat; headers : [{ name : Text; value : Text }]; body : Blob };
        context : Blob;
      };
      is_replicated : ?Bool;
    }) -> async { status : Nat; headers : [{ name : Text; value : Text }]; body : Blob };
    raw_rand : () -> async Blob;
  };

  func getDiscordRole(user : Principal) : CommonTypes.UserRole {
    switch (userRoles.get(user)) {
      case (?r) { r };
      case (null) { #recruit };
    };
  };

  func isDiscordAdmin(user : Principal) : Bool {
    switch (getDiscordRole(user)) {
      case (#superAdmin) { true };
      case (#admin) { true };
      case (_) { false };
    };
  };

  // Internal: POST a simple message to a Discord webhook
  func sendWebhookNotification(webhookUrl : Text, content : Text) : async () {
    if (webhookUrl.size() == 0) { return };
    let body = ("{\"content\":\"" # content # "\"}").encodeUtf8();    try {
      ignore await ic.http_request({
        url = webhookUrl;
        max_response_bytes = ?2000;
        method = #post;
        headers = [{ name = "Content-Type"; value = "application/json" }];
        body = ?body;
        transform = null;
        is_replicated = ?false;
      });
    } catch (_) {};
  };

  // Internal: send a notification to the configured notification webhook
  func notifyDiscord(message : Text) : async () {
    switch (discordConfigStore.get("config")) {
      case (null) {};
      case (?cfg) {
        await sendWebhookNotification(cfg.notificationWebhookUrl, message);
      };
    };
  };

  public shared ({ caller }) func setDiscordConfig(config : DiscordTypes.DiscordConfig) : async CommonTypes.Result<(), Text> {
    if (not isDiscordAdmin(caller)) {
      return #err("Unauthorized: Only admins can configure Discord integration");
    };
    DiscordLib.setDiscordConfig(discordConfigStore, config);
    #ok(());
  };

  public query ({ caller }) func getDiscordConfig() : async ?DiscordTypes.DiscordConfig {
    if (not isDiscordAdmin(caller)) { return null };
    DiscordLib.getDiscordConfig(discordConfigStore);
  };

  // Step 1: user initiates link — backend generates code, user runs bot command
  public shared ({ caller }) func linkDiscordAccount(discordUserId : Text) : async CommonTypes.Result<Text, Text> {
    if (caller.isAnonymous()) {
      return #err("Must be logged in to link a Discord account");
    };
    if (discordUserId.size() == 0) {
      return #err("Discord user ID cannot be empty");
    };
    let randomBytes = await ic.raw_rand();
    let code = DiscordLib.makeVerificationCode(randomBytes);
    DiscordLib.linkDiscordAccount(discordLinks, pendingVerificationCodes, caller, discordUserId, code, Time.now());
  };

  // Step 2: after user runs bot command, frontend calls this to verify and sync roles
  public shared ({ caller }) func verifyDiscordLink(discordUserId : Text) : async CommonTypes.Result<(), Text> {
    if (caller.isAnonymous()) {
      return #err("Must be logged in");
    };

    // Check there is a pending link for this caller
    let link = switch (discordLinks.get(caller)) {
      case (null) { return #err("No pending Discord link found. Call linkDiscordAccount first.") };
      case (?l) { l };
    };

    if (link.discordUserId != discordUserId) {
      return #err("Discord user ID does not match pending link");
    };

    // Fetch Discord guild member roles via HTTP outcall
    let cfg = switch (discordConfigStore.get("config")) {
      case (null) { return #err("Discord is not configured") };
      case (?c) { c };
    };

    let url = "https://discord.com/api/v10/guilds/" # cfg.serverId # "/members/" # discordUserId;
    let response = try {
      await ic.http_request({
        url = url;
        max_response_bytes = ?10_000;
        method = #get;
        headers = [{ name = "Authorization"; value = "Bot " # cfg.botToken }];
        body = null;
        transform = null;
        is_replicated = ?false;
      });
    } catch (e) {
      return #err("HTTP outcall failed");
    };

    if (response.status != 200) {
      return #err("Discord API returned status: " # (response.status).toText());
    };

    // Parse roles array from JSON response
    // Response is: {"roles":["roleId1","roleId2",...], ...}
    // We also need role names. Since we only have IDs here and need names,
    // we do a second call to GET /guilds/{serverId}/roles to map IDs to names
    let rolesResponse = try {
      await ic.http_request({
        url = "https://discord.com/api/v10/guilds/" # cfg.serverId # "/roles";
        max_response_bytes = ?50_000;
        method = #get;
        headers = [{ name = "Authorization"; value = "Bot " # cfg.botToken }];
        body = null;
        transform = null;
        is_replicated = ?false;
      });
    } catch (_) {
      return #err("Failed to fetch guild roles");
    };

    // Extract the member's role IDs from member response body
    let memberBodyText = switch (response.body.decodeUtf8()) {
      case (null) { return #err("Could not decode member response") };
      case (?t) { t };
    };

    // Extract guild role list
    let guildRolesText = switch (rolesResponse.body.decodeUtf8()) {
      case (null) { return #err("Could not decode roles response") };
      case (?t) { t };
    };

    // Simple JSON extraction: find role names that appear in the guild roles
    // matching the IDs in the member's role array
    // We extract IDs from "roles":["id1","id2",...] and name from {"id":"...","name":"..."}
    let memberRoleIds = extractRoleIds(memberBodyText);
    let roleNames = extractMatchingRoleNames(guildRolesText, memberRoleIds);

    let siteRole = DiscordLib.mapDiscordRoleToSiteRole(roleNames);

    // Mark link as verified
    discordLinks.add(caller, { link with verified = true });
    pendingVerificationCodes.remove(link.verificationCode);

    // Update user role
    userRoles.add(caller, siteRole);

    await notifyDiscord("User " # caller.toText() # " linked Discord account and synced role: " # roleToText(siteRole));
    #ok(());
  };

  public query ({ caller }) func getCallerDiscordId() : async ?Text {
    DiscordLib.getCallerDiscordId(discordLinks, caller);
  };

  // ── Internal JSON helpers ──────────────────────────────────────────────────

  // Extract role ID strings from a member JSON like: "roles":["123","456",...]
  func extractRoleIds(json : Text) : [Text] {
    // Find "roles":[...] section
    let rolesSectionMarker = "\"roles\":[";
    switch (findSubstring(json, rolesSectionMarker)) {
      case (null) { [] };
      case (?startIdx) {
        let after = textSliceFrom(json, startIdx + rolesSectionMarker.size());
        switch (findChar(after, ']')) {
          case (null) { [] };
          case (?endIdx) {
            let inner = textSliceTo(after, endIdx);
            parseStringArray(inner);
          };
        };
      };
    };
  };

  // Find role names from guild roles JSON matching the given IDs
  // Guild roles JSON is an array: [{"id":"123","name":"Admin",...},...]
  func extractMatchingRoleNames(json : Text, ids : [Text]) : [Text] {
    var names : [Text] = [];
    for (id in ids.values()) {
      let idMarker = "\"id\":\"" # id # "\"";
      switch (findSubstring(json, idMarker)) {
        case (null) {};
        case (?_) {
          // Find the name field near this id
          let nameMarker = "\"name\":\"";
          // Search within the surrounding object
          let nameOpt = extractFieldNear(json, idMarker, nameMarker);
          switch (nameOpt) {
            case (null) {};
            case (?name) { names := names.concat([name]) };
          };
        };
      };
    };
    names;
  };

  // Extract a string field value near another marker (within ~200 chars)
  func extractFieldNear(json : Text, nearMarker : Text, fieldMarker : Text) : ?Text {
    switch (findSubstring(json, nearMarker)) {
      case (null) { null };
      case (?pos) {
        // Take a window around the position
        let windowStart = if (pos > 100) { pos - 100 } else { 0 };
        let windowEnd = Nat.min(pos + 200, json.size());
        let window = textSlice(json, windowStart, windowEnd);
        switch (findSubstring(window, fieldMarker)) {
          case (null) { null };
          case (?fPos) {
            let afterField = textSliceFrom(window, fPos + fieldMarker.size());
            switch (findChar(afterField, '\"')) {
              case (null) { null };
              case (?endPos) { ?textSliceTo(afterField, endPos) };
            };
          };
        };
      };
    };
  };

  // Parse ["a","b","c"] inner content (no brackets) into [Text]
  func parseStringArray(inner : Text) : [Text] {
    var result : [Text] = [];
    let parts = inner.split(#text(","));
    for (part in parts) {
      let trimmed = part.trim(#predicate(func(c : Char) : Bool { c == ' ' or c == '\"' or c == '\n' or c == '\r' }));
      if (trimmed.size() > 0) {
        result := result.concat([trimmed]);
      };
    };
    result;
  };

  func findSubstring(haystack : Text, needle : Text) : ?Nat {
    if (needle.size() == 0) { return ?0 };
    if (needle.size() > haystack.size()) { return null };
    let hArr = haystack.toArray();
    let nArr = needle.toArray();
    let hLen = hArr.size();
    let nLen = nArr.size();
    var i = 0;
    label search while (i + nLen <= hLen) {
      var j = 0;
      var matched = true;
      label inner while (j < nLen) {
        if (hArr[i + j] != nArr[j]) {
          matched := false;
          // break inner
        };
        if (not matched) { j := nLen } // exit inner
        else { j += 1 };
      };
      if (matched) { return ?i };
      i += 1;
    };
    null;
  };

  func findChar(text : Text, ch : Char) : ?Nat {
    let arr = text.toArray();
    var i = 0;
    while (i < arr.size()) {
      if (arr[i] == ch) { return ?i };
      i += 1;
    };
    null;
  };

  func textSliceFrom(text : Text, from : Nat) : Text {
    let arr = text.toArray();
    if (from >= arr.size()) { return "" };
    Text.fromArray(arr.sliceToArray(from, arr.size()));
  };

  func textSliceTo(text : Text, to : Nat) : Text {
    let arr = text.toArray();
    let end = Nat.min(to, arr.size());
    Text.fromArray(arr.sliceToArray(0, end));
  };

  func textSlice(text : Text, from : Nat, to : Nat) : Text {
    let arr = text.toArray();
    let end = Nat.min(to, arr.size());
    let start = Nat.min(from, end);
    Text.fromArray(arr.sliceToArray(start, end));
  };

  func roleToText(role : CommonTypes.UserRole) : Text {
    switch (role) {
      case (#superAdmin) { "Super Admin" };
      case (#admin) { "Admin" };
      case (#moderator) { "Moderator" };
      case (#member) { "Member" };
      case (#recruit) { "Recruit" };
    };
  };
};
