package es.udc.fic.corpuslab.modules.project.api.dtos;

import java.time.Instant;

/**
 * A project as seen by one of its participants.
 * Uses String for the role to avoid coupling consumers to ProjectParticipantRole enum.
 */
public record UserProjectInfo(
        Long projectId,
        String name,
        String description,
        String participantRole,
        Long researchGroupId,
        String researchGroupName,
        Instant lastActivityAt) {
}
