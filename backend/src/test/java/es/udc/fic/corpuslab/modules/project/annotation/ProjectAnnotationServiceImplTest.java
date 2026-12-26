package es.udc.fic.corpuslab.modules.project.annotation;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import es.udc.fic.corpuslab.modules.auth.api.AuthApiService;
import es.udc.fic.corpuslab.modules.auth.api.dtos.UserInfo;
import es.udc.fic.corpuslab.modules.auth.entities.User;
import es.udc.fic.corpuslab.modules.auth.fixtures.UserTestBuilder;
import es.udc.fic.corpuslab.modules.notification.api.NotificationApiService;
import es.udc.fic.corpuslab.modules.project.annotation.dtos.ProjectAnnotationWorkspaceDto;
import es.udc.fic.corpuslab.modules.project.annotation.dtos.SaveProjectAnnotationStepRequestDto;
import es.udc.fic.corpuslab.modules.project.annotation.dtos.SaveProjectAnnotationStepResponseDto;
import es.udc.fic.corpuslab.modules.project.metrics.ProjectMetricsCacheService;
import es.udc.fic.corpuslab.modules.project.progress.ProjectProgressCalculator;
import es.udc.fic.corpuslab.modules.project.shared.repositories.UserAnnotationCountDto;
import es.udc.fic.corpuslab.modules.project.shared.entities.Annotation;
import es.udc.fic.corpuslab.modules.project.shared.entities.DatasetItem;
import es.udc.fic.corpuslab.modules.project.shared.entities.Label;
import es.udc.fic.corpuslab.modules.project.shared.entities.Project;
import es.udc.fic.corpuslab.modules.project.shared.entities.ProjectParticipant;
import es.udc.fic.corpuslab.modules.project.shared.enums.ProjectParticipantRole;
import es.udc.fic.corpuslab.modules.project.shared.enums.ProjectType;
import es.udc.fic.corpuslab.modules.project.fixtures.ProjectParticipantTestBuilder;
import es.udc.fic.corpuslab.modules.project.fixtures.ProjectTestBuilder;
import es.udc.fic.corpuslab.modules.project.shared.exceptions.InvalidProjectAnnotationException;
import es.udc.fic.corpuslab.modules.project.shared.references.ProjectEntityReferenceService;
import es.udc.fic.corpuslab.modules.project.shared.repositories.AnnotationRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.DatasetItemRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.ProjectParticipantRepository;

@ExtendWith(MockitoExtension.class)
class ProjectAnnotationServiceImplTest {

    @Mock private ProjectParticipantRepository projectParticipantRepository;
    @Mock private DatasetItemRepository datasetItemRepository;
    @Mock private AnnotationRepository annotationRepository;
    @Mock private AuthApiService authApiService;
    @Mock private NotificationApiService notificationService;
    @Mock private ProjectMetricsCacheService projectMetricsCacheService;
    @Mock private ProjectEntityReferenceService entityReferenceService;

    private ProjectAnnotationService projectAnnotationService;

    @BeforeEach
    void setUp() {
        ProjectProgressCalculator projectProgressCalculator = new ProjectProgressCalculator(
                projectParticipantRepository,
                datasetItemRepository,
                annotationRepository);
        projectAnnotationService = new ProjectAnnotationServiceImpl(
                projectParticipantRepository, datasetItemRepository,
                annotationRepository, authApiService, notificationService,
                projectMetricsCacheService, entityReferenceService,
                projectProgressCalculator,
                new AnnotationPayloadNormalizer(),
                new AnnotationStepResolver(),
                new AnnotationWarningPolicy());
    }

    @Test
    void getAnnotationWorkspace_ShouldReturnWorkspace_WhenUserIsParticipant() {
        User user = UserTestBuilder.validUser().build();
        setId(user, 1L);

        when(authApiService.findUserByEmail(any()))
                .thenReturn(new UserInfo(1L, user.getEmail(), user.getFirstName(), user.getLastName()));

        Project project = ProjectTestBuilder.validProject().withSetupCompleted(true).build();
        setProjectId(project, 100L);

        ProjectParticipant participant = ProjectParticipantTestBuilder.validParticipant()
                .withRole(ProjectParticipantRole.PARTICIPANT).withProject(project).withUser(user).build();

        when(projectParticipantRepository.findByProjectIdAndUserId(100L, 1L)).thenReturn(Optional.of(participant));
        when(projectParticipantRepository.findByProjectIdWithUserAndProject(100L)).thenReturn(List.of(participant));

        DatasetItem item = new DatasetItem();
        item.setItemIndex(0);
        item.setContent(Map.of("text", "Hello World"));
        setId(item, 50L);

        when(datasetItemRepository.findByProjectIdOrderByItemIndexAsc(100L)).thenReturn(List.of(item));

        Annotation annotation = new Annotation();
        annotation.setDatasetItem(item);
        annotation.setUser(user);
        annotation.setStepIndex(0);
        annotation.setPayload(Map.of("label", "positive"));

        when(annotationRepository.findByProjectIdAndUserIdWithDatasetItem(100L, 1L)).thenReturn(List.of(annotation));
        when(annotationRepository.countCompletedStepsByUser(100L))
                .thenReturn(List.of(new UserAnnotationCountDto(1L, 1L)));

        ProjectAnnotationWorkspaceDto workspace = projectAnnotationService.getAnnotationWorkspace(user.getEmail(), 100L, 0, 50);

        assertThat(workspace.totalSteps()).isEqualTo(1);
        assertThat(workspace.steps()).hasSize(1);
        assertThat(workspace.completionPercentage()).isEqualTo(100);
    }

    @Test
    void getParticipantAnnotationWorkspaceForCreator_ShouldThrowException_WhenRequesterIsNotCreator() {
        User requester = UserTestBuilder.validUser().build();
        setId(requester, 1L);

        when(authApiService.findUserByEmail(any()))
                .thenReturn(new UserInfo(1L, requester.getEmail(), requester.getFirstName(), requester.getLastName()));

        ProjectParticipant requesterParticipant = ProjectParticipantTestBuilder.validParticipant()
                .withRole(ProjectParticipantRole.PARTICIPANT).build();

        when(projectParticipantRepository.findByProjectIdAndUserId(100L, 1L)).thenReturn(Optional.of(requesterParticipant));

        assertThatThrownBy(() -> projectAnnotationService.getParticipantAnnotationWorkspaceForCreator(requester.getEmail(), 100L, 2L, 0, 50))
                .isInstanceOf(AccessDeniedException.class);
    }

    @Test
    void getParticipantAnnotationWorkspaceForCreator_ShouldRejectWhenProjectIsArchived() {
        User requester = UserTestBuilder.validUser().build();
        setId(requester, 1L);

        when(authApiService.findUserByEmail(any()))
                .thenReturn(new UserInfo(1L, requester.getEmail(), requester.getFirstName(), requester.getLastName()));

        Project project = ProjectTestBuilder.validProject()
                .withSetupCompleted(true)
                .build();
        project.setArchived(true);

        ProjectParticipant requesterParticipant = ProjectParticipantTestBuilder.validParticipant()
                .withRole(ProjectParticipantRole.CREATOR)
                .withProject(project)
                .withUser(requester)
                .build();

        when(projectParticipantRepository.findByProjectIdAndUserId(100L, 1L)).thenReturn(Optional.of(requesterParticipant));

        assertThatThrownBy(() -> projectAnnotationService.getParticipantAnnotationWorkspaceForCreator(
                requester.getEmail(),
                100L,
                2L,
                0,
                50))
                .isInstanceOf(InvalidProjectAnnotationException.class)
                .hasMessageContaining("archived");
    }

    @Test
    void getParticipantAnnotationWorkspaceForCreator_ShouldRejectWhenProjectSetupIsIncomplete() {
        User requester = UserTestBuilder.validUser().build();
        setId(requester, 1L);

        when(authApiService.findUserByEmail(any()))
                .thenReturn(new UserInfo(1L, requester.getEmail(), requester.getFirstName(), requester.getLastName()));

        Project project = ProjectTestBuilder.validProject()
                .withSetupCompleted(false)
                .build();

        ProjectParticipant requesterParticipant = ProjectParticipantTestBuilder.validParticipant()
                .withRole(ProjectParticipantRole.CREATOR)
                .withProject(project)
                .withUser(requester)
                .build();

        when(projectParticipantRepository.findByProjectIdAndUserId(100L, 1L)).thenReturn(Optional.of(requesterParticipant));

        assertThatThrownBy(() -> projectAnnotationService.getParticipantAnnotationWorkspaceForCreator(
                requester.getEmail(),
                100L,
                2L,
                0,
                50))
                .isInstanceOf(InvalidProjectAnnotationException.class)
                .hasMessageContaining("setup");
    }

    @Test
    void saveAnnotationStep_ShouldSaveAnnotation_AndReturnCompletionProgress() {
        User user = UserTestBuilder.validUser().build();
        setId(user, 1L);

        when(authApiService.findUserByEmail(any()))
                .thenReturn(new UserInfo(1L, user.getEmail(), user.getFirstName(), user.getLastName()));
        doAnswer(invocation -> {
            Annotation annotation = invocation.getArgument(0);
            annotation.setUser(user);
            return null;
        }).when(entityReferenceService).attachUser(any(Annotation.class), eq(1L));

        Project project = ProjectTestBuilder.validProject()
                .withProjectType(ProjectType.TEXT_CLASSIFICATION_SIMPLE)
                .withSetupCompleted(true)
                .build();
        addLabel(project, "test");
        setProjectId(project, 100L);

        ProjectParticipant participant = ProjectParticipantTestBuilder.validParticipant()
                .withRole(ProjectParticipantRole.PARTICIPANT).withProject(project).withUser(user).build();

        when(projectParticipantRepository.findByProjectIdAndUserId(100L, 1L)).thenReturn(Optional.of(participant));
        when(projectParticipantRepository.findByProjectIdWithUserAndProject(100L)).thenReturn(List.of(participant));

        DatasetItem item = new DatasetItem();
        item.setItemIndex(0);
        item.setContent(Map.of("text", "Hello World"));
        setId(item, 50L);
        Annotation expectedAnnotation = new Annotation();
        expectedAnnotation.setDatasetItem(item);
        expectedAnnotation.setUser(user);
        expectedAnnotation.setStepIndex(0);
        expectedAnnotation.setPayload(Map.of("label", "test"));
        
        when(datasetItemRepository.findByProjectIdOrderByItemIndexAsc(100L)).thenReturn(List.of(item));
        when(annotationRepository.countByDatasetItemProjectIdAndUserId(100L, 1L)).thenReturn(0L);
        when(annotationRepository.countCompletedStepsByUser(100L))
                .thenReturn(List.of(new UserAnnotationCountDto(1L, 1L)));
        when(annotationRepository.findByProjectIdAndUserIdWithDatasetItem(100L, 1L))
                .thenReturn(List.of(expectedAnnotation));

        SaveProjectAnnotationStepRequestDto request = new SaveProjectAnnotationStepRequestDto(50L, 0, Map.of("label", "test"));
        
        SaveProjectAnnotationStepResponseDto response = projectAnnotationService.saveAnnotationStep(user.getEmail(), 100L, request);

        assertThat(response.participantCompletionPercentage()).isEqualTo(100);
        assertThat(response.firstPendingStepIndex()).isEqualTo(1);
        verify(annotationRepository).save(any());
    }

    @Test
    void saveAnnotationStep_ShouldRejectAnnotation_WhenProjectIsArchived() {
        User user = UserTestBuilder.validUser().build();
        setId(user, 1L);

        when(authApiService.findUserByEmail(any()))
                .thenReturn(new UserInfo(1L, user.getEmail(), user.getFirstName(), user.getLastName()));

        Project project = ProjectTestBuilder.validProject()
                .withSetupCompleted(true)
                .build();
        project.setArchived(true);
        setProjectId(project, 100L);

        ProjectParticipant participant = ProjectParticipantTestBuilder.validParticipant()
                .withRole(ProjectParticipantRole.PARTICIPANT).withProject(project).withUser(user).build();
        when(projectParticipantRepository.findByProjectIdAndUserId(100L, 1L)).thenReturn(Optional.of(participant));

        SaveProjectAnnotationStepRequestDto request = new SaveProjectAnnotationStepRequestDto(
                50L,
                0,
                Map.of("label", "test"));

        assertThatThrownBy(() -> projectAnnotationService.saveAnnotationStep(user.getEmail(), 100L, request))
                .isInstanceOf(InvalidProjectAnnotationException.class)
                .hasMessageContaining("archived");
    }

    @Test
    void saveAnnotationStep_ShouldRejectAnnotation_WhenProjectSetupIsIncomplete() {
        User user = UserTestBuilder.validUser().build();
        setId(user, 1L);

        when(authApiService.findUserByEmail(any()))
                .thenReturn(new UserInfo(1L, user.getEmail(), user.getFirstName(), user.getLastName()));

        Project project = ProjectTestBuilder.validProject()
                .withSetupCompleted(false)
                .build();
        setProjectId(project, 100L);

        ProjectParticipant participant = ProjectParticipantTestBuilder.validParticipant()
                .withRole(ProjectParticipantRole.PARTICIPANT).withProject(project).withUser(user).build();
        when(projectParticipantRepository.findByProjectIdAndUserId(100L, 1L)).thenReturn(Optional.of(participant));

        SaveProjectAnnotationStepRequestDto request = new SaveProjectAnnotationStepRequestDto(
                50L,
                0,
                Map.of("label", "test"));

        assertThatThrownBy(() -> projectAnnotationService.saveAnnotationStep(user.getEmail(), 100L, request))
                .isInstanceOf(InvalidProjectAnnotationException.class)
                .hasMessageContaining("setup");
    }

    private void setId(Object entity, Long id) {
        try {
            java.lang.reflect.Field field = entity.getClass().getDeclaredField("id");
            field.setAccessible(true);
            field.set(entity, id);
        } catch (Exception e) {}
    }

    private void setProjectId(Project project, Long id) {
        try {
            java.lang.reflect.Field field = Project.class.getDeclaredField("id");
            field.setAccessible(true);
            field.set(project, id);
        } catch (Exception e) {}
    }

    private void addLabel(Project project, String name) {
        Label label = new Label();
        label.setProject(project);
        label.setName(name);
        project.getLabels().add(label);
    }
}
