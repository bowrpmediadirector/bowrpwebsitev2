import Principal "mo:core/Principal";

module {
  public type UserId = Principal;
  public type Timestamp = Int;

  public type Result<T, E> = {
    #ok : T;
    #err : E;
  };

  public type UserRole = {
    #superAdmin;
    #admin;
    #moderator;
    #member;
    #recruit;
  };

  public type ApplicationStatus = {
    #pending;
    #approved;
    #rejected;
  };

  public type SuggestionStatus = {
    #pending;
    #approved;
    #rejected;
  };
};
