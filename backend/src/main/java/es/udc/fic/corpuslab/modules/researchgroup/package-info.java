/**
 * Research groups, members and invitations.
 * <p>
 * The {@code entities} dependencies exist only for JPA relations, see CONTRIBUTING.md.
 */
@ApplicationModule(id = "researchgroup", allowedDependencies = {
        "common",
        "auth::api",
        "auth::entities",
        "email::api",
        "notification::api"
})
package es.udc.fic.corpuslab.modules.researchgroup;

import org.springframework.modulith.ApplicationModule;
