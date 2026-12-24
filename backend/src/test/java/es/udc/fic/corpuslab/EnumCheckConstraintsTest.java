package es.udc.fic.corpuslab;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.params.provider.Arguments.arguments;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Stream;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;

import jakarta.persistence.EntityManager;

import es.udc.fic.corpuslab.modules.auth.enums.GenderType;
import es.udc.fic.corpuslab.modules.notification.enums.NotificationType;
import es.udc.fic.corpuslab.modules.project.shared.enums.ProjectParticipantIaaGroup;
import es.udc.fic.corpuslab.modules.project.shared.enums.ProjectParticipantRole;
import es.udc.fic.corpuslab.modules.project.shared.enums.ProjectType;
import es.udc.fic.corpuslab.modules.researchgroup.enums.ResearchGroupInvitationStatus;
import es.udc.fic.corpuslab.modules.researchgroup.enums.ResearchGroupMemberRole;

/**
 * Hibernate does not validate CHECK constraints, so a new enum value without its
 * migration would only fail when saving it.
 */
@DataJpaTest
@ActiveProfiles("test")
class EnumCheckConstraintsTest {

    @Autowired
    private EntityManager entityManager;

    @ParameterizedTest(name = "{0}.{1}")
    @MethodSource("enumColumns")
    void checkConstraintShouldAllowExactlyTheEnumValues(String table, String column,
            Class<? extends Enum<?>> enumType) {
        String[] enumValues = Arrays.stream(enumType.getEnumConstants()).map(Enum::name).toArray(String[]::new);

        assertThat(findAllowedValues(table, column)).containsExactlyInAnyOrder(enumValues);
    }

    private static Stream<Arguments> enumColumns() {
        return Stream.of(
                arguments("users", "gender", GenderType.class),
                arguments("notifications", "type", NotificationType.class),
                arguments("projects", "project_type", ProjectType.class),
                arguments("project_participants", "role", ProjectParticipantRole.class),
                arguments("project_participants", "iaa_group", ProjectParticipantIaaGroup.class),
                arguments("research_group_invitations", "role", ResearchGroupMemberRole.class),
                arguments("research_group_invitations", "status", ResearchGroupInvitationStatus.class),
                arguments("research_group_members", "role", ResearchGroupMemberRole.class));
    }

    private List<String> findAllowedValues(String table, String column) {
        return entityManager.createNativeQuery("""
                SELECT (regexp_matches(pg_get_constraintdef(c.oid), '''([^'']+)''', 'g'))[1]
                FROM pg_constraint c
                JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = ANY (c.conkey)
                WHERE c.contype = 'c'
                  AND c.conrelid = CAST(:table AS regclass)
                  AND a.attname = :column
                """, String.class)
                .setParameter("table", table)
                .setParameter("column", column)
                .getResultList();
    }
}
