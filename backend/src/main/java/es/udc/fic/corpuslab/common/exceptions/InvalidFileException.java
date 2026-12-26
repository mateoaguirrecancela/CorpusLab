package es.udc.fic.corpuslab.common.exceptions;

import org.springframework.http.HttpStatus;

public class InvalidFileException extends RuntimeException implements TranslatableApiException {

    public InvalidFileException(String message) {
        super(message);
    }

    @Override
    public String getMessageKey() {
        return "common.error.file.invalid";
    }

    @Override
    public Object[] getMessageArgs() {
        return new Object[] { getMessage() };
    }

    @Override
    public HttpStatus getHttpStatus() {
        return HttpStatus.BAD_REQUEST;
    }
}
