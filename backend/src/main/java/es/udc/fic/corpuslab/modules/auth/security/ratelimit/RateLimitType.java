package es.udc.fic.corpuslab.modules.auth.security.ratelimit;

/**
 * Representa los diferentes tipos o perfiles de rate-limiting soportados por el aspecto AOP.
 */
public enum RateLimitType {
    LOGIN,
    FORGOT_PASSWORD,
    VERIFY_RESET_CODE,
    RESET_PASSWORD
}
