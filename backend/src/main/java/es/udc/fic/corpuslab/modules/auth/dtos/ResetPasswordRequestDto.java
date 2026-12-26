package es.udc.fic.corpuslab.modules.auth.dtos;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import es.udc.fic.corpuslab.common.validation.MaxBytes;

public record ResetPasswordRequestDto(
        @NotBlank @Email @Size(max = 255) String email,
        @NotBlank @Pattern(regexp = "[0-9]{6}") String code,
        @NotBlank @Size(min = 8) @MaxBytes(72) String newPassword
) {
}
