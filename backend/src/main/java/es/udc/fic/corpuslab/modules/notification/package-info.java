/**
 * In-app notifications.
 * <p>
 * The {@code entities} dependencies exist only for JPA relations, see CONTRIBUTING.md.
 */
@ApplicationModule(id = "notification", allowedDependencies = {
        "common",
        "auth::api",
        "auth::entities"
})
package es.udc.fic.corpuslab.modules.notification;

import org.springframework.modulith.ApplicationModule;
