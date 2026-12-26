/**
 * Infrastructure and utilities shared by every module. It does not depend on any of them.
 */
@ApplicationModule(id = "common", type = Type.OPEN, allowedDependencies = {})
package es.udc.fic.corpuslab.common;

import org.springframework.modulith.ApplicationModule;
import org.springframework.modulith.ApplicationModule.Type;
