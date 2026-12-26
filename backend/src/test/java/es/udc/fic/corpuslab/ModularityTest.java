package es.udc.fic.corpuslab;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.TreeSet;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

/**
 * Verifies the module boundaries declared in the package-info.java of each module:
 * no cycles, no access to internal packages and only the allowed dependencies.
 * Works on bytecode, so it cannot see modules coupled through SQL or JPQL strings.
 */
class ModularityTest {

    private static final ApplicationModules MODULES = ApplicationModules.of(CorpusLabApplication.class);
    private static final Pattern PROJECT_SUBPACKAGE = Pattern.compile("\\.modules\\.project\\.([^.]+)\\.");

    /**
     * Modules are only detected if annotated, so a missing annotation would skip their verification.
     */
    @Test
    void everyModuleShouldBeDetected() {
        assertThat(MODULES.stream().map(module -> module.getIdentifier().toString()))
                .containsExactlyInAnyOrder(
                        "common", "auth", "dashboard", "email", "notification", "project", "researchgroup");
    }

    @Test
    void modulesShouldRespectTheirBoundaries() {
        MODULES.verify();
    }

    /**
     * Modulith does not look inside a module, and project is big enough to need its own check.
     */
    @Test
    void projectSubpackagesShouldNotHaveCycles() {
        Map<String, Set<String>> dependencies = projectSubpackageDependencies();
        assertThat(dependencies).containsKeys("shared", "iaa", "metrics");

        // Discards the subpackages that depend on nothing else until only the cycles are left.
        while (dependencies.values().removeIf(Set::isEmpty)) {
            dependencies.values().forEach(targets -> targets.retainAll(dependencies.keySet()));
        }

        assertThat(dependencies).as("subpackages in a cycle, or that depend on one").isEmpty();
    }

    private Map<String, Set<String>> projectSubpackageDependencies() {
        Map<String, Set<String>> dependencies = new TreeMap<>();
        MODULES.getModuleByName("project").orElseThrow().getBasePackage().stream().forEach(type -> {
            Matcher origin = PROJECT_SUBPACKAGE.matcher(type.getName());
            if (!origin.find()) {
                return;
            }
            Set<String> targets = dependencies.computeIfAbsent(origin.group(1), name -> new TreeSet<>());
            type.getDirectDependenciesFromSelf().forEach(dependency -> {
                Matcher target = PROJECT_SUBPACKAGE.matcher(dependency.getTargetClass().getName());
                if (target.find() && !target.group(1).equals(origin.group(1))) {
                    targets.add(target.group(1));
                }
            });
        });
        return dependencies;
    }
}
