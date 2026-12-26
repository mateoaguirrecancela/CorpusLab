package es.udc.fic.corpuslab.modules.email.services;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;

import es.udc.fic.corpuslab.modules.email.api.EmailApiService;

@Service
@Profile("test")
public class EmailServiceTest implements EmailApiService {

    private static final Logger LOGGER = LoggerFactory.getLogger(EmailServiceTest.class);

    @Override
    public void sendPasswordResetEmail(String to, String code) {
        LOGGER.info("[TEST] Simulated email to {} with reset code: {}", to, code);
    }

    @Override
    public void sendPasswordChangedEmail(String to) {
        LOGGER.info("[TEST] Simulated password changed email to {}", to);
    }

    @Override
    public void sendResearchGroupInvitationToExistingUser(
            String to,
            String groupName,
            String inviterFullName,
            String invitationUrl) {
        LOGGER.info("[TEST] Simulated existing-user invitation email to {} for group {} by {}. URL: {}",
                to, groupName, inviterFullName, invitationUrl);
    }

    @Override
    public void sendResearchGroupInvitationToNewUser(
            String to,
            String groupName,
            String inviterFullName,
            String signupUrl) {
        LOGGER.info("[TEST] Simulated new-user invitation email to {} for group {} by {}. Signup URL: {}",
                to, groupName, inviterFullName, signupUrl);
    }
    @Override
    public void sendProjectAssignmentEmail(
            String to,
            String projectName,
            String assignerFullName,
            String projectUrl) {
        LOGGER.info("[TEST] Simulated project assignment email to {} for project {} by {}. Project URL: {}",
                to, projectName, assignerFullName, projectUrl);
    }
}
