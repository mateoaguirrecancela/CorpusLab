package es.udc.fic.corpuslab.modules.notification.api;

/**
 * Public API contract for the notification module.
 * Other modules MUST use this interface instead of importing the internal
 * services, entities or repositories of the notification module.
 */
public interface NotificationApiService {

    void createResearchGroupInvitationReceivedNotification(
            Long recipientUserId,
            Long actorUserId,
            Long researchGroupId,
            String researchGroupName,
            Long invitationId);

    void createResearchGroupInvitationAcceptedNotification(
            Long recipientUserId,
            Long actorUserId,
            Long researchGroupId,
            String researchGroupName);

    void createResearchGroupInvitationDeclinedNotification(
            Long recipientUserId,
            Long actorUserId,
            Long researchGroupId,
            String researchGroupName);

    void createResearchGroupMemberJoinedByCodeNotification(
            Long recipientUserId,
            Long actorUserId,
            Long researchGroupId,
            String researchGroupName);

    void createResearchGroupMemberRoleUpdatedNotification(
            Long recipientUserId,
            Long actorUserId,
            Long researchGroupId,
            String researchGroupName);

    void createResearchGroupMemberRemovedNotification(
            Long recipientUserId,
            Long actorUserId,
            Long researchGroupId,
            String researchGroupName);

    void createProjectParticipantAssignedNotification(
            Long recipientUserId,
            Long actorUserId,
            Long projectId,
            String projectName,
            Long researchGroupId,
            String researchGroupName);

    void createProjectParticipantUnassignedNotification(
            Long recipientUserId,
            Long actorUserId,
            Long projectId,
            String projectName,
            Long researchGroupId,
            String researchGroupName);

    void createProjectArchivedNotification(
            Long recipientUserId,
            Long actorUserId,
            Long projectId,
            String projectName,
            Long researchGroupId,
            String researchGroupName);

    void createProjectDeletedNotification(
            Long recipientUserId,
            Long actorUserId,
            Long projectId,
            String projectName,
            Long researchGroupId,
            String researchGroupName);

    void createProjectAnnotationCompletedNotification(
            Long recipientUserId,
            Long actorUserId,
            Long projectId,
            String projectName,
            Long researchGroupId,
            String researchGroupName);

    void createProjectAnnotationWarningNotification(
            Long recipientUserId,
            Long actorUserId,
            Long projectId,
            String projectName,
            Long researchGroupId,
            String researchGroupName,
            Long datasetItemId,
            Integer datasetItemIndex,
            String datasetItemName,
            Integer annotationStepIndex);

    void createProjectAnnotationWarningResolvedNotification(
            Long recipientUserId,
            Long actorUserId,
            Long projectId,
            String projectName,
            Long researchGroupId,
            String researchGroupName,
            Long datasetItemId,
            Integer datasetItemIndex,
            String datasetItemName,
            Integer annotationStepIndex);

    void createProjectAnnotationWarningClearedNotification(
            Long recipientUserId,
            Long actorUserId,
            Long projectId,
            String projectName,
            Long researchGroupId,
            String researchGroupName,
            Long datasetItemId,
            Integer datasetItemIndex,
            String datasetItemName,
            Integer annotationStepIndex);

    void deleteNotificationsByProjectId(Long projectId);

    void deleteNotificationsByResearchGroupId(Long researchGroupId);
}
