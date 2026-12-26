package es.udc.fic.corpuslab.modules.project.progress;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;

import org.junit.jupiter.api.Test;

import es.udc.fic.corpuslab.modules.auth.entities.User;
import es.udc.fic.corpuslab.modules.auth.fixtures.UserTestBuilder;
import es.udc.fic.corpuslab.modules.project.shared.entities.DatasetItem;
import es.udc.fic.corpuslab.modules.project.shared.entities.ProjectParticipant;
import es.udc.fic.corpuslab.modules.project.shared.repositories.AnnotationRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.DatasetItemRepository;
import es.udc.fic.corpuslab.modules.project.fixtures.ProjectParticipantTestBuilder;

class ProjectProgressCalculatorTest {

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
        assertThat(countPendingSteps(2, 1L)).isEqualTo(1L);
    }

    @Test
    void countPendingStepsShouldNeverBeNegative() {
        assertThat(countPendingSteps(1, 5L)).isZero();
    }

    private long countPendingSteps(int datasetItems, long completedSteps) {
        DatasetItemRepository datasetItemRepository = mock(DatasetItemRepository.class);
        AnnotationRepository annotationRepository = mock(AnnotationRepository.class);
        List<DatasetItem> items = IntStream.range(0, datasetItems).mapToObj(this::textDatasetItem).toList();
        when(datasetItemRepository.findByProjectIdOrderByItemIndexAsc(100L)).thenReturn(items);
        when(annotationRepository.countByDatasetItemProjectIdAndUserId(100L, 7L)).thenReturn(completedSteps);

        return new ProjectProgressCalculator(null, datasetItemRepository, annotationRepository)
                .countPendingSteps(100L, 7L);
    }

    private DatasetItem textDatasetItem(int index) {
        DatasetItem item = new DatasetItem();
        item.setItemIndex(index);
        item.setContent(Map.of("text", "Sample " + index));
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
