package es.udc.fic.corpuslab.modules.auth.fixtures;

import es.udc.fic.corpuslab.modules.auth.dtos.ResetPasswordRequestDto;

public class ResetPasswordRequestTestBuilder {

    private String email = "new.user@example.com";
    private String code = "123456";
    private String newPassword = "new-strong-password";

    public static ResetPasswordRequestTestBuilder validRequest() {
        return new ResetPasswordRequestTestBuilder();
    }

    public ResetPasswordRequestTestBuilder withEmail(String email) {
        this.email = email;
        return this;
    }

    public ResetPasswordRequestTestBuilder withCode(String code) {
        this.code = code;
        return this;
    }

    public ResetPasswordRequestTestBuilder withNewPassword(String newPassword) {
        this.newPassword = newPassword;
        return this;
    }

    public ResetPasswordRequestDto build() {
        return new ResetPasswordRequestDto(email, code, newPassword);
    }
}
