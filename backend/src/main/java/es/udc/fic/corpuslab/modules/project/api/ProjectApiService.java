package es.udc.fic.corpuslab.modules.project.api;

import java.time.Instant;
import java.util.List;

import es.udc.fic.corpuslab.modules.project.api.dtos.DailyAnnotationCountInfo;
import es.udc.fic.corpuslab.modules.project.api.dtos.UserProjectInfo;

/**
 * Public API contract for the project module, read-only.
 * Other modules MUST use this interface instead of importing the internal
 * services, entities or repositories of the project module.
 */
public interface ProjectApiService {

    /**
     * Returns the non-archived projects in which the user participates,
     * most recent activity first.
     */
    List<UserProjectInfo> findActiveProjectsByUserId(Long userId);

    /**
     * Returns the completion percentage of a project across all its participants.
     */
    int getProjectCompletionPercentage(Long projectId);

    /**
     * Returns how many annotation steps of a project the user has yet to complete.
     */
    long countPendingAnnotations(Long projectId, Long userId);

    /**
     * Counts the annotations of a user last updated in the given interval.
     */
    long countAnnotationsUpdatedBetween(Long userId, Instant startInclusive, Instant endExclusive);

    /**
     * Counts the open warnings on the annotations of a user in non-archived projects.
     */
    long countActiveWarnings(Long userId);

    /**
     * Same as {@link #countActiveWarnings(Long)}, only for warnings marked since the given instant.
     */
    long countActiveWarningsMarkedSince(Long userId, Instant startInclusive);

    /**
     * Returns the daily annotation counts of a user in the given interval,
     * ordered by research group name and date.
     */
    List<DailyAnnotationCountInfo> findDailyAnnotationCounts(
            Long userId,
            Instant startInclusive,
            Instant endExclusive);
}
