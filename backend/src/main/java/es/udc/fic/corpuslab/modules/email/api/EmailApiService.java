package es.udc.fic.corpuslab.modules.email.api;

/**
 * Public API contract for sending emails.
 * Other modules MUST use this interface instead of importing the internal
 * services of the email module.
 */
public interface EmailApiService {
    void sendPasswordResetEmail(String to, String code);

    void sendPasswordChangedEmail(String to);

    void sendResearchGroupInvitationToExistingUser(
            String to,
            String groupName,
            String inviterFullName,
            String invitationUrl);

    void sendResearchGroupInvitationToNewUser(
            String to,
            String groupName,
            String inviterFullName,
            String signupUrl);

    void sendProjectAssignmentEmail(
            String to,
            String projectName,
            String assignerFullName,
            String projectUrl);
}
