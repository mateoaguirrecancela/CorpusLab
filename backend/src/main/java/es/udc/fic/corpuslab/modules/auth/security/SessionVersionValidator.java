package es.udc.fic.corpuslab.modules.auth.security;

import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2ErrorCodes;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

import es.udc.fic.corpuslab.common.security.JwtTokenService;
import es.udc.fic.corpuslab.modules.auth.repositories.UserRepository;

/**
 * Rejects the tokens issued before the sessions of the user were closed, for example by a password reset.
 * Deleted users are left to the services, which answer that the account does not exist.
 */
@Component
public class SessionVersionValidator implements OAuth2TokenValidator<Jwt> {

    private static final OAuth2Error SESSION_CLOSED = new OAuth2Error(
            OAuth2ErrorCodes.INVALID_TOKEN, "The session is no longer valid", null);

    private final UserRepository userRepository;

    public SessionVersionValidator(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public OAuth2TokenValidatorResult validate(Jwt token) {
        // The tokens issued before this claim existed belong to the initial version.
        Object claim = token.getClaim(JwtTokenService.SESSION_VERSION_CLAIM);
        long tokenVersion = claim instanceof Number version ? version.longValue() : 0;

        return userRepository.findSessionVersionByEmail(token.getSubject())
                .filter(currentVersion -> currentVersion != tokenVersion)
                .map(currentVersion -> OAuth2TokenValidatorResult.failure(SESSION_CLOSED))
                .orElseGet(OAuth2TokenValidatorResult::success);
    }
}
