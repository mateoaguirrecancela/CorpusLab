/**
 * Users, sessions, OAuth2 login and password recovery.
 */
@ApplicationModule(id = "auth", allowedDependencies = {
        "common",
        "email::api"
})
package es.udc.fic.corpuslab.modules.auth;

import org.springframework.modulith.ApplicationModule;
