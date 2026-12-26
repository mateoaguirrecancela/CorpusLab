package es.udc.fic.corpuslab.modules.project.shared.utils;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;

import es.udc.fic.corpuslab.modules.project.shared.exceptions.InvalidProjectDatasetException;

class ProjectAnnotationUtilsTest {

    @Test
    void normalizeNerAnnotationPayloadShouldTrimAndDeduplicateEntities() {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put(ProjectConstants.NER_ANNOTATION_KEY_ENTITIES, List.of(
                Map.of(
                        ProjectConstants.NER_ANNOTATION_KEY_LABEL, " PERSON ",
                        ProjectConstants.NER_ANNOTATION_KEY_TEXT, "John",
                        ProjectConstants.NER_ANNOTATION_KEY_START_OFFSET, "6",
                        ProjectConstants.NER_ANNOTATION_KEY_END_OFFSET, 10),
                Map.of(
                        ProjectConstants.NER_ANNOTATION_KEY_LABEL, "person",
                        ProjectConstants.NER_ANNOTATION_KEY_TEXT, "John",
                        ProjectConstants.NER_ANNOTATION_KEY_START_OFFSET, 6,
                        ProjectConstants.NER_ANNOTATION_KEY_END_OFFSET, 10)));
        payload.put(ProjectConstants.ANNOTATION_KEY_NOTES, "  reviewed  ");

        Map<String, Object> normalized = ProjectAnnotationUtils.normalizeNerAnnotationPayload(payload);
        @SuppressWarnings("unchecked")
        Map<String, Object> normalizedEntity = (Map<String, Object>) ((List<?>) normalized
                .get(ProjectConstants.NER_ANNOTATION_KEY_ENTITIES)).getFirst();

        assertThat(normalized).containsEntry(ProjectConstants.ANNOTATION_KEY_NOTES, "reviewed");
        assertThat((List<?>) normalized.get(ProjectConstants.NER_ANNOTATION_KEY_ENTITIES)).hasSize(1);
        assertThat(normalizedEntity)
                .containsEntry(ProjectConstants.NER_ANNOTATION_KEY_LABEL, "PERSON")
                .containsEntry(ProjectConstants.NER_ANNOTATION_KEY_TEXT, "John")
                .containsEntry(ProjectConstants.NER_ANNOTATION_KEY_START_OFFSET, 6)
                .containsEntry(ProjectConstants.NER_ANNOTATION_KEY_END_OFFSET, 10);
    }

    @Test
    void normalizeNerAnnotationPayloadShouldRejectLengthMismatches() {
        Map<String, Object> payload = Map.of(
                ProjectConstants.NER_ANNOTATION_KEY_ENTITIES, List.of(Map.of(
                        ProjectConstants.NER_ANNOTATION_KEY_LABEL, "ORG",
                        ProjectConstants.NER_ANNOTATION_KEY_TEXT, "OpenAI",
                        ProjectConstants.NER_ANNOTATION_KEY_START_OFFSET, 0,
                        ProjectConstants.NER_ANNOTATION_KEY_END_OFFSET, 3)));

        assertThatThrownBy(() -> ProjectAnnotationUtils.normalizeNerAnnotationPayload(payload))
                .isInstanceOf(InvalidProjectDatasetException.class)
                .hasMessageContaining("selected text length");
    }

    @Test
    void normalizeNerAnnotationPayloadShouldRejectNonMapPayload() {
        assertThatThrownBy(() -> ProjectAnnotationUtils.normalizeNerAnnotationPayload("not-a-map"))
                .isInstanceOf(InvalidProjectDatasetException.class)
                .hasMessageContaining("object with entities");
    }

    @Test
    void normalizeNerAnnotationPayloadShouldRejectMissingEntitiesKey() {
        Map<String, Object> payload = Map.of(ProjectConstants.ANNOTATION_KEY_NOTES, "no entities here");

        assertThatThrownBy(() -> ProjectAnnotationUtils.normalizeNerAnnotationPayload(payload))
                .isInstanceOf(InvalidProjectDatasetException.class)
                .hasMessageContaining("at least one entity");
    }

    @Test
    void normalizeNerAnnotationPayloadShouldRejectEmptyEntitiesList() {
        Map<String, Object> payload = Map.of(ProjectConstants.NER_ANNOTATION_KEY_ENTITIES, List.of());

        assertThatThrownBy(() -> ProjectAnnotationUtils.normalizeNerAnnotationPayload(payload))
                .isInstanceOf(InvalidProjectDatasetException.class)
                .hasMessageContaining("at least one entity");
    }

    @Test
    void normalizeNerAnnotationPayloadShouldRejectNonMapEntity() {
        Map<String, Object> payload = Map.of(ProjectConstants.NER_ANNOTATION_KEY_ENTITIES, List.of("not-a-map"));

        assertThatThrownBy(() -> ProjectAnnotationUtils.normalizeNerAnnotationPayload(payload))
                .isInstanceOf(InvalidProjectDatasetException.class)
                .hasMessageContaining("must be an object");
    }

    @Test
    void normalizeNerAnnotationPayloadShouldRejectMissingRequiredFields() {
        Map<String, Object> missingLabel = Map.of(
                ProjectConstants.NER_ANNOTATION_KEY_TEXT, "John",
                ProjectConstants.NER_ANNOTATION_KEY_START_OFFSET, 0,
                ProjectConstants.NER_ANNOTATION_KEY_END_OFFSET, 4);
        Map<String, Object> payloadMissingLabel = Map.of(
                ProjectConstants.NER_ANNOTATION_KEY_ENTITIES, List.of(missingLabel));

        assertThatThrownBy(() -> ProjectAnnotationUtils.normalizeNerAnnotationPayload(payloadMissingLabel))
                .isInstanceOf(InvalidProjectDatasetException.class)
                .hasMessageContaining("requires label");
    }

    @Test
    void normalizeNerAnnotationPayloadShouldRejectNegativeOffset() {
        Map<String, Object> entity = Map.of(
                ProjectConstants.NER_ANNOTATION_KEY_LABEL, "ORG",
                ProjectConstants.NER_ANNOTATION_KEY_TEXT, "AI",
                ProjectConstants.NER_ANNOTATION_KEY_START_OFFSET, -1,
                ProjectConstants.NER_ANNOTATION_KEY_END_OFFSET, 2);
        Map<String, Object> payload = Map.of(ProjectConstants.NER_ANNOTATION_KEY_ENTITIES, List.of(entity));

        assertThatThrownBy(() -> ProjectAnnotationUtils.normalizeNerAnnotationPayload(payload))
                .isInstanceOf(InvalidProjectDatasetException.class)
                .hasMessageContaining("offsets are invalid");
    }

    @Test
    void normalizeNerAnnotationPayloadShouldRejectEndOffsetNotAfterStartOffset() {
        Map<String, Object> entity = Map.of(
                ProjectConstants.NER_ANNOTATION_KEY_LABEL, "ORG",
                ProjectConstants.NER_ANNOTATION_KEY_TEXT, "AI",
                ProjectConstants.NER_ANNOTATION_KEY_START_OFFSET, 5,
                ProjectConstants.NER_ANNOTATION_KEY_END_OFFSET, 5);
        Map<String, Object> payload = Map.of(ProjectConstants.NER_ANNOTATION_KEY_ENTITIES, List.of(entity));

        assertThatThrownBy(() -> ProjectAnnotationUtils.normalizeNerAnnotationPayload(payload))
                .isInstanceOf(InvalidProjectDatasetException.class)
                .hasMessageContaining("offsets are invalid");
    }

    @Test
    void normalizeNerAnnotationPayloadShouldDeduplicateRepeatedEntities() {
        Map<String, Object> entity = Map.of(
                ProjectConstants.NER_ANNOTATION_KEY_LABEL, "ORG",
                ProjectConstants.NER_ANNOTATION_KEY_TEXT, "AI",
                ProjectConstants.NER_ANNOTATION_KEY_START_OFFSET, 0,
                ProjectConstants.NER_ANNOTATION_KEY_END_OFFSET, 2);
        Map<String, Object> payload = Map.of(
                ProjectConstants.NER_ANNOTATION_KEY_ENTITIES, List.of(entity, entity));

        Map<String, Object> normalized = ProjectAnnotationUtils.normalizeNerAnnotationPayload(payload);

        assertThat((List<?>) normalized.get(ProjectConstants.NER_ANNOTATION_KEY_ENTITIES)).hasSize(1);
    }

    @Test
    void parseOffsetValueShouldHandleNumbersStringsAndInvalidInput() {
        assertThat(ProjectAnnotationUtils.parseOffsetValue(5)).isEqualTo(5);
        assertThat(ProjectAnnotationUtils.parseOffsetValue(5.0)).isEqualTo(5);
        assertThat(ProjectAnnotationUtils.parseOffsetValue(5.5)).isNull();
        assertThat(ProjectAnnotationUtils.parseOffsetValue(Double.NaN)).isNull();
        assertThat(ProjectAnnotationUtils.parseOffsetValue(Double.POSITIVE_INFINITY)).isNull();
        assertThat(ProjectAnnotationUtils.parseOffsetValue(" 7 ")).isEqualTo(7);
        assertThat(ProjectAnnotationUtils.parseOffsetValue("  ")).isNull();
        assertThat(ProjectAnnotationUtils.parseOffsetValue("not-a-number")).isNull();
        assertThat(ProjectAnnotationUtils.parseOffsetValue(true)).isNull();
    }

    @Test
    void normalizeAnnotationAsMapShouldWrapNonMapPayloads() {
        Map<String, Object> mapResult = ProjectAnnotationUtils.normalizeAnnotationAsMap(Map.of("label", "A"));
        assertThat(mapResult).containsEntry("label", "A");

        Map<String, Object> wrapped = ProjectAnnotationUtils.normalizeAnnotationAsMap("free text");
        assertThat(wrapped).containsEntry(ProjectConstants.ANNOTATION_WRAPPED_VALUE_KEY, "free text");
    }

    @Test
    void hasAnnotationPayloadShouldCoverAllValueTypes() {
        assertThat(ProjectAnnotationUtils.hasAnnotationPayload(null)).isFalse();
        assertThat(ProjectAnnotationUtils.hasAnnotationPayload("   ")).isFalse();
        assertThat(ProjectAnnotationUtils.hasAnnotationPayload("done")).isTrue();
        assertThat(ProjectAnnotationUtils.hasAnnotationPayload(Map.of())).isFalse();
        assertThat(ProjectAnnotationUtils.hasAnnotationPayload(Map.of("label", "A"))).isTrue();
        assertThat(ProjectAnnotationUtils.hasAnnotationPayload(List.of())).isFalse();
        assertThat(ProjectAnnotationUtils.hasAnnotationPayload(List.of("A"))).isTrue();
        assertThat(ProjectAnnotationUtils.hasAnnotationPayload(Boolean.TRUE)).isTrue();
    }
}
