package es.udc.fic.corpuslab.modules.auth.controllers;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;
import static org.junit.jupiter.api.Assumptions.assumeFalse;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.atLeastOnce;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.json.JsonMapper;
import es.udc.fic.corpuslab.AbstractIntegrationTest;
import es.udc.fic.corpuslab.modules.auth.dtos.ForgotPasswordRequestDto;
import es.udc.fic.corpuslab.modules.auth.dtos.ResetPasswordRequestDto;
import es.udc.fic.corpuslab.modules.auth.dtos.UserLoginRequestDto;
import es.udc.fic.corpuslab.modules.auth.dtos.UserUpdateProfileRequestDto;
import es.udc.fic.corpuslab.modules.auth.dtos.VerifyResetCodeRequestDto;
import es.udc.fic.corpuslab.modules.auth.entities.PasswordResetToken;
import es.udc.fic.corpuslab.modules.auth.entities.User;
import es.udc.fic.corpuslab.modules.auth.fixtures.ForgotPasswordRequestTestBuilder;
import es.udc.fic.corpuslab.modules.auth.fixtures.ResetPasswordRequestTestBuilder;
import es.udc.fic.corpuslab.modules.auth.fixtures.UserRegisterRequestTestBuilder;
import es.udc.fic.corpuslab.modules.auth.fixtures.UserTestBuilder;
import es.udc.fic.corpuslab.modules.auth.fixtures.UserUpdateProfileRequestTestBuilder;
import es.udc.fic.corpuslab.modules.auth.repositories.PasswordResetTokenRepository;
import es.udc.fic.corpuslab.modules.auth.repositories.UserRepository;
import es.udc.fic.corpuslab.modules.auth.services.AuthService;
import es.udc.fic.corpuslab.modules.researchgroup.repositories.ResearchGroupInvitationRepository;
import es.udc.fic.corpuslab.modules.email.api.EmailApiService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthPasswordResetIntegrationTest extends AbstractIntegrationTest {

        private static final String EMAIL = "recover.user@example.com";

        @Autowired
        private MockMvc mockMvc;

        @Autowired
        private UserRepository userRepository;

        @Autowired
        private ResearchGroupInvitationRepository invitationRepository;

        @Autowired
        private PasswordResetTokenRepository passwordResetTokenRepository;

        @Autowired
        private PasswordEncoder passwordEncoder;

        @Autowired
        private AuthService authService;

        @Autowired
        private JdbcTemplate jdbc;

        @Autowired
        private TransactionTemplate transaction;

        @MockitoBean
        private EmailApiService emailService;

        private final ObjectMapper objectMapper = JsonMapper.builder().findAndAddModules().build();

        @BeforeEach
        void cleanData() {
                invitationRepository.deleteAll();
                passwordResetTokenRepository.deleteAll();
                userRepository.deleteAll();
        }

        @Test
        void forgotPasswordShouldNotRevealThatTheUserDoesNotExist() throws Exception {
                ForgotPasswordRequestDto request = ForgotPasswordRequestTestBuilder.validRequest()
                                .withEmail("missing.user@example.com")
                                .build();

                mockMvc.perform(post("/api/auth/forgot-password")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(request)))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.message")
                                                .value("If the account exists, a verification code has been sent"));

                assertThat(passwordResetTokenRepository.findAll()).isEmpty();
        }

        @Test
        void forgotPasswordShouldGenerateResetTokenDataWhenUserExists() throws Exception {
                User user = UserTestBuilder.validUser()
                                .withEmail("recover.user@example.com")
                                .withPasswordHash(passwordEncoder.encode("strong-password"))
                                .build();
                userRepository.save(user);

                ForgotPasswordRequestDto request = ForgotPasswordRequestTestBuilder.validRequest()
                                .withEmail("RECOVER.USER@EXAMPLE.COM")
                                .build();

                mockMvc.perform(post("/api/auth/forgot-password")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(request)))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.message")
                                                .value("If the account exists, a verification code has been sent"));

                PasswordResetToken token = passwordResetTokenRepository.findAll().stream().findFirst().orElseThrow();
                assertThat(token.getUser().getId()).isNotNull();
                assertThat(token.getToken()).isNotBlank();
                assertThat(token.getToken()).hasSize(64);
                assertThat(token.getExpiryDate()).isAfter(LocalDateTime.now());
        }

        @Test
        void forgotPasswordShouldReturnServiceUnavailableWhenEmailDeliveryFails() throws Exception {
                User user = UserTestBuilder.validUser()
                                .withEmail("recover.user@example.com")
                                .withPasswordHash(passwordEncoder.encode("strong-password"))
                                .build();
                userRepository.save(user);

                doThrow(new RuntimeException("smtp down"))
                                .when(emailService)
                                .sendPasswordResetEmail(org.mockito.ArgumentMatchers.eq("recover.user@example.com"),
                                                org.mockito.ArgumentMatchers.any(String.class));

                ForgotPasswordRequestDto request = ForgotPasswordRequestTestBuilder.validRequest()
                                .withEmail("recover.user@example.com")
                                .build();

                mockMvc.perform(post("/api/auth/forgot-password")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(request)))
                                .andExpect(status().isServiceUnavailable())
                                .andExpect(jsonPath("$.status").value(503))
                                .andExpect(jsonPath("$.message").value("Unable to send reset email at this time"));
        }

        @Test
        void resetPasswordShouldUpdatePasswordOnlyOnceWhenCodeIsValid() throws Exception {
                saveUser(EMAIL);
                String code = requestCode(EMAIL);

                resetPassword(EMAIL, code)
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.message").value("Password has been reset"));

                assertPassword(EMAIL, "new-strong-password");
                assertThat(passwordResetTokenRepository.findAll()).isEmpty();
                assertRejected(resetPassword(EMAIL, code));
        }

        @Test
        void resetPasswordShouldRejectTheCodeOfAnotherEmail() throws Exception {
                saveUser(EMAIL);
                saveUser("other.user@example.com");
                String otherCode = requestCode("other.user@example.com");
                String code = requestCode(EMAIL);
                assumeFalse(code.equals(otherCode));

                assertRejected(resetPassword(EMAIL, otherCode));
                assertPassword(EMAIL, "strong-password");
        }

        @Test
        void resetPasswordShouldRejectAnUnknownEmailLikeAWrongCode() throws Exception {
                assertRejected(resetPassword("missing.user@example.com", "123456"));
        }

        @Test
        void resetPasswordShouldRejectAnExpiredCode() throws Exception {
                saveUser(EMAIL);
                String code = requestCode(EMAIL);
                PasswordResetToken token = passwordResetTokenRepository.findAll().getFirst();
                token.setExpiryDate(LocalDateTime.now().minusMinutes(1));
                passwordResetTokenRepository.save(token);

                assertRejected(resetPassword(EMAIL, code));
                assertPassword(EMAIL, "strong-password");
        }

        @Test
        void resetPasswordShouldBlockTheCodeAfterFiveFailedAttemptsUntilAnotherIsRequested() throws Exception {
                saveUser(EMAIL);
                String code = requestCode(EMAIL);

                for (int i = 0; i < 5; i++) {
                        assertRejected(resetPassword(EMAIL, wrongCode(code)));
                }

                assertRejected(resetPassword(EMAIL, code));
                assertPassword(EMAIL, "strong-password");

                resetPassword(EMAIL, requestCode(EMAIL)).andExpect(status().isOk());
        }

        @Test
        void resetPasswordShouldCountEveryParallelFailedAttempt() throws Exception {
                saveUser(EMAIL);
                String code = requestCode(EMAIL);
                Callable<Integer> attempt = () -> resetPassword(EMAIL, wrongCode(code))
                                .andReturn().getResponse().getStatus();

                try (ExecutorService executor = Executors.newFixedThreadPool(5)) {
                        for (Future<Integer> status : executor.invokeAll(Collections.nCopies(5, attempt))) {
                                assertThat(status.get()).isEqualTo(400);
                        }
                }

                assertThat(passwordResetTokenRepository.findAll().getFirst().getFailedAttempts()).isEqualTo(5);
                assertRejected(resetPassword(EMAIL, code));
        }

        @Test
        void resetPasswordShouldCloseOnlyTheSessionsOpenedBefore() throws Exception {
                saveUser(EMAIL);
                String previousToken = login("strong-password");
                getProfile(previousToken).andExpect(status().isOk());

                resetPassword(EMAIL, requestCode(EMAIL)).andExpect(status().isOk());

                getProfile(previousToken).andExpect(status().isUnauthorized());
                getProfile(login("new-strong-password")).andExpect(status().isOk());
                verify(emailService).sendPasswordChangedEmail(EMAIL);
        }

        @Test
        void updateProfileShouldNotUndoAPasswordChangeInProgress() throws Exception {
                saveUser(EMAIL);
                UserUpdateProfileRequestDto profile = UserUpdateProfileRequestTestBuilder.validRequest().build();

                try (ExecutorService executor = Executors.newSingleThreadExecutor()) {
                        Future<?> profileUpdate = transaction.execute(tx -> {
                                User user = userRepository.findWithLockByEmailIgnoreCase(EMAIL).orElseThrow();
                                user.setPasswordHash(passwordEncoder.encode("new-strong-password"));
                                user.closeSessions();
                                userRepository.saveAndFlush(user);

                                Future<?> update = executor.submit(() -> authService.updateProfile(EMAIL, profile));
                                await().atMost(Duration.ofSeconds(10)).until(this::someoneWaitsForALock);
                                return update;
                        });
                        profileUpdate.get(10, TimeUnit.SECONDS);
                }

                assertPassword(EMAIL, "new-strong-password");
                User persisted = userRepository.findByEmailIgnoreCase(EMAIL).orElseThrow();
                assertThat(persisted.getSessionVersion()).isEqualTo(1);
                assertThat(persisted.getFirstName()).isEqualTo(profile.firstName().trim());
        }

        @Test
        void verifyResetCodeShouldNotUseUpTheCode() throws Exception {
                saveUser(EMAIL);
                String code = requestCode(EMAIL);

                verifyCode(EMAIL, code).andExpect(status().isNoContent());
                verifyCode(EMAIL, code).andExpect(status().isNoContent());

                assertPassword(EMAIL, "strong-password");
                resetPassword(EMAIL, code).andExpect(status().isOk());
                assertPassword(EMAIL, "new-strong-password");
        }

        @Test
        void verifyResetCodeShouldShareTheFailedAttemptsWithResetPassword() throws Exception {
                saveUser(EMAIL);
                String code = requestCode(EMAIL);

                for (int i = 0; i < 3; i++) {
                        assertRejected(verifyCode(EMAIL, wrongCode(code)));
                }
                verifyCode(EMAIL, code).andExpect(status().isNoContent());
                for (int i = 0; i < 2; i++) {
                        assertRejected(resetPassword(EMAIL, wrongCode(code)));
                }

                assertRejected(verifyCode(EMAIL, code));
                assertRejected(resetPassword(EMAIL, code));
                assertPassword(EMAIL, "strong-password");
        }

        @Test
        void verifyResetCodeShouldRejectAnUnknownEmailLikeAWrongCode() throws Exception {
                assertRejected(verifyCode("missing.user@example.com", "123456"));
        }

        @Test
        void forgotPasswordShouldInvalidateThePreviousCode() throws Exception {
                saveUser(EMAIL);
                String previousCode = requestCode(EMAIL);
                String code = requestCode(EMAIL);
                assumeFalse(code.equals(previousCode));

                assertRejected(resetPassword(EMAIL, previousCode));
                resetPassword(EMAIL, code).andExpect(status().isOk());
        }

        @Test
        void resetPasswordShouldReturnBadRequestWhenValidationFails() throws Exception {
                ResetPasswordRequestDto request = ResetPasswordRequestTestBuilder.validRequest()
                                .withCode("12345")
                                .withNewPassword("123")
                                .build();

                mockMvc.perform(post("/api/auth/reset-password")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(request)))
                                .andExpect(status().isBadRequest())
                                .andExpect(jsonPath("$.status").value(400))
                                .andExpect(jsonPath("$.message").value("Validation failed"))
                                .andExpect(jsonPath("$.details.code").exists())
                                .andExpect(jsonPath("$.details.newPassword").exists());
        }

        private void saveUser(String email) {
                userRepository.save(UserTestBuilder.validUser()
                                .withEmail(email)
                                .withPasswordHash(passwordEncoder.encode("strong-password"))
                                .build());
        }

        private String requestCode(String email) throws Exception {
                mockMvc.perform(post("/api/auth/forgot-password")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(new ForgotPasswordRequestDto(email))))
                                .andExpect(status().isOk());

                ArgumentCaptor<String> code = ArgumentCaptor.forClass(String.class);
                verify(emailService, atLeastOnce()).sendPasswordResetEmail(eq(email), code.capture());
                return code.getValue();
        }

        @ParameterizedTest
        @ValueSource(strings = { "/api/auth/reset-password", "/api/auth/signup" })
        void shouldRejectPasswordsThatBCryptCannotHash(String url) throws Exception {
                // 37 characters, but 74 bytes.
                String password = "ñ".repeat(37);
                Object request = url.endsWith("signup")
                                ? UserRegisterRequestTestBuilder.validRequest().withPassword(password).build()
                                : new ResetPasswordRequestDto(EMAIL, "123456", password);
                String field = url.endsWith("signup") ? "password" : "newPassword";

                mockMvc.perform(post(url)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(request)))
                                .andExpect(status().isBadRequest())
                                .andExpect(jsonPath("$.details." + field)
                                                .value("Password is too long: the maximum is 72 bytes"));
        }

        private boolean someoneWaitsForALock() {
                return Boolean.TRUE.equals(jdbc.queryForObject(
                                "SELECT EXISTS (SELECT 1 FROM pg_locks WHERE NOT granted)", Boolean.class));
        }

        private String login(String password) throws Exception {
                String response = mockMvc.perform(post("/api/auth/login")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(new UserLoginRequestDto(EMAIL, password))))
                                .andExpect(status().isOk())
                                .andReturn().getResponse().getContentAsString();
                return objectMapper.readTree(response).get("token").asText();
        }

        private ResultActions getProfile(String token) throws Exception {
                return mockMvc.perform(get("/api/auth/profile").header("Authorization", "Bearer " + token));
        }

        private String wrongCode(String code) {
                return code.equals("000000") ? "000001" : "000000";
        }

        private ResultActions resetPassword(String email, String code) throws Exception {
                ResetPasswordRequestDto request = ResetPasswordRequestTestBuilder.validRequest()
                                .withEmail(email)
                                .withCode(code)
                                .build();

                return mockMvc.perform(post("/api/auth/reset-password")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(request)));
        }

        private ResultActions verifyCode(String email, String code) throws Exception {
                return mockMvc.perform(post("/api/auth/verify-reset-code")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(
                                                new VerifyResetCodeRequestDto(email, code))));
        }

        private void assertRejected(ResultActions result) throws Exception {
                result.andExpect(status().isBadRequest())
                                .andExpect(jsonPath("$.status").value(400))
                                .andExpect(jsonPath("$.message")
                                                .value("Password reset code is not valid or has expired"));
        }

        private void assertPassword(String email, String password) {
                User persisted = userRepository.findByEmailIgnoreCase(email).orElseThrow();
                assertThat(passwordEncoder.matches(password, persisted.getPasswordHash())).isTrue();
        }
}
