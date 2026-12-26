/**
 * Annotation projects: setup, dataset, participants, annotation, metrics and export.
 * <p>
 * The {@code entities} dependencies exist only for JPA relations, see CONTRIBUTING.md.
 */
@ApplicationModule(id = "project", allowedDependencies = {
        "common",
        "auth::api",
        "auth::entities",
        "email::api",
        "notification::api",
        "researchgroup::api",
        "researchgroup::entities"
})
package es.udc.fic.corpuslab.modules.project;

import org.springframework.modulith.ApplicationModule;
