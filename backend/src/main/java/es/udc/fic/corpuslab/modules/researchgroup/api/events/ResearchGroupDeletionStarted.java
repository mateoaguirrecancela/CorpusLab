package es.udc.fic.corpuslab.modules.researchgroup.api.events;

/**
 * Published inside the transaction that deletes a research group, before its rows are removed.
 * Modules that reference the group must delete their data synchronously, in that same transaction:
 * if a listener fails, nothing is deleted.
 */
public record ResearchGroupDeletionStarted(Long researchGroupId) {
}
