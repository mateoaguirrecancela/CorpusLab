package es.udc.fic.corpuslab.modules.project.api.impl;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import es.udc.fic.corpuslab.modules.project.api.dtos.DailyAnnotationCountInfo;
import es.udc.fic.corpuslab.modules.project.api.dtos.UserProjectInfo;
import es.udc.fic.corpuslab.modules.project.fixtures.ProjectParticipantTestBuilder;
import es.udc.fic.corpuslab.modules.project.fixtures.ProjectTestBuilder;
import es.udc.fic.corpuslab.modules.project.metrics.ProjectMetricsCacheService;
import es.udc.fic.corpuslab.modules.project.progress.ProjectProgressCalculator;
import es.udc.fic.corpuslab.modules.project.shared.entities.Project;
import es.udc.fic.corpuslab.modules.project.shared.entities.ProjectParticipant;
import es.udc.fic.corpuslab.modules.project.shared.enums.ProjectParticipantRole;
import es.udc.fic.corpuslab.modules.project.shared.repositories.AnnotationRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.AnnotationRepository.AnnotationTrendRow;
import es.udc.fic.corpuslab.modules.project.shared.repositories.ProjectParticipantRepository;
import es.udc.fic.corpuslab.modules.researchgroup.entities.ResearchGroup;
import es.udc.fic.corpuslab.modules.researchgroup.fixtures.ResearchGroupTestBuilder;

@ExtendWith(MockitoExtension.class)
class ProjectApiServiceImplTest {

    private static final Instant CREATED_AT = Instant.parse("2026-04-01T00:00:00Z");
    private static final Instant UPDATED_AT = Instant.parse("2026-05-03T10:15:30Z");
    private static final Instant LAST_ACTIVITY_AT = Instant.parse("2026-05-04T10:15:30Z");

    @Mock private ProjectParticipantRepository projectParticipantRepository;
    @Mock private AnnotationRepository annotationRepository;
    @Mock private ProjectMetricsCacheService projectMetricsCacheService;
    @Mock private ProjectProgressCalculator projectProgressCalculator;

    private ProjectApiServiceImpl projectApiService;

    @BeforeEach
    void setUp() {
        projectApiService = new ProjectApiServiceImpl(
                projectParticipantRepository,
                annotationRepository,
                projectMetricsCacheService,
                projectProgressCalculator);
    }

    @Test
    void findActiveProjectsByUserIdShouldMapProjectRoleAndResearchGroup() {
        when(projectParticipantRepository.findActiveByUserIdWithProjectAndResearchGroup(7L))
                .thenReturn(List.of(participant(LAST_ACTIVITY_AT, UPDATED_AT)));

        assertThat(projectApiService.findActiveProjectsByUserId(7L)).containsExactly(new UserProjectInfo(
                100L, "Project A", "Test Description", "CREATOR", 11L, "Group One", LAST_ACTIVITY_AT));
    }

    @Test
    void findActiveProjectsByUserIdShouldFallBackToUpdateAndCreationDates() {
        when(projectParticipantRepository.findActiveByUserIdWithProjectAndResearchGroup(7L))
                .thenReturn(List.of(participant(null, UPDATED_AT), participant(null, null)));

        assertThat(projectApiService.findActiveProjectsByUserId(7L))
                .extracting(UserProjectInfo::lastActivityAt)
                .containsExactly(UPDATED_AT, CREATED_AT);
    }

    @Test
    void progressQueriesShouldUseTheCacheAndTheCalculator() {
        when(projectMetricsCacheService.getProjectCompletionPercentage(100L)).thenReturn(60);
        when(projectProgressCalculator.countPendingSteps(100L, 7L)).thenReturn(3L);

        assertThat(projectApiService.getProjectCompletionPercentage(100L)).isEqualTo(60);
        assertThat(projectApiService.countPendingAnnotations(100L, 7L)).isEqualTo(3L);
    }

    @Test
    void annotationCountersShouldDelegateToRepository() {
        when(annotationRepository.countByUserIdAndUpdatedAtGreaterThanEqualAndUpdatedAtLessThan(
                7L, CREATED_AT, UPDATED_AT)).thenReturn(5L);
        when(annotationRepository.countActiveWarningsByUserId(7L)).thenReturn(2L);
        when(annotationRepository.countActiveWarningsByUserIdAndWarningMarkedAtGreaterThanEqual(7L, CREATED_AT))
                .thenReturn(1L);

        assertThat(projectApiService.countAnnotationsUpdatedBetween(7L, CREATED_AT, UPDATED_AT)).isEqualTo(5L);
        assertThat(projectApiService.countActiveWarnings(7L)).isEqualTo(2L);
        assertThat(projectApiService.countActiveWarningsMarkedSince(7L, CREATED_AT)).isEqualTo(1L);
    }

    @Test
    void findDailyAnnotationCountsShouldMapRows() {
        LocalDate date = LocalDate.of(2026, 5, 3);
        AnnotationTrendRow row = mock(AnnotationTrendRow.class);
        when(row.getResearchGroupId()).thenReturn(11L);
        when(row.getResearchGroupName()).thenReturn("Group One");
        when(row.getIsoDate()).thenReturn(date);
        when(row.getAnnotationCount()).thenReturn(4L);
        when(annotationRepository.findDailyAnnotationTrendsByUserId(7L, CREATED_AT, UPDATED_AT))
                .thenReturn(List.of(row));

        assertThat(projectApiService.findDailyAnnotationCounts(7L, CREATED_AT, UPDATED_AT))
                .containsExactly(new DailyAnnotationCountInfo(11L, "Group One", date, 4L));
    }

    private ProjectParticipant participant(Instant lastActivityAt, Instant updatedAt) {
        ResearchGroup group = ResearchGroupTestBuilder.validGroup().withName("Group One").build();
        ReflectionTestUtils.setField(group, "id", 11L);

        Project project = ProjectTestBuilder.validProject().withName("Project A").withResearchGroup(group).build();
        ReflectionTestUtils.setField(project, "id", 100L);
        ReflectionTestUtils.setField(project, "createdAt", CREATED_AT);
        ReflectionTestUtils.setField(project, "updatedAt", updatedAt);
        ReflectionTestUtils.setField(project, "lastActivityAt", lastActivityAt);

        return ProjectParticipantTestBuilder.validParticipant()
                .withProject(project)
                .withRole(ProjectParticipantRole.CREATOR)
                .build();
    }
}
