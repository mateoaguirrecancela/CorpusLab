package es.udc.fic.corpuslab.modules.researchgroup.api;

/**
 * What the researchgroup module needs to know about projects.
 * Implemented by the project module, which already depends on this one, to avoid a cycle.
 */
public interface ResearchGroupProjectCounter {

    /**
     * Returns the number of non-archived projects belonging to a research group.
     */
    long countActiveProjects(Long researchGroupId);
}
