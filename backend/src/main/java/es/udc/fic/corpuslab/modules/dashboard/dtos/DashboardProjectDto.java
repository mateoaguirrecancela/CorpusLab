package es.udc.fic.corpuslab.modules.dashboard.dtos;

import java.time.Instant;

public record DashboardProjectDto(
        Long id,
        String name,
        String description,
        int completionPercentage,
        long pendingAnnotations,
        String participantRole,
        String researchGroupName,
        Instant updatedAt) {
}
