package es.udc.fic.corpuslab.modules.auth.services;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.test.context.ActiveProfiles;

import es.udc.fic.corpuslab.AbstractIntegrationTest;
import es.udc.fic.corpuslab.modules.auth.exceptions.AuthRateLimitExceededException;

@SpringBootTest(properties = {
        "app.rate-limit.auth.login.ip.max-attempts=100",
        "app.rate-limit.auth.login.email.max-attempts=1",
        "app.rate-limit.auth.login.email.window-seconds=60",
        "app.rate-limit.auth.forgot-password.ip.max-attempts=100",
        "app.rate-limit.auth.forgot-password.email.max-attempts=1",
        "app.rate-limit.auth.forgot-password.email.window-seconds=60",
        "app.rate-limit.auth.reset-password.ip.max-attempts=100",
        "app.rate-limit.auth.reset-password.email.max-attempts=1",
        "app.rate-limit.auth.reset-password.email.window-seconds=60"
})
@ActiveProfiles("test")
class AuthRateLimiterTest extends AbstractIntegrationTest {

    @Autowired
    private AuthRateLimiter authRateLimiter;

    @Autowired
    private StringRedisTemplate redisTemplate;

    @Test
    void checkLoginShouldLimitRepeatedAttemptsForSameEmail() {
        String email = uniqueEmail();

        authRateLimiter.checkLogin(email, "203.0.113.10");

        assertThatThrownBy(() -> authRateLimiter.checkLogin(email, "203.0.113.11"))
                .isInstanceOf(AuthRateLimitExceededException.class);
    }

    @Test
    void clearSuccessfulLoginShouldResetEmailLimit() {
        String email = uniqueEmail();

        authRateLimiter.checkLogin(email, "203.0.113.20");
        authRateLimiter.clearSuccessfulLogin(email);
        authRateLimiter.checkLogin(email, "203.0.113.21");
    }

    @Test
    void checkResetPasswordShouldLimitRepeatedAttemptsForSameEmail() {
        String email = uniqueEmail();

        authRateLimiter.checkResetPassword(email, "203.0.113.30");

        assertThatThrownBy(() -> authRateLimiter.checkResetPassword(email, "203.0.113.31"))
                .isInstanceOf(AuthRateLimitExceededException.class);
    }

    @Test
    void checkForgotPasswordShouldLimitDailyRequestsForSameEmail() {
        AuthRateLimiter dailyLimiter = new AuthRateLimiter(
                redisTemplate, 0, 60, 0, 60, 0, 60, 0, 60, 2, 86400, 0, 60, 0, 60);
        String email = uniqueEmail();

        dailyLimiter.checkForgotPassword(email, "203.0.113.40");
        dailyLimiter.checkForgotPassword(email, "203.0.113.41");

        assertThatThrownBy(() -> dailyLimiter.checkForgotPassword(email, "203.0.113.42"))
                .isInstanceOf(AuthRateLimitExceededException.class);
        dailyLimiter.checkForgotPassword(uniqueEmail(), "203.0.113.42");
    }

    @Test
    void checkForgotPasswordShouldShareTheLimitBetweenEmailsThatTheDatabaseConsidersEqual() {
        String suffix = UUID.randomUUID() + "@example.com";

        authRateLimiter.checkForgotPassword("admins" + suffix, "203.0.113.50");

        assertThatThrownBy(() -> authRateLimiter.checkForgotPassword("adm\u0131ns" + suffix, "203.0.113.51"))
                .isInstanceOf(AuthRateLimitExceededException.class);
        assertThatThrownBy(() -> authRateLimiter.checkForgotPassword("admin\u017f" + suffix, "203.0.113.52"))
                .isInstanceOf(AuthRateLimitExceededException.class);
    }

    private String uniqueEmail() {
        return "rate-limit-" + UUID.randomUUID() + "@example.com";
    }
}
