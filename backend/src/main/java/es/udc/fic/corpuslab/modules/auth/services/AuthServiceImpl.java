package es.udc.fic.corpuslab.modules.auth.services;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import es.udc.fic.corpuslab.modules.auth.dtos.UserLoginRequestDto;
import es.udc.fic.corpuslab.modules.auth.dtos.UserLoginResponseDto;
import es.udc.fic.corpuslab.modules.auth.dtos.UserLogoutResponseDto;
import es.udc.fic.corpuslab.modules.auth.dtos.UserProfileResponseDto;
import es.udc.fic.corpuslab.modules.auth.dtos.UserRegisterRequestDto;
import es.udc.fic.corpuslab.modules.auth.dtos.UserUpdateProfileRequestDto;
import es.udc.fic.corpuslab.modules.auth.entities.PasswordResetToken;
import es.udc.fic.corpuslab.modules.auth.entities.User;
import es.udc.fic.corpuslab.modules.auth.exceptions.EmailAlreadyRegisteredException;
import es.udc.fic.corpuslab.modules.auth.exceptions.EmailNotFoundException;
import es.udc.fic.corpuslab.modules.auth.exceptions.InvalidCredentialsException;
import es.udc.fic.corpuslab.modules.auth.exceptions.InvalidPasswordResetCodeException;
import es.udc.fic.corpuslab.modules.auth.exceptions.PasswordResetEmailDeliveryException;
import es.udc.fic.corpuslab.modules.auth.repositories.PasswordResetTokenRepository;
import es.udc.fic.corpuslab.modules.auth.repositories.UserRepository;
import es.udc.fic.corpuslab.common.utils.EmailNormalizer;
import es.udc.fic.corpuslab.modules.auth.utils.SecureTokenUtils;
import es.udc.fic.corpuslab.modules.email.api.EmailApiService;
import es.udc.fic.corpuslab.common.utils.StringUtils;

@Service
public class AuthServiceImpl implements AuthService {

    private static final int PASSWORD_RESET_CODE_LENGTH = 6;
    private static final int PASSWORD_RESET_MAX_FAILED_ATTEMPTS = 5;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final EmailApiService emailService;
    private final es.udc.fic.corpuslab.common.security.JwtTokenService jwtTokenService;
    private final OAuthLoginCodeService oAuthLoginCodeService;
    private final String passwordResetCodeSecret;
    private final long passwordResetTokenExpirationMinutes;

    public AuthServiceImpl(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            PasswordResetTokenRepository passwordResetTokenRepository,
            EmailApiService emailService,
            es.udc.fic.corpuslab.common.security.JwtTokenService jwtTokenService,
            OAuthLoginCodeService oAuthLoginCodeService,
            @Value("${app.jwt.secret}") String passwordResetCodeSecret,
            @Value("${app.auth.password-reset-token-expiration-minutes:15}") long passwordResetTokenExpirationMinutes) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.emailService = emailService;
        this.jwtTokenService = jwtTokenService;
        this.oAuthLoginCodeService = oAuthLoginCodeService;
        this.passwordResetCodeSecret = passwordResetCodeSecret;
        this.passwordResetTokenExpirationMinutes = passwordResetTokenExpirationMinutes;
    }

    @Override
    @Transactional
    public UserLoginResponseDto signup(UserRegisterRequestDto request) {
        String normalizedEmail = EmailNormalizer.canonicalizeGoogleEmail(request.email());
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new EmailAlreadyRegisteredException(normalizedEmail);
        }

        User user = new User();
        user.setEmail(normalizedEmail);
        user.setFirstName(request.firstName().trim());
        user.setLastName(request.lastName().trim());
        user.setBirth(request.birth());
        user.setGender(request.gender());
        user.setCountryCode(normalizeCountryCode(request.countryCode()));
        user.setCity(StringUtils.trimToNull(request.city()));
        user.setPasswordHash(passwordEncoder.encode(request.password()));

        User saved = userRepository.save(user);
        String token = jwtTokenService.generateToken(saved.getEmail(), saved.getSessionVersion());
        return toLoginResponse(saved, token);
    }

    @Override
    @Transactional(readOnly = true)
    public UserLoginResponseDto login(UserLoginRequestDto request) {
        String normalizedEmail = EmailNormalizer.canonicalizeGoogleEmail(request.email());

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(InvalidCredentialsException::new);

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new InvalidCredentialsException();
        }

        String token = jwtTokenService.generateToken(user.getEmail(), user.getSessionVersion());

        return toLoginResponse(user, token);
    }

    @Override
    @Transactional(readOnly = true)
    public UserProfileResponseDto getProfile(String authenticatedEmail) {
        String normalizedEmail = EmailNormalizer.canonicalizeGoogleEmail(authenticatedEmail);

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new EmailNotFoundException(normalizedEmail));

        return toProfileResponse(user);
    }

    @Override
    @Transactional
    public UserProfileResponseDto updateProfile(String authenticatedEmail, UserUpdateProfileRequestDto request) {
        String normalizedEmail = EmailNormalizer.canonicalizeGoogleEmail(authenticatedEmail);

        // Saving writes every column, so without the lock it could undo a password reset in progress.
        User user = userRepository.findWithLockByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new EmailNotFoundException(normalizedEmail));

        user.setFirstName(request.firstName().trim());
        user.setLastName(request.lastName().trim());
        user.setBirth(request.birth());
        user.setGender(request.gender());
        user.setCountryCode(normalizeCountryCode(request.countryCode()));
        user.setCity(StringUtils.trimToNull(request.city()));

        User saved = userRepository.save(user);

        return toProfileResponse(saved);
    }

    private UserProfileResponseDto toProfileResponse(User user) {
        return new UserProfileResponseDto(
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                user.getBirth(),
                user.getGender(),
                user.getCountryCode(),
                user.getCity());
    }

    private UserLoginResponseDto toLoginResponse(User user, String token) {
        return new UserLoginResponseDto(
                user.getId(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                user.getBirth(),
                user.getGender(),
                user.getCountryCode(),
                user.getCity(),
                user.getCreatedAt(),
                token);
    }

    @Override
    public UserLogoutResponseDto logout() {
        return new UserLogoutResponseDto("Logged out successfully");
    }

    @Override
    @Transactional
    public UserLoginResponseDto exchangeOAuthCode(String code) {
        User user = oAuthLoginCodeService.consumeCode(code);
        String token = jwtTokenService.generateToken(user.getEmail(), user.getSessionVersion());

        return toLoginResponse(user, token);
    }

    @Override
    @Transactional
    public void requestPasswordReset(String email) {
        if (email == null) {
            return;
        }

        String normalizedEmail = EmailNormalizer.canonicalizeGoogleEmail(email);
        User user = userRepository.findWithLockByEmailIgnoreCase(normalizedEmail)
                .orElse(null);

        if (user == null) {
            return;
        }

        PasswordResetToken token = passwordResetTokenRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    PasswordResetToken created = new PasswordResetToken();
                    created.setUser(user);
                    return created;
                });

        String code = SecureTokenUtils.randomNumericCode(PASSWORD_RESET_CODE_LENGTH);
        token.setToken(hashPasswordResetCode(user, code));
        token.setExpiryDate(LocalDateTime.now().plus(passwordResetTokenExpirationMinutes, ChronoUnit.MINUTES));
        token.setFailedAttempts(0);
        passwordResetTokenRepository.save(token);

        try {
            emailService.sendPasswordResetEmail(user.getEmail(), code);
        } catch (RuntimeException ex) {
            throw new PasswordResetEmailDeliveryException();
        }
    }

    @Override
    @Transactional(noRollbackFor = InvalidPasswordResetCodeException.class)
    public void verifyPasswordResetCode(String email, String code) {
        findTokenByValidCode(email, code);
    }

    @Override
    @Transactional(noRollbackFor = InvalidPasswordResetCodeException.class)
    public void resetPassword(String email, String code, String newPassword) {
        PasswordResetToken token = findTokenByValidCode(email, code);

        User user = token.getUser();
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        user.closeSessions();
        userRepository.save(user);
        passwordResetTokenRepository.delete(token);
        emailService.sendPasswordChangedEmail(user.getEmail());
    }

    /**
     * Every failure throws the same exception, so that the response does not reveal whether the account exists.
     * The callers must not roll back on it, so that the failed attempt is kept, and the lock on the user prevents
     * parallel requests from exceeding the maximum number of attempts.
     */
    private PasswordResetToken findTokenByValidCode(String email, String code) {
        User user = userRepository.findWithLockByEmailIgnoreCase(EmailNormalizer.canonicalizeGoogleEmail(email))
                .orElseThrow(InvalidPasswordResetCodeException::new);
        PasswordResetToken token = passwordResetTokenRepository.findByUserId(user.getId())
                .filter(current -> current.getExpiryDate().isAfter(LocalDateTime.now()))
                .filter(current -> current.getFailedAttempts() < PASSWORD_RESET_MAX_FAILED_ATTEMPTS)
                .orElseThrow(InvalidPasswordResetCodeException::new);

        if (!matchesPasswordResetCode(token, user, code)) {
            token.setFailedAttempts(token.getFailedAttempts() + 1);
            passwordResetTokenRepository.save(token);
            throw new InvalidPasswordResetCodeException();
        }

        return token;
    }

    private boolean matchesPasswordResetCode(PasswordResetToken token, User user, String code) {
        return MessageDigest.isEqual(
                token.getToken().getBytes(StandardCharsets.UTF_8),
                hashPasswordResetCode(user, code).getBytes(StandardCharsets.UTF_8));
    }

    /** The prefix keeps these hashes apart from the JWT signatures, which use the same secret. */
    private String hashPasswordResetCode(User user, String code) {
        return SecureTokenUtils.hmacSha256(passwordResetCodeSecret, "password-reset:" + user.getId() + ":" + code);
    }

    private String normalizeCountryCode(String countryCode) {
        String normalized = StringUtils.trimToNull(countryCode);
        if (normalized == null) {
            return null;
        }
        return normalized.toUpperCase(Locale.ROOT);
    }
}
