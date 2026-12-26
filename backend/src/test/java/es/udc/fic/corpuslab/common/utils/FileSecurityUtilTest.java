package es.udc.fic.corpuslab.common.utils;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.nio.charset.StandardCharsets;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import es.udc.fic.corpuslab.common.exceptions.InvalidFileException;

class FileSecurityUtilTest {

    @Test
    void validateFileShouldRejectEmptyFiles() {
        assertInvalidFile(new MockMultipartFile("files", "empty.txt", "text/plain", new byte[0]),
                "File is empty or null");
    }

    @Test
    void validateFileShouldRejectPathTraversal() {
        assertInvalidFile(textFile("../../etc/passwd.txt"), "Invalid filename: potential path traversal");
    }

    @Test
    void validateFileShouldRejectFilesWithoutExtension() {
        assertInvalidFile(textFile("notes"), "File must have an extension");
    }

    @Test
    void validateFileShouldRejectUnsupportedExtensions() {
        assertInvalidFile(textFile("malware.exe"), "Unsupported file type: exe");
    }

    private MockMultipartFile textFile(String filename) {
        return new MockMultipartFile("files", filename, "text/plain", "content".getBytes(StandardCharsets.UTF_8));
    }

    private void assertInvalidFile(MockMultipartFile file, String expectedMessage) {
        assertThatThrownBy(() -> FileSecurityUtil.validateFile(file))
                .isInstanceOf(InvalidFileException.class)
                .hasMessage(expectedMessage);
    }

    @Test
    void sanitizeCsvShouldPreserveCsvStructureAndNeutralizeFormulaCells() {
        String csv = "name,formula\n\"Multi\nLine\",\"=SUM(A1:A2)\"\nNormal,\"safe, value\"";

        String sanitizedCsv = new String(
                FileSecurityUtil.sanitizeCsv(csv.getBytes(StandardCharsets.UTF_8)),
                StandardCharsets.UTF_8);

        List<List<String>> sanitizedRecords = CsvUtils.parseRecords(sanitizedCsv);

        assertThat(sanitizedRecords).hasSize(3);
        assertThat(sanitizedRecords.get(1)).containsExactly("Multi\nLine", "'=SUM(A1:A2)");
        assertThat(sanitizedRecords.get(2)).containsExactly("Normal", "safe, value");
    }
}
