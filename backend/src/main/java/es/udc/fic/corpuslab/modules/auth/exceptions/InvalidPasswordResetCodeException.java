package es.udc.fic.corpuslab.modules.auth.exceptions;

import org.springframework.http.HttpStatus;

import es.udc.fic.corpuslab.common.exceptions.TranslatableApiException;

public class InvalidPasswordResetCodeException extends RuntimeException implements TranslatableApiException {
    public InvalidPasswordResetCodeException() {
        super("Password reset code is not valid or has expired");
    }

    @Override
    public String getMessageKey() {
        return "auth.error.reset.code.invalid";
    }

    @Override
    public Object[] getMessageArgs() {
        return null;
    }

    @Override
    public HttpStatus getHttpStatus() {
        return HttpStatus.BAD_REQUEST;
    }
}
