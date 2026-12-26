package es.udc.fic.corpuslab.modules.project.api.impl;

import java.time.Instant;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import es.udc.fic.corpuslab.modules.project.api.ProjectApiService;
import es.udc.fic.corpuslab.modules.project.api.dtos.DailyAnnotationCountInfo;
import es.udc.fic.corpuslab.modules.project.api.dtos.UserProjectInfo;
import es.udc.fic.corpuslab.modules.project.metrics.ProjectMetricsCacheService;
import es.udc.fic.corpuslab.modules.project.progress.ProjectProgressCalculator;
import es.udc.fic.corpuslab.modules.project.shared.entities.Project;
import es.udc.fic.corpuslab.modules.project.shared.entities.ProjectParticipant;
import es.udc.fic.corpuslab.modules.project.shared.repositories.AnnotationRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.ProjectParticipantRepository;

@Service
@Transactional(readOnly = true)
public class ProjectApiServiceImpl implements ProjectApiService {

    private final ProjectParticipantRepository projectParticipantRepository;
    private final AnnotationRepository annotationRepository;
    private final ProjectMetricsCacheService projectMetricsCacheService;
    private final ProjectProgressCalculator projectProgressCalculator;

    public ProjectApiServiceImpl(
            ProjectParticipantRepository projectParticipantRepository,
            AnnotationRepository annotationRepository,
            ProjectMetricsCacheService projectMetricsCacheService,
            ProjectProgressCalculator projectProgressCalculator) {
        this.projectParticipantRepository = projectParticipantRepository;
        this.annotationRepository = annotationRepository;
        this.projectMetricsCacheService = projectMetricsCacheService;
        this.projectProgressCalculator = projectProgressCalculator;
    }

    @Override
    public List<UserProjectInfo> findActiveProjectsByUserId(Long userId) {
        return projectParticipantRepository.findActiveByUserIdWithProjectAndResearchGroup(userId).stream()
                .map(this::toUserProjectInfo)
                .toList();
    }

    @Override
    public int getProjectCompletionPercentage(Long projectId) {
        return projectMetricsCacheService.getProjectCompletionPercentage(projectId);
    }

    @Override
    public long countPendingAnnotations(Long projectId, Long userId) {
        return projectProgressCalculator.countPendingSteps(projectId, userId);
    }

    @Override
    public long countAnnotationsUpdatedBetween(Long userId, Instant startInclusive, Instant endExclusive) {
        return annotationRepository.countByUserIdAndUpdatedAtGreaterThanEqualAndUpdatedAtLessThan(
                userId,
                startInclusive,
                endExclusive);
    }

    @Override
    public long countActiveWarnings(Long userId) {
        return annotationRepository.countActiveWarningsByUserId(userId);
    }

    @Override
    public long countActiveWarningsMarkedSince(Long userId, Instant startInclusive) {
        return annotationRepository.countActiveWarningsByUserIdAndWarningMarkedAtGreaterThanEqual(
                userId,
                startInclusive);
    }

    @Override
    public List<DailyAnnotationCountInfo> findDailyAnnotationCounts(
            Long userId,
            Instant startInclusive,
            Instant endExclusive) {
        return annotationRepository.findDailyAnnotationTrendsByUserId(userId, startInclusive, endExclusive).stream()
                .map(row -> new DailyAnnotationCountInfo(
                        row.getResearchGroupId(),
                        row.getResearchGroupName(),
                        row.getIsoDate(),
                        row.getAnnotationCount()))
                .toList();
    }

    private UserProjectInfo toUserProjectInfo(ProjectParticipant participant) {
        Project project = participant.getProject();

        return new UserProjectInfo(
                project.getId(),
                project.getName(),
                project.getDescription(),
                participant.getRole().name(),
                project.getResearchGroup().getId(),
                project.getResearchGroup().getName(),
                resolveLastActivityAt(project));
    }

    private Instant resolveLastActivityAt(Project project) {
        if (project.getLastActivityAt() != null) {
            return project.getLastActivityAt();
        }

        if (project.getUpdatedAt() != null) {
            return project.getUpdatedAt();
        }

        return project.getCreatedAt();
    }
}
