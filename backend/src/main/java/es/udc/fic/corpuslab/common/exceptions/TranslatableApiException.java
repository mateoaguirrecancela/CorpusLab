package es.udc.fic.corpuslab.common.exceptions;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;

public interface TranslatableApiException {

    String getMessageKey();

    Object[] getMessageArgs();

    HttpStatus getHttpStatus();

    /**
     * Extra headers for the error response. None by default.
     */
    default HttpHeaders getHeaders() {
        return HttpHeaders.EMPTY;
    }
}
