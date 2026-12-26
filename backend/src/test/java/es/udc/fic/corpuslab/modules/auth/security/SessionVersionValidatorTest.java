package es.udc.fic.corpuslab.modules.auth.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.oauth2.jwt.Jwt;

import es.udc.fic.corpuslab.modules.auth.repositories.UserRepository;

@ExtendWith(MockitoExtension.class)
class SessionVersionValidatorTest {

    private static final String EMAIL = "user@example.com";

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private SessionVersionValidator validator;

    @Test
    void shouldAcceptOnlyTheCurrentVersion() {
        when(userRepository.findSessionVersionByEmail(EMAIL)).thenReturn(Optional.of(2));

        assertThat(validator.validate(token(2L)).hasErrors()).isFalse();
        assertThat(validator.validate(token(1L)).hasErrors()).isTrue();
        assertThat(validator.validate(token(null)).hasErrors()).isTrue();
    }

    @Test
    void shouldAcceptTokensIssuedBeforeTheClaimExistedWhileSessionsHaveNotBeenClosed() {
        when(userRepository.findSessionVersionByEmail(EMAIL)).thenReturn(Optional.of(0));

        assertThat(validator.validate(token(null)).hasErrors()).isFalse();
    }

    @Test
    void shouldLeaveDeletedUsersToTheServices() {
        when(userRepository.findSessionVersionByEmail(EMAIL)).thenReturn(Optional.empty());

        assertThat(validator.validate(token(0L)).hasErrors()).isFalse();
    }

    private Jwt token(Long version) {
        Jwt.Builder builder = Jwt.withTokenValue("token").header("alg", "HS256").subject(EMAIL);
        if (version != null) {
            builder.claim("session_version", version);
        }
        return builder.build();
    }
}
