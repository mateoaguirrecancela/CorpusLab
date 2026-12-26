package es.udc.fic.corpuslab.modules.auth.exceptions;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;

import es.udc.fic.corpuslab.common.exceptions.TranslatableApiException;

public class AuthRateLimitExceededException extends RuntimeException implements TranslatableApiException {

    private final long retryAfterSeconds;

    public AuthRateLimitExceededException(long retryAfterSeconds) {
        super("Too many authentication requests");
        this.retryAfterSeconds = retryAfterSeconds;
    }

    @Override
    public String getMessageKey() {
        return "auth.error.rate.limit.exceeded";
    }

    @Override
    public Object[] getMessageArgs() {
        return new Object[0];
    }

    @Override
    public HttpStatus getHttpStatus() {
        return HttpStatus.TOO_MANY_REQUESTS;
    }

    @Override
    public HttpHeaders getHeaders() {
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.RETRY_AFTER, String.valueOf(retryAfterSeconds));
        return headers;
    }
}
