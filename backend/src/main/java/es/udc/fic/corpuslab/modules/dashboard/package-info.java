/**
 * Summary of the activity of a user. Has no data of its own.
 */
@ApplicationModule(id = "dashboard", allowedDependencies = {
        "common",
        "auth::api",
        "project::api"
})
package es.udc.fic.corpuslab.modules.dashboard;

import org.springframework.modulith.ApplicationModule;
