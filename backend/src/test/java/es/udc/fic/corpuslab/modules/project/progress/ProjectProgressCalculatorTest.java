package es.udc.fic.corpuslab.modules.project.progress;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Base64;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;

import es.udc.fic.corpuslab.modules.auth.entities.User;
import es.udc.fic.corpuslab.modules.auth.fixtures.UserTestBuilder;
import es.udc.fic.corpuslab.modules.project.shared.entities.DatasetItem;
import es.udc.fic.corpuslab.modules.project.shared.entities.ProjectParticipant;
import es.udc.fic.corpuslab.modules.project.shared.repositories.AnnotationRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.DatasetItemRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.DatasetItemSummaryProjection;
import es.udc.fic.corpuslab.modules.project.shared.repositories.ProjectParticipantRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.UserAnnotationCountDto;
import es.udc.fic.corpuslab.modules.project.shared.utils.ProjectConstants;
import es.udc.fic.corpuslab.modules.project.fixtures.ProjectParticipantTestBuilder;

class ProjectProgressCalculatorTest {

    private final ProjectParticipantRepository projectParticipantRepository = mock(ProjectParticipantRepository.class);
    private final DatasetItemRepository datasetItemRepository = mock(DatasetItemRepository.class);
    private final AnnotationRepository annotationRepository = mock(AnnotationRepository.class);

    @Test
    void buildProjectProgressSnapshotShouldClampCountsAndCalculateProjectCompletion() {
        User first = userWithId(1L, "first@example.com");
        User second = userWithId(2L, "second@example.com");
        ProjectProgressCalculator calculator = new ProjectProgressCalculator(null, null, null);

        ProjectProgressSnapshot snapshot = calculator.buildProjectProgressSnapshot(
                List.of(participant(first), participant(second)),
                4L,
                Map.of(
                        1L, 5L,
                        2L, 2L));

        assertThat(snapshot.totalSteps()).isEqualTo(4L);
        assertThat(snapshot.completedStepsForUser(1L)).isEqualTo(4L);
        assertThat(snapshot.completedStepsForUser(2L)).isEqualTo(2L);
        assertThat(snapshot.completionPercentageForUser(1L)).isEqualTo(100);
        assertThat(snapshot.completionPercentageForUser(2L)).isEqualTo(50);
        assertThat(snapshot.projectCompletionPercentage()).isEqualTo(75);
    }

    @Test
    void buildProjectProgressSnapshotShouldSkipParticipantsWithoutUserOrUserId() {
        User validUser = userWithId(1L, "valid@example.com");
        User userWithoutId = UserTestBuilder.validUser().withEmail("no-id@example.com").build();
        ProjectProgressCalculator calculator = new ProjectProgressCalculator(null, null, null);

        ProjectProgressSnapshot snapshot = calculator.buildProjectProgressSnapshot(
                List.of(participant(validUser), participant(userWithoutId)),
                2L,
                Map.of(1L, 1L));

        assertThat(snapshot.completedStepsByUser()).containsOnlyKeys(1L);
    }

    @Test
    void countPendingStepsShouldSubtractTheStepsCompletedByTheUser() {
        List<DatasetItemSummaryProjection> summaries = List.of(summary(3L), summary(1L));
        when(datasetItemRepository.findSummariesByProjectId(100L)).thenReturn(summaries);
        when(annotationRepository.countByDatasetItemProjectIdAndUserId(100L, 7L)).thenReturn(1L);

        assertThat(calculator().countPendingSteps(100L, 7L)).isEqualTo(3L);
        verifyNoFileIsLoaded();
    }

    @Test
    void countPendingStepsShouldNeverBeNegative() {
        List<DatasetItemSummaryProjection> summaries = List.of(summary(1L));
        when(datasetItemRepository.findSummariesByProjectId(100L)).thenReturn(summaries);
        when(annotationRepository.countByDatasetItemProjectIdAndUserId(100L, 7L)).thenReturn(5L);

        assertThat(calculator().countPendingSteps(100L, 7L)).isZero();
    }

    @Test
    void countPendingStepsShouldLoadOnlyTheItemsWithoutStoredStepCount() {
        DatasetItemSummaryProjection oldItem = summary(null);
        when(oldItem.getId()).thenReturn(9L);
        List<DatasetItemSummaryProjection> summaries = List.of(summary(2L), oldItem);
        when(datasetItemRepository.findSummariesByProjectId(100L)).thenReturn(summaries);
        when(datasetItemRepository.findAllById(List.of(9L))).thenReturn(List.of(csvDatasetItem("text\na\nb\nc")));

        assertThat(calculator().countPendingSteps(100L, 7L)).isEqualTo(5L);
    }

    @Test
    void calculateProjectCompletionPercentageShouldUseTheStepsOfEveryParticipant() {
        List<ProjectParticipant> participants = List.of(
                participant(userWithId(1L, "first@example.com")),
                participant(userWithId(2L, "second@example.com")));
        when(projectParticipantRepository.findByProjectIdWithUserAndProject(100L)).thenReturn(participants);
        List<DatasetItemSummaryProjection> summaries = List.of(summary(2L), summary(1L));
        when(datasetItemRepository.findSummariesByProjectId(100L)).thenReturn(summaries);
        when(annotationRepository.countCompletedStepsByUser(100L)).thenReturn(List.of(
                new UserAnnotationCountDto(1L, 2L),
                new UserAnnotationCountDto(2L, 1L)));

        assertThat(calculator().calculateProjectCompletionPercentage(100L)).isEqualTo(50);
        verifyNoFileIsLoaded();
    }

    @Test
    void calculateProjectCompletionPercentageShouldBeZeroWhenThereAreNoSteps() {
        List<ProjectParticipant> participants = List.of(participant(userWithId(1L, "only@example.com")));
        when(projectParticipantRepository.findByProjectIdWithUserAndProject(100L)).thenReturn(participants);
        List<DatasetItemSummaryProjection> summaries = List.of(summary(0L));
        when(datasetItemRepository.findSummariesByProjectId(100L)).thenReturn(summaries);

        assertThat(calculator().calculateProjectCompletionPercentage(100L)).isZero();
    }

    private ProjectProgressCalculator calculator() {
        return new ProjectProgressCalculator(projectParticipantRepository, datasetItemRepository, annotationRepository);
    }

    /** Each item stores its whole file, also when it is reached through its annotations. */
    private void verifyNoFileIsLoaded() {
        verify(datasetItemRepository, never()).findByProjectIdOrderByItemIndexAsc(any());
        verify(datasetItemRepository, never()).findAllById(any());
        verify(annotationRepository, never()).findByProjectIdWithDatasetItemAndUser(any());
    }

    private DatasetItemSummaryProjection summary(Long stepCount) {
        DatasetItemSummaryProjection summary = mock(DatasetItemSummaryProjection.class);
        when(summary.getStepCount()).thenReturn(stepCount);
        return summary;
    }

    private DatasetItem csvDatasetItem(String csv) {
        DatasetItem item = new DatasetItem();
        item.setItemIndex(0);
        item.setContent(Map.of(
                ProjectConstants.CONTENT_KEY_FILE_NAME, "rows.csv",
                ProjectConstants.CONTENT_KEY_MIME_TYPE, "text/csv",
                ProjectConstants.CONTENT_KEY_BASE64, Base64.getEncoder().encodeToString(csv.getBytes())));
        return item;
    }

    private ProjectParticipant participant(User user) {
        return ProjectParticipantTestBuilder.validParticipant().withUser(user).build();
    }

    private User userWithId(Long id, String email) {
        User user = UserTestBuilder.validUser().withEmail(email).build();
        try {
            java.lang.reflect.Field field = User.class.getDeclaredField("id");
            field.setAccessible(true);
            field.set(user, id);
            return user;
        } catch (ReflectiveOperationException ex) {
            throw new IllegalStateException(ex);
        }
    }
}
