package es.udc.fic.corpuslab.modules.project.progress;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import es.udc.fic.corpuslab.modules.project.shared.repositories.DatasetItemSummaryProjection;
import es.udc.fic.corpuslab.modules.project.shared.repositories.UserAnnotationCountDto;
import es.udc.fic.corpuslab.modules.project.shared.entities.DatasetItem;
import es.udc.fic.corpuslab.modules.project.shared.entities.ProjectParticipant;
import es.udc.fic.corpuslab.modules.project.shared.repositories.AnnotationRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.DatasetItemRepository;
import es.udc.fic.corpuslab.modules.project.shared.repositories.ProjectParticipantRepository;
import es.udc.fic.corpuslab.modules.project.shared.utils.ProjectAnnotationUtils;
import es.udc.fic.corpuslab.modules.project.shared.utils.ProjectDatasetUtils;

@Service
public class ProjectProgressCalculator {

    private final ProjectParticipantRepository projectParticipantRepository;
    private final DatasetItemRepository datasetItemRepository;
    private final AnnotationRepository annotationRepository;

    public ProjectProgressCalculator(
            ProjectParticipantRepository projectParticipantRepository,
            DatasetItemRepository datasetItemRepository,
            AnnotationRepository annotationRepository) {
        this.projectParticipantRepository = projectParticipantRepository;
        this.datasetItemRepository = datasetItemRepository;
        this.annotationRepository = annotationRepository;
    }

    @Transactional(readOnly = true)
    public int calculateProjectCompletionPercentage(Long projectId) {
        return buildProjectProgressSnapshot(
                projectId,
                projectParticipantRepository.findByProjectIdWithUserAndProject(projectId),
                datasetItemRepository.findSummariesByProjectId(projectId))
                .projectCompletionPercentage();
    }

    @Transactional(readOnly = true)
    public long countPendingSteps(Long projectId, Long userId) {
        long totalSteps = resolveTotalStepsFromSummaries(datasetItemRepository.findSummariesByProjectId(projectId));
        long completedSteps = annotationRepository.countByDatasetItemProjectIdAndUserId(projectId, userId);
        return Math.max(0L, totalSteps - completedSteps);
    }

    @Transactional(readOnly = true)
    public ProjectProgressSnapshot buildProjectProgressSnapshot(
            Long projectId,
            List<ProjectParticipant> participants,
            List<DatasetItemSummaryProjection> datasetItemSummaries) {
        return buildProjectProgressSnapshot(
                participants,
                resolveTotalStepsFromSummaries(datasetItemSummaries),
                buildCompletedStepCountMap(projectId));
    }

    @Transactional(readOnly = true)
    public ProjectProgressSnapshot buildProjectProgressSnapshotForDatasetItems(
            Long projectId,
            List<ProjectParticipant> participants,
            List<DatasetItem> datasetItems) {
        return buildProjectProgressSnapshot(
                participants,
                countTotalSteps(datasetItems),
                buildCompletedStepCountMap(projectId));
    }

    @Transactional(readOnly = true)
    public Map<Long, Long> buildCompletedStepCountMap(Long projectId) {
        List<UserAnnotationCountDto> counts = annotationRepository.countCompletedStepsByUser(projectId);
        Map<Long, Long> result = new LinkedHashMap<>();
        for (UserAnnotationCountDto count : counts) {
            if (count.userId() != null) {
                result.put(count.userId(), count.completedSteps());
            }
        }
        return result;
    }

    public ProjectProgressSnapshot buildProjectProgressSnapshot(
            List<ProjectParticipant> participants,
            long totalSteps,
            Map<Long, Long> completedStepCounts) {
        Map<Long, Long> completedStepsByUser = new LinkedHashMap<>();
        Map<Long, Integer> completionPercentageByUser = new LinkedHashMap<>();

        for (ProjectParticipant participant : participants) {
            if (participant.getUser() == null || participant.getUser().getId() == null) {
                continue;
            }
            Long userId = participant.getUser().getId();
            long completedSteps = Math.max(0L, Math.min(
                    completedStepCounts.getOrDefault(userId, 0L),
                    totalSteps));
            completedStepsByUser.put(userId, completedSteps);
            completionPercentageByUser.put(userId, ProjectAnnotationUtils.toPercentage(completedSteps, totalSteps));
        }

        long totalCompletedSteps = completedStepsByUser.values().stream()
                .mapToLong(Long::longValue)
                .sum();
        long totalPossibleSteps = totalSteps * completedStepsByUser.size();

        return new ProjectProgressSnapshot(
                totalSteps,
                ProjectAnnotationUtils.toPercentage(totalCompletedSteps, totalPossibleSteps),
                completedStepsByUser,
                completionPercentageByUser);
    }

    /**
     * Uses the step count stored with each item, to avoid loading its file.
     * Only the items uploaded before that count existed have to be loaded and parsed.
     */
    private long resolveTotalStepsFromSummaries(List<DatasetItemSummaryProjection> datasetItemSummaries) {
        long totalSteps = 0L;
        List<Long> itemIdsWithoutStepCount = new ArrayList<>();
        for (DatasetItemSummaryProjection summary : datasetItemSummaries) {
            if (summary.getStepCount() == null) {
                itemIdsWithoutStepCount.add(summary.getId());
            } else {
                totalSteps += summary.getStepCount();
            }
        }

        if (itemIdsWithoutStepCount.isEmpty()) {
            return totalSteps;
        }
        return totalSteps + countTotalSteps(datasetItemRepository.findAllById(itemIdsWithoutStepCount));
    }

    private long countTotalSteps(List<DatasetItem> datasetItems) {
        long totalSteps = 0L;
        for (DatasetItem datasetItem : datasetItems) {
            totalSteps += ProjectDatasetUtils.resolveStepDefinition(datasetItem).totalSteps();
        }
        return totalSteps;
    }
}
