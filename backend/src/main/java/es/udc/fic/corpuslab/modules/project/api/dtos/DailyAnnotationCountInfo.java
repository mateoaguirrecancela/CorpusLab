package es.udc.fic.corpuslab.modules.project.api.dtos;

import java.time.LocalDate;

/**
 * Number of annotations a user made in one day on the projects of a research group.
 */
public record DailyAnnotationCountInfo(
        Long researchGroupId,
        String researchGroupName,
        LocalDate date,
        Long annotationCount) {
}
