package es.udc.fic.corpuslab.modules.researchgroup.api.events;

/**
 * Published inside the transaction that removes a member from a research group.
 */
public record ResearchGroupMemberRemoved(Long researchGroupId, Long userId) {
}
