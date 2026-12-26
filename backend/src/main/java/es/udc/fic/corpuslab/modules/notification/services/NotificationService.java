package es.udc.fic.corpuslab.modules.notification.services;

import es.udc.fic.corpuslab.modules.notification.dtos.NotificationDto;
import es.udc.fic.corpuslab.modules.notification.dtos.NotificationListResponseDto;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

/**
 * Notification inbox of the authenticated user.
 * Internal to the module: other modules create and delete notifications
 * through NotificationApiService.
 */
public interface NotificationService {

    NotificationListResponseDto findMyNotifications(String authenticatedEmail, int limit);

    SseEmitter openNotificationStream(String authenticatedEmail);

    NotificationDto markNotificationAsRead(String authenticatedEmail, Long notificationId);

    void markAllNotificationsAsRead(String authenticatedEmail);
}
