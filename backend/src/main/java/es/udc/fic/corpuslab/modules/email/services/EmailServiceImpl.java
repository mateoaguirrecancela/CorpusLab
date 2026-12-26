package es.udc.fic.corpuslab.modules.email.services;

import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import es.udc.fic.corpuslab.modules.email.api.EmailApiService;

@Service
@Profile("!test")
public class EmailServiceImpl implements EmailApiService {

    private static final Logger logger = LoggerFactory.getLogger(EmailServiceImpl.class);

    private final EmailQueue emailQueue;
    private final EmailTemplateRenderer templateRenderer;
    private final long passwordResetTokenExpirationMinutes;

    public EmailServiceImpl(
            EmailQueue emailQueue,
            EmailTemplateRenderer templateRenderer,
            @Value("${app.auth.password-reset-token-expiration-minutes:15}") long passwordResetTokenExpirationMinutes) {
        this.emailQueue = emailQueue;
        this.templateRenderer = templateRenderer;
        this.passwordResetTokenExpirationMinutes = passwordResetTokenExpirationMinutes;
    }

    @Override
    public void sendPasswordResetEmail(String to, String code) {
        enqueue(to, "CorpusLab - Reset your password", templateRenderer.render("password-reset.html", Map.of(
                "code", code,
                "expirationMinutes", passwordResetTokenExpirationMinutes)));
    }

    @Override
    public void sendPasswordChangedEmail(String to) {
        enqueue(to, "CorpusLab - Your password was changed", templateRenderer.render("password-changed.html", Map.of()));
    }

    @Override
    public void sendResearchGroupInvitationToExistingUser(
            String to,
            String groupName,
            String inviterFullName,
            String invitationUrl) {
        enqueue(to, "CorpusLab - Research group invitation", templateRenderer.render("research-group-invitation-existing-user.html", Map.of(
                "groupName", groupName,
                "inviterFullName", inviterFullName,
                "invitationUrl", invitationUrl)));
    }

    @Override
    public void sendResearchGroupInvitationToNewUser(
            String to,
            String groupName,
            String inviterFullName,
            String signupUrl) {
        enqueue(to, "CorpusLab - You were invited to a research group", templateRenderer.render("research-group-invitation-new-user.html", Map.of(
                "groupName", groupName,
                "inviterFullName", inviterFullName,
                "signupUrl", signupUrl)));
    }

    @Override
    public void sendProjectAssignmentEmail(
            String to,
            String projectName,
            String assignerFullName,
            String projectUrl) {
        enqueue(to, "CorpusLab - New project assignment", templateRenderer.render("project-assignment.html", Map.of(
                "projectName", projectName,
                "assignerFullName", assignerFullName,
                "projectUrl", projectUrl)));
    }

    /**
     * Inside a transaction, waits for the commit so that no email is sent for an operation that was rolled back.
     * By then the operation can no longer fail, so an enqueueing error is only logged.
     */
    private void enqueue(String to, String subject, String content) {
        EmailJob job = new EmailJob(to, subject, content);
        if (!TransactionSynchronizationManager.isSynchronizationActive()) {
            emailQueue.enqueue(job);
            return;
        }

        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                try {
                    emailQueue.enqueue(job);
                } catch (RuntimeException ex) {
                    logger.error("Email lost: could not enqueue it after the commit. recipient={}, subject={}",
                            job.to(), job.subject(), ex);
                }
            }
        });
    }
}
